import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useDoctorReferrals(doctorId: string | undefined) {
    return useQuery({
        queryKey: ['doctorReferrals', doctorId],
        queryFn: async () => {
            if (!doctorId) return [];

            const { data, error } = await supabase
                .from('referrals')
                .select(`
                    *,
                    students (
                        id,
                        profile_id,
                        parent_id,
                        first_name,
                        last_name,
                        age,
                        class,
                        section,
                        school_id,
                        schools (name),
                        screenings (
                            id,
                            overall_status,
                            health_score,
                            screening_status,
                            left_ear_results,
                            right_ear_results,
                            notes,
                            health_worker_id,
                            created_at
                        )
                    ),
                    screenings (
                        id,
                        overall_status,
                        health_score,
                        screening_status,
                        left_ear_results,
                        right_ear_results,
                        notes,
                        health_worker_id,
                        created_at
                    )
                `)
                .eq('receiving_doctor_id', doctorId)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching doctor referrals:', error);
                throw error;
            }

            return data || [];
        },
        enabled: !!doctorId,
    });
}

export function useUpdateReferral() {
    const queryClient = useQueryClient();
    
    return useMutation<any, Error, { id: string; status: 'pending' | 'accepted' | 'completed' | 'cancelled' }>({
        mutationFn: async ({ id, status }) => {
            const { data, error } = await (supabase
                .from('referrals') as any)
                .update({ status })
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctorReferrals'] });
        },
    });
}
