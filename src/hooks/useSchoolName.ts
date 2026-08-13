import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useSchoolName(schoolId: string | null | undefined) {
    return useQuery({
        queryKey: ['school', schoolId],
        queryFn: async () => {
            if (!schoolId) return null;
            const { data } = await (supabase as any)
                .from('schools')
                .select('name')
                .eq('id', schoolId)
                .single();
            return (data?.name as string) ?? null;
        },
        enabled: !!schoolId,
        staleTime: 1000 * 60 * 60, // cache for 1 hour
    });
}
