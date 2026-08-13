import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

/**
 * A hook that listens for realtime changes on a Supabase table
 * and invalidates the specified React Query keys.
 */
export function useSupabaseRealtime(table: string, queryKeys: string[][]) {
    const queryClient = useQueryClient();

    useEffect(() => {
        const channel = supabase
            .channel(`realtime:${table}`)
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: table },
                () => {
                    // Invalidate all provided query keys
                    queryKeys.forEach(key => {
                        queryClient.invalidateQueries({ queryKey: key });
                    });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [table, queryKeys, queryClient]);
}
