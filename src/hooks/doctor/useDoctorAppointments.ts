import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useDoctorAppointments(doctorId?: string) {
    return useQuery({
        queryKey: ['doctorAppointments', doctorId],
        queryFn: async () => {
            if (!doctorId) return [];

            const { data, error } = await supabase
                .from('appointments')
                .select(`
                    *,
                    profiles:patient_id (
                        full_name,
                        avatar_url,
                        created_at,
                        students:students!profile_id (
                            school_id,
                            schools (name)
                        )
                    )
                `)
                .eq('doctor_id', doctorId)
                .order('appointment_date', { ascending: true });

            if (error) {
                console.error('Error fetching doctor appointments:', error);
                throw error;
            }

            return data;
        },
        enabled: !!doctorId,
    });
}

export function useUpdateAppointment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...updates }: { id: string; status?: 'pending' | 'scheduled' | 'completed' | 'cancelled' | 'no_show'; appointment_date?: string; notes?: string }) => {
            const { data, error } = await supabase
                .from('appointments')
                // @ts-ignore
                .update(updates)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctorAppointments'] });
        },
    });
}

export function useDeleteAppointment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const { error } = await supabase
                .from('appointments')
                .delete()
                .eq('id', id);

            if (error) throw error;
            return id;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctorAppointments'] });
        },
    });
}

export function useAddAppointment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newAppt: { patient_id: string; doctor_id: string; appointment_date: string; reason?: string; notes?: string; status?: string }) => {
            const { data, error } = await supabase
                .from('appointments')
                // @ts-ignore
                .insert(newAppt)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctorAppointments'] });
        },
    });
}
