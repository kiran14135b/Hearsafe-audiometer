import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useDoctorRealtime(doctorId: string | undefined) {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!doctorId) return;

        // Listen to new referrals directed to this doctor
        const referralsSubscription = supabase
            .channel('doctor-referrals')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'referrals',
                    filter: `receiving_doctor_id=eq.${doctorId}`,
                },
                () => {
                    console.log('Realtime change: referrals (doctor)');
                    queryClient.invalidateQueries({ queryKey: ['doctor-referrals', doctorId] });
                }
            )
            .subscribe();

        // Listen to new appointments for this doctor
        const appointmentsSubscription = supabase
            .channel('doctor-appointments')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'appointments',
                    filter: `doctor_id=eq.${doctorId}`,
                },
                () => {
                    console.log('Realtime change: appointments (doctor)');
                    queryClient.invalidateQueries({ queryKey: ['doctor-appointments', doctorId] });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(referralsSubscription);
            supabase.removeChannel(appointmentsSubscription);
        };
    }, [doctorId, queryClient]);
}
