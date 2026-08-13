import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export function useStudentRealtime(studentId: string | undefined) {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!studentId) return;

        // Listen for progress/achievement updates for this student
        const progressSubscription = supabase
            .channel('student-progress')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'student_progress',
                    filter: `student_id=eq.${studentId}`,
                },
                () => {
                    console.log('Realtime change: student progress');
                    queryClient.invalidateQueries({ queryKey: ['student-progress', studentId] });
                    queryClient.invalidateQueries({ queryKey: ['student-achievements', studentId] });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(progressSubscription);
        };
    }, [studentId, queryClient]);
}
