import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useHealthWorkerRealtime(profileId: string | undefined) {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!profileId) return;

        // Listen to screenings (new results)
        const screeningsSubscription = supabase
            .channel('healthworker-screenings')
            .on(
                'postgres_changes',
                {
                    event: '*', // INSERT, UPDATE, DELETE
                    schema: 'public',
                    table: 'screenings',
                    filter: `health_worker_id=eq.${profileId}`,
                },
                (payload) => {
                    console.log('Realtime change for screenings:', payload);
                    // Invalidate queries to refetch data
                    queryClient.invalidateQueries({ queryKey: ['screenings', profileId] });
                    // Also invalidate queue if it exists
                    queryClient.invalidateQueries({ queryKey: ['screening-queue'] });
                }
            )
            .subscribe();

        // Listen to referrals (queue changes)
        const referralsSubscription = supabase
            .channel('healthworker-referrals')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'referrals',
                    // Note: In a real app we might filter by clinic or join, but for now invalidate all referrals if relevant
                },
                (payload) => {
                    console.log('Realtime change for referrals:', payload);
                    queryClient.invalidateQueries({ queryKey: ['referrals'] });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(screeningsSubscription);
            supabase.removeChannel(referralsSubscription);
        };
    }, [profileId, queryClient]);
}
