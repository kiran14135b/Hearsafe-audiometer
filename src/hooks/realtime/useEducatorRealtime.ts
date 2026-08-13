import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useEducatorRealtime(schoolId: string | undefined) {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!schoolId) return;

        // Listen to new screenings for the school (in a real app, join via student's school_id, but here we invalidate globally if we don't have direct access)
        const screeningsSubscription = supabase
            .channel('educator-screenings')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'screenings',
                },
                () => {
                    console.log('Realtime change for screenings (educator)');
                    // Assuming educator sees screenings through a specific query key
                    queryClient.invalidateQueries({ queryKey: ['screenings'] });
                }
            )
            .subscribe();

        // Listen to student updates (e.g. notes or classroom changes)
        const studentsSubscription = supabase
            .channel('educator-students')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'students',
                    filter: `school_id=eq.${schoolId}`,
                },
                () => {
                    console.log('Realtime change for students (educator)');
                    queryClient.invalidateQueries({ queryKey: ['students', schoolId] });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(screeningsSubscription);
            supabase.removeChannel(studentsSubscription);
        };
    }, [schoolId, queryClient]);
}
