import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useAdminRealtime(isAdmin: boolean) {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!isAdmin) return;

        // Admin might want to hear about system events across multiple tables
        const adminMetricsSubscription = supabase
            .channel('admin-metrics')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'users' },
                () => {
                    console.log('Realtime update: users table change');
                    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
                    queryClient.invalidateQueries({ queryKey: ['admin-users'] });
                }
            )
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'screenings' },
                () => {
                    console.log('Realtime update: new screening created system-wide');
                    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
                }
            )
            // Assuming audit_logs table or notifications for audit
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'notifications' },
                () => {
                    console.log('System notification generated');
                    queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(adminMetricsSubscription);
        };
    }, [isAdmin, queryClient]);
}
