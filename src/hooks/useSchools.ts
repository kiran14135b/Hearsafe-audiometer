import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useSchools() {
    return useQuery({
        queryKey: ['schools'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('schools')
                .select('id, name, city')
                .eq('is_active', true)
                .order('name');
            
            if (error) throw error;
            return data;
        },
        staleTime: 5 * 1000, // Reduced to 5 seconds for better UX when adding new schools
    });
}

export function useAddSchool() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ name, city }: { name: string; city: string }) => {
            // Generate a random 6-character access code
            const accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
            
            const { data, error } = await supabase
                .from('schools')
                .insert({ 
                    name, 
                    city,
                    access_code: accessCode,
                    is_active: true 
                } as any)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['schools'] });
        },
    });
}
