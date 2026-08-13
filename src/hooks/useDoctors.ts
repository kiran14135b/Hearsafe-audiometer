import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useDoctors() {
    return useQuery({
        queryKey: ['doctors'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('ent_doctors')
                .select('id, name, clinic_name, practice_name, profile_id')
                .order('name');

            if (error) {
                console.error('Error fetching doctors:', error);
                throw error;
            }

            return data || [];
        }
    });
}
