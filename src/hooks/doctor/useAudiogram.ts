import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useAudiogram(studentId?: string) {
    return useQuery({
        queryKey: ['audiogram', studentId],
        queryFn: async () => {
            if (!studentId) return null;

            // 1. Fetch student details
            const { data: student, error: studentError } = await supabase
                .from('students')
                .select(`
                    id,
                    first_name,
                    last_name,
                    age,
                    schools (name)
                `)
                .eq('id', studentId)
                .single();

            if (studentError) throw studentError;

            // 2. Fetch latest screenings for this student
            const { data: screenings, error: screeningError } = await supabase
                .from('screenings')
                .select('*')
                .eq('student_id', studentId)
                .order('created_at', { ascending: false })
                .limit(2); // Get latest and previous for comparison

            if (screeningError) throw screeningError;

            return {
                student,
                screening: screenings?.[0] || null,
                previousScreening: screenings?.[1] || null
            };
        },
        enabled: !!studentId,
    });
}
