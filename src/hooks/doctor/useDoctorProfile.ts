import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export function useDoctorProfile() {
    const { profile } = useAuth();

    return useQuery({
        queryKey: ['doctorProfile', profile?.id],
        queryFn: async () => {
            if (!profile?.id) return null;

            const { data, error } = await supabase
                .from('ent_doctors')
                .select('*')
                .eq('profile_id', profile.id)
                .maybeSingle();

            if (error) {
                console.error('Error fetching doctor profile:', error);
                throw error;
            }

            // AUTO-REPAIR: If record doesn't exist in ent_doctors, create one
            if (!data) {
                console.log('Doctor record missing in ent_doctors, creating one for profile:', profile.id);
                const { data: newData, error: insertError } = await (supabase
                    .from('ent_doctors') as any)
                    .insert({
                        profile_id: profile.id,
                        name: profile.full_name || 'Dr. ' + (profile.email?.split('@')[0] || 'Unknown'),
                        clinic_name: 'HearSafe Clinic',
                        practice_name: 'ENT Specialist'
                    } as any)
                    .select()
                    .single();

                if (insertError) {
                    console.error('Failed to auto-repair doctor record:', insertError);
                    return null;
                }
                return newData;
            }

            return data;
        },
        enabled: !!profile?.id && profile.role === 'ent_doctor',
    });
}
