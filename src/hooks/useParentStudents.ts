import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useParentStudents(parentId: string | undefined) {
    return useQuery({
        queryKey: ['parent-students', parentId],
        queryFn: async () => {
            if (!parentId) return [];

            const { data: students, error } = await supabase
                .from('students')
                .select(`
                    *,
                    screenings (
                        overall_status,
                        screening_status,
                        created_at
                    )
                `)
                .eq('parent_id', parentId)
                .order('first_name');

            if (error) {
                console.error('Error fetching parent students:', error);
                throw error;
            }

            const studentsData = (students || []) as any[];
            return studentsData.map(student => {
                const screenings = student.screenings as any[] || [];
                const latestScreening = screenings.length > 0
                    ? [...screenings].sort((a, b) =>
                        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                    )[0]
                    : null;

                return {
                    ...student,
                    overall_status: latestScreening?.overall_status || 'Pending',
                    lastScreening: latestScreening?.created_at || null,
                };
            });
        },
        enabled: !!parentId,
    });
}

export function useLinkStudent() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            parentId,
            firstName,
            lastName,
            studentClass,
            section
        }: {
            parentId: string;
            firstName: string;
            lastName: string;
            studentClass: string;
            section: string;
        }) => {
            // First find the student
            const { data: students, error: findError } = await supabase
                .from('students')
                .select('id, parent_id')
                .ilike('first_name', firstName.trim())
                .ilike('last_name', lastName.trim())
                .eq('class', studentClass.trim())
                .eq('section', section.trim())
                .maybeSingle() as any;

            if (findError) throw findError;
            if (!students) throw new Error('Student not found with matching details.');
            if (students.parent_id) throw new Error('This student is already linked to a parent.');

            // Link the student
            const { error: updateError } = await (supabase
                .from('students') as any)
                .update({ parent_id: parentId })
                .eq('id', students.id);

            if (updateError) throw updateError;
            return students.id;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['parent-students', variables.parentId] });
        },
    });
}
