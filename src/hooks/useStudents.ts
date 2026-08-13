import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import type { Database } from '../types/database';

type Student = Database['public']['Tables']['students']['Row'];
export type StudentWithScreening = Student & {
    overall_status?: string | null;
    screening_status?: string | null;
    lastScreening?: string | null;
    screening_id?: string | null;
    academic_year?: string | null;
    school_name?: string | null;
    school_city?: string | null;
};

type QueuedStudent = Omit<Student, 'id' | 'created_at' | 'updated_at'>;

export function useStudents(schoolId: string) {
    return useQuery({
        queryKey: ['students', schoolId],
        queryFn: async () => {
            // Get students
            let query = supabase
                .from('students')
                .select('*, schools(name, city)')
                .order('last_name', { ascending: true });

            if (schoolId) {
                query = query.eq('school_id', schoolId);
            }

            const { data: studentsData, error: studentError } = await query;

            if (studentError) {
                console.error('Failed to fetch students from DB', studentError);
                throw studentError;
            }

            if (!studentsData || studentsData.length === 0) return [];

            // Deduplicate students by name, class, and section to handle visual duplicates
            const uniqueStudents = Array.from(
                new Map<string, Student>(
                    (studentsData as Student[]).map(s => [`${s.first_name}-${s.last_name}-${s.class}-${s.section}`, s])
                ).values()
            );

            // Get screening statuses for these students
            const { data: screeningsData, error: screeningError } = await supabase
                .from('screenings')
                .select('student_id, overall_status, screening_status, created_at')
                .in('student_id', uniqueStudents.map(s => s.id))
                .order('created_at', { ascending: false });

            if (screeningError) {
                console.warn('Failed to fetch screenings, returning raw students', screeningError);
                return uniqueStudents as StudentWithScreening[];
            }
            const sData = screeningsData as any[];

            // Map the latest screening to each student
            const enhancedStudents = uniqueStudents.map((student: Student) => {
                const screening = sData.find(s => s.student_id === student.id);
                return {
                    ...student,
                    overall_status: screening?.overall_status || null,
                    screening_status: screening?.screening_status || null,
                    lastScreening: screening?.created_at || null,
                    screening_id: screening?.id || null,
                    school_name: (student as any).schools?.name || null,
                    school_city: (student as any).schools?.city || null,
                } as StudentWithScreening;
            });

            return enhancedStudents;
        },
        enabled: true,
    });
}

export function useAddStudent() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newStudent: QueuedStudent) => {
            const { data, error } = await supabase
                .from('students')
                .insert(newStudent as any) // Type hack around never assignment issue
                .select()
                .single();

            if (error) {
                console.error('Failed to insert into DB', error);
                throw error;
            }
            return data as any; // Return as any since we forced any on insert
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['students', data.school_id] });
            queryClient.invalidateQueries({ queryKey: ['adminStudents'] });
        },
    });
}
