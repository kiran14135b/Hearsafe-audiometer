import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useDashboardStats(schoolId: string, healthWorkerId: string) {
    return useQuery({
        queryKey: ['dashboardStats', schoolId, healthWorkerId],
        queryFn: async () => {

            // Get total students
            let studentQuery = supabase
                .from('students')
                .select('id', { count: 'exact', head: true });
            
            if (schoolId) {
                studentQuery = studentQuery.eq('school_id', schoolId);
            }
            const { count: studentsCount, error: studentsErr } = await studentQuery;
            if (studentsErr) throw studentsErr;

            // Get today's screenings for worker
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Start of today

            const { count: todayCount, error: todayErr } = await supabase
                .from('screenings')
                .select('id', { count: 'exact', head: true })
                .eq('health_worker_id', healthWorkerId)
                .gte('created_at', today.toISOString());
            if (todayErr) throw todayErr;

            // For MVP "pending tests" we'll simulate this by counting active students minus screenings today
            const pendingCount = Math.max(0, (studentsCount || 0) - (todayCount || 0));

            // Get referred cases
            const { count: referredCount, error: refErr } = await supabase
                .from('referrals')
                .select('id', { count: 'exact', head: true })
                .eq('status', 'pending'); // Assuming RLS will scope this to the HW
            if (refErr) throw refErr;

            return {
                totalStudents: studentsCount || 0,
                todayScreenings: todayCount || 0,
                pendingTests: pendingCount,
                referredCases: referredCount || 0,
            };
        },
        enabled: !!healthWorkerId,
    });
}
