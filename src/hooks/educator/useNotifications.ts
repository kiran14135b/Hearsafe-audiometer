import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

type Notification = {
    id: string;
    user_id: string;
    message: string;
    read: boolean;
    created_at: string;
};



export function useNotifications(userId: string | undefined) {
    const [localNotifications, setLocalNotifications] = useState<Notification[]>([]);

    const query = useQuery({
        queryKey: ['notifications', userId],
        queryFn: async (): Promise<Notification[]> => {
            if (!userId) {
                return [];
            }

            const { data, error } = await supabase
                .from('notifications')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(20);

            if (error) return [];
            return (data as Notification[]) ?? [];
        },
        enabled: true,
        staleTime: 10_000,
    });

    // Real-time subscription
    useEffect(() => {
        if (!userId) return;

        const channel = supabase
            .channel('educator-notifications')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'notifications',
                filter: `user_id=eq.${userId}`,
            }, (payload) => {
                setLocalNotifications(prev => [payload.new as Notification, ...prev]);
            })
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [userId]);

    const notifications = query.data ?? localNotifications;
    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        setLocalNotifications(prev => prev.map(n => ({ ...n, read: true })));
        if (userId) {
            void (supabase as any).from('notifications').update({ read: true }).eq('user_id', userId);
        }
    };

    return { notifications, unreadCount, markAllRead, isLoading: query.isLoading };
}
