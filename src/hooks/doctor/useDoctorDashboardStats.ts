import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useDoctorDashboardStats(doctorId: string | undefined) {
    return useQuery({
        queryKey: ['doctorDashboardStats', doctorId],
        queryFn: async () => {
            if (!doctorId) return null;

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            // 1. Pending Review (Pending Referrals)
            const { count: pendingReferrals, error: pendingErr } = await supabase
                .from('referrals')
                .select('id', { count: 'exact', head: true })
                .eq('receiving_doctor_id', doctorId)
                .eq('status', 'pending');

            if (pendingErr) throw pendingErr;

            // 2. Reviewed Today (Assuming 'completed' status means reviewed)
            const { count: reviewedToday, error: reviewedErr } = await supabase
                .from('referrals')
                .select('id', { count: 'exact', head: true })
                .eq('receiving_doctor_id', doctorId)
                .eq('status', 'completed')
                .gte('created_at', today.toISOString());

            if (reviewedErr) throw reviewedErr;

            // 3. Scheduled Today (Appointments)
            const { count: scheduledToday, error: scheduledErr } = await supabase
                .from('appointments')
                .select('id', { count: 'exact', head: true })
                .eq('doctor_id', doctorId)
                .gte('appointment_date', today.toISOString())
                .lt('appointment_date', new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString());

            if (scheduledErr) throw scheduledErr;

            // 4. Total Patients (Unique students referred to this doctor)
            const { data: totalPatientsData, error: totalErr } = await supabase
                .from('referrals')
                .select('student_id')
                .eq('receiving_doctor_id', doctorId);

            if (totalErr) throw totalErr;
            
            const uniqueStudents = new Set((totalPatientsData as any[])?.map(r => r.student_id));

            return {
                pendingReview: pendingReferrals || 0,
                reviewedToday: reviewedToday || 0,
                scheduledToday: scheduledToday || 0,
                totalPatients: uniqueStudents.size || 0,
            };
        },
        enabled: !!doctorId,
    });
}
