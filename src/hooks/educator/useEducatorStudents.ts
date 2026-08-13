import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export type EducatorStudent = {
    id: string;
    first_name: string;
    last_name: string;
    class: string;
    section: string;
    school_id: string;
    profile_id: string | null;
    parent_id: string | null;
    created_at?: string;
    updated_at?: string;
    // Joined
    lastScreeningDate?: string | null;
    overallStatus?: 'Normal' | 'Mild' | 'Moderate' | 'Severe' | 'Profound' | null;
    healthScore?: number | null;
    parentName?: string | null;
    parentPhone?: string | null;
    parentEmail?: string | null;
    educatorNotes?: string;
    academic_year?: string | null;
    school_name?: string | null;
};



export function useEducatorStudents(schoolId: string | null) {
    return useQuery({
        queryKey: ['educatorStudents', schoolId],
        queryFn: async (): Promise<EducatorStudent[]> => {
            if (!schoolId) {
                return [];
            }

            const { data: students, error } = await supabase
                .from('students')
                .select('*, schools(name)')
                .eq('school_id', schoolId)
                .order('last_name', { ascending: true });

            if (error || !students) return [];
            const typedStudents = students as any[];

            // Join latest screening for each student
            const enriched = await Promise.all(typedStudents.map(async (s) => {
                const { data: rawScreening } = await supabase
                    .from('screenings')
                    .select('overall_status, health_score, created_at')
                    .eq('student_id', s.id)
                    .order('created_at', { ascending: false })
                    .limit(1)
                    .single();

                const latestScreening = rawScreening as unknown as { overall_status: string | null; health_score: number | null; created_at: string } | null;

                return {
                    ...s,
                    lastScreeningDate: latestScreening?.created_at?.split('T')[0] ?? null,
                    overallStatus: (latestScreening?.overall_status ?? null) as EducatorStudent['overallStatus'],
                    healthScore: latestScreening?.health_score ?? null,
                    school_name: s.schools?.name ?? null,
                } as EducatorStudent;
            }));

            return enriched;
        },
        enabled: true,
        staleTime: 30_000,
    });
}

export function useAddEducatorStudent() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newStudent: Omit<EducatorStudent, 'id' | 'lastScreeningDate' | 'overallStatus' | 'healthScore' | 'parentName' | 'parentPhone' | 'parentEmail'>) => {


            const { data, error } = await supabase.from('students').insert(newStudent as any).select().single();
            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['educatorStudents'] });
        },
    });
}
