import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export interface SummaryRow {
    schoolName: string;
    academicYear: string;
    className: string;
    normal: number;
    mild: number;
    moderate: number;
    severe: number;
    profound: number;
    total: number;
}

export function useAdminSummaryReport() {
    return useQuery({
        queryKey: ['adminSummaryReport'],
        queryFn: async (): Promise<SummaryRow[]> => {
            const [
                { data: schoolsData },
                { data: studentsData },
                { data: screeningsData },
            ] = await Promise.all([
                supabase.from('schools').select('id, name'),
                supabase.from('students').select('id, school_id, academic_year, class'),
                supabase.from('screenings').select('student_id, overall_status, created_at').order('created_at', { ascending: false }),
            ]);

            if (!schoolsData || !studentsData || !screeningsData) return [];

            const schoolsMap = new Map((schoolsData as any[]).map(s => [s.id, s.name]));
            
            // Map student to their latest screening status
            const studentScreeningMap = new Map<string, string>();
            (screeningsData as any[]).forEach(s => {
                if (!studentScreeningMap.has(s.student_id)) {
                    studentScreeningMap.set(s.student_id, s.overall_status);
                }
            });

            // Aggregate data
            const aggregation: Record<string, SummaryRow> = {};

            (studentsData as any[]).forEach(student => {
                const schoolName = schoolsMap.get(student.school_id) || 'Unknown School';
                const academicYear = student.academic_year || 'Unknown Year';
                const className = student.class || 'Unknown Class';
                const status = studentScreeningMap.get(student.id) || 'Pending';

                const key = `${schoolName}|${academicYear}|${className}`;

                if (!aggregation[key]) {
                    aggregation[key] = {
                        schoolName,
                        academicYear,
                        className,
                        normal: 0,
                        mild: 0,
                        moderate: 0,
                        severe: 0,
                        profound: 0,
                        total: 0,
                    };
                }

                aggregation[key].total++;
                
                const s = status.toLowerCase();
                if (s === 'normal' || s === 'pass') aggregation[key].normal++;
                else if (s === 'mild') aggregation[key].mild++;
                else if (s === 'moderate') aggregation[key].moderate++;
                else if (s === 'severe' || s === 'refer') aggregation[key].severe++;
                else if (s === 'profound') aggregation[key].profound++;
            });

            const results = Object.values(aggregation);
            return results;
        },
        staleTime: 60_000,
    });
}
