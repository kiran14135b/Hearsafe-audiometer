import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useParentRealtime(parentId: string | undefined) {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!parentId) return;

        // Parent sees new results (screenings) and referrals for their children. 
        // Usually achieved by subscribing to changes on their specific children.
        // For simplicity, we invalidate global parent queries when relevant tables update.

        const screeningsSubscription = supabase
            .channel('parent-screenings')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'screenings',
                },
                () => {
                    console.log('Realtime change: new screening (parent)');
                    queryClient.invalidateQueries({ queryKey: ['parent-screenings'] });
                    queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
                }
            )
            .subscribe();

        const referralsSubscription = supabase
            .channel('parent-referrals')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'referrals',
                },
                () => {
                    console.log('Realtime change: new referral (parent)');
                    queryClient.invalidateQueries({ queryKey: ['parent-referrals'] });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(screeningsSubscription);
            supabase.removeChannel(referralsSubscription);
        };
    }, [parentId, queryClient]);
}
