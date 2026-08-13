import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import type { Database } from '../types/database';
import { queueOfflineMutation } from '../lib/offlineSync';

type ScreeningInsert = Database['public']['Tables']['screenings']['Insert'];

export function useScreenings(filters: { healthWorkerId?: string; schoolId?: string; parentId?: string }) {
    return useQuery({
        queryKey: ['screenings', filters],
        queryFn: async () => {
            let query = supabase
                .from('screenings')
                .select(`
                    *,
                    students!inner (
                        first_name,
                        last_name,
                        age,
                        gender,
                        class,
                        section,
                        school_id,
                        schools (
                            name
                        )
                    ),
                    health_worker:health_worker_id (
                        full_name
                    )
                `);

            if (filters.healthWorkerId) {
                query = query.eq('health_worker_id', filters.healthWorkerId);
            }

            if (filters.schoolId) {
                // Filter by student's school since screenings are linked to students
                query = query.eq('students.school_id', filters.schoolId);
            }

            if (filters.parentId) {
                // Filter by parent's children
                query = query.eq('students.parent_id', filters.parentId);
            }

            const { data, error } = await query
                .order('created_at', { ascending: false })
                .limit(200);

            if (error) {
                console.error('Failed to fetch screenings from DB', error);
                throw error;
            }

            return data as any[];
        },
        enabled: !!filters.healthWorkerId || !!filters.schoolId || !!filters.parentId,
    });
}

export function useAddScreening() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newScreening: ScreeningInsert) => {
            if (!navigator.onLine) {
                // If offline, queue it up and return early
                await queueOfflineMutation('screenings', 'insert', newScreening);
                // Return a fake optimistic object
                return { ...newScreening, id: 'temp-' + Date.now() } as any;
            }

            const { data, error } = await supabase
                .from('screenings')
                .insert(newScreening as any)
                .select()
                .single();

            if (error) {
                console.error('Failed to insert screening into DB', error);
                throw error;
            }
            return data as any;
        },
        onSuccess: (data) => {
            // Refresh the health worker's screening list
            queryClient.invalidateQueries({ queryKey: ['screenings'] });
            // Refresh the student portal's health page for the affected student
            queryClient.invalidateQueries({ queryKey: ['studentScreenings', data.student_id] });
            // Broad invalidation to catch any stale student profile caches
            queryClient.invalidateQueries({ queryKey: ['studentScreenings'] });
        },
    });
}

export function useUpdateScreening() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...updates }: { id: string; notes?: string; overall_status?: string; screening_status?: string }) => {
            const { data, error } = await supabase
                .from('screenings')
                // @ts-ignore
                .update(updates)
                .eq('id', id)
                .select()
                .single();

            if (error) {
                console.error('Failed to update screening in DB', error);
                throw error;
            }
            return data;
        },
        onSuccess: (data: any) => {
            queryClient.invalidateQueries({ queryKey: ['screenings'] });
            queryClient.invalidateQueries({ queryKey: ['audiogram', data.student_id] });
            queryClient.invalidateQueries({ queryKey: ['studentScreenings', data.student_id] });
            queryClient.invalidateQueries({ queryKey: ['referrals'] });
        },
    });
}
