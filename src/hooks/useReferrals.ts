import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import type { Database } from '../types/database';

type ReferralInsert = Database['public']['Tables']['referrals']['Insert'];

export function useReferrals(filters: { healthWorkerId?: string; parentId?: string }) {
    const { healthWorkerId, parentId } = filters;

    return useQuery({
        queryKey: ['referrals', healthWorkerId, parentId],
        queryFn: async () => {
            let query = supabase
                .from('referrals')
                .select(`
                    *,
                    screenings (
                        health_worker_id,
                        overall_status,
                        notes
                    ),
                    students!inner (
                        first_name,
                        last_name,
                        class,
                        parent_id
                    ),
                    ent_doctors (
                        name,
                        clinic_name,
                        practice_address,
                        practice_phone
                    )
                `);

            if (healthWorkerId) {
                query = query.eq('health_worker_id', healthWorkerId);
            }
            if (parentId) {
                query = query.eq('students.parent_id', parentId);
            }

            const { data, error } = await query.order('created_at', { ascending: false });

            if (error) throw error;
            return data as any[];
        },
        enabled: !!healthWorkerId || !!parentId,
    });
}

export function useAddReferral() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newReferral: ReferralInsert) => {
            const { data, error } = await supabase
                .from('referrals')
                .insert(newReferral as any)
                .select()
                .single();

            if (error) throw error;
            return data as any;
        },
        onSuccess: () => {
            // Invalidate taking a broad approach as health_worker_id isn't directly on referral
            queryClient.invalidateQueries({ queryKey: ['referrals'] });
        },
    });
}
