import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export type AdminStudent = {
    id: string;
    first_name: string;
    last_name: string;
    age: number | null;
    class: string;
    section: string;
    school_id: string;
    academic_year: string | null;
    // Joined
    school_name: string | null;
    overall_status: string | null;
    screening_status: string | null;
    health_score: number | null;
    last_screening: string | null;
};

export function useAdminStudents() {
    return useQuery({
        queryKey: ['adminStudents'],
        queryFn: async (): Promise<AdminStudent[]> => {
            const { data: students, error } = await supabase
                .from('students')
                .select('*, schools(name)')
                .order('last_name', { ascending: true });

            if (error || !students) return [];

            // For each student get the latest screening
            const enriched = await Promise.all(
                (students as any[]).map(async (s) => {
                    const { data: screening } = await supabase
                        .from('screenings')
                        .select('overall_status, screening_status, health_score, created_at')
                        .eq('student_id', s.id)
                        .order('created_at', { ascending: false })
                        .limit(1)
                        .single();

                    return {
                        id: s.id,
                        first_name: s.first_name,
                        last_name: s.last_name,
                        age: s.age,
                        class: s.class,
                        section: s.section,
                        school_id: s.school_id,
                        academic_year: s.academic_year ?? null,
                        school_name: s.schools?.name ?? null,
                        overall_status: (screening as any)?.overall_status ?? null,
                        screening_status: (screening as any)?.screening_status ?? null,
                        health_score: (screening as any)?.health_score ?? null,
                        last_screening: (screening as any)?.created_at ?? null,
                    } as AdminStudent;
                })
            );

            return enriched;
        },
        staleTime: 60_000,
    });
}
