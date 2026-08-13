import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

type StudentRow = { id: string; class: string; section?: string; first_name: string; last_name: string };
type ScreeningRow = {
    id: string; student_id: string; overall_status: 'Normal' | 'Mild' | 'Moderate' | 'Severe' | 'Profound' | null;
    health_score: number | null; screening_status: 'pass' | 'monitor' | 'refer' | null;
    created_at: string; notes: string | null;
};

export type EducatorScreening = {
    id: string;
    student_id: string;
    studentName: string;
    class: string;
    overall_status: 'Normal' | 'Mild' | 'Moderate' | 'Severe' | 'Profound' | null;
    health_score: number | null;
    screening_status: 'pass' | 'monitor' | 'refer' | null;
    created_at: string;
    notes: string | null;
    followUpNeeded: boolean;
};



export function useEducatorScreenings(schoolId: string | null, filters?: { dateFrom?: string; dateTo?: string; class?: string; status?: string }) {
    return useQuery({
        queryKey: ['educatorScreenings', schoolId, filters],
        queryFn: async (): Promise<EducatorScreening[]> => {
            if (!schoolId) {
                return [];
            }

            const { data: rawStudents } = await supabase.from('students').select('id, class, section, first_name, last_name').eq('school_id', schoolId);
            if (!rawStudents) return [];
            const students = rawStudents as unknown as StudentRow[];

            let query = supabase
                .from('screenings')
                .select('*')
                .in('student_id', students.map(s => s.id))
                .order('created_at', { ascending: false });

            if (filters?.dateFrom) query = query.gte('created_at', filters.dateFrom);
            if (filters?.dateTo) query = query.lte('created_at', filters.dateTo);

            const { data: rawScreenings, error } = await query;
            if (error || !rawScreenings) return [];
            const screenings = rawScreenings as unknown as ScreeningRow[];

            return screenings.map(sc => {
                const student = students.find(s => s.id === sc.student_id);
                return {
                    ...sc,
                    studentName: student ? `${student.first_name} ${student.last_name}` : 'Unknown',
                    class: student ? `${student.class || ''} ${student.section || ''}`.trim() : '—',
                    followUpNeeded: sc.screening_status === 'refer' || sc.screening_status === 'monitor',
                } as EducatorScreening;
            }).filter(sc => {
                if (filters?.class && sc.class !== filters.class) return false;
                if (filters?.status && sc.overall_status !== filters.status) return false;
                return true;
            });
        },
        enabled: true,
        staleTime: 30_000,
    });
}
