import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useParentAppointments(parentId: string | undefined) {
    return useQuery({
        queryKey: ['parent-appointments', parentId],
        queryFn: async () => {
            if (!parentId) return [];

            const { data, error } = await supabase
                .from('appointments')
                .select(`
                    *,
                    ent_doctors (
                        id,
                        name,
                        clinic_name,
                        specialization,
                        practice_phone
                    ),
                    clinics (
                        name,
                        address
                    )
                `)
                .eq('patient_id', parentId)
                .order('appointment_date', { ascending: true });

            if (error) throw error;
            return (data || []) as any[];
        },
        enabled: !!parentId,
    });
}

export function useCreateAppointment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (appointment: {
            patient_id: string;
            doctor_id: string;
            clinic_id?: string;
            appointment_date: Date;
            reason: string;
            status?: 'pending' | 'scheduled';
        }) => {
            const { data, error } = await (supabase
                .from('appointments') as any)
                .insert([{
                    ...appointment,
                    status: appointment.status || 'pending',
                }])
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['parent-appointments', variables.patient_id] });
            queryClient.invalidateQueries({ queryKey: ['doctor-appointments'] });
        },
    });
}
