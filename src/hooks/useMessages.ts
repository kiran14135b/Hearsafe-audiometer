import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useSendMessage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ senderId, receiverId, content }: { senderId: string; receiverId: string; content: string }) => {
            if (!senderId || !receiverId || !content.trim()) {
                throw new Error('Missing required fields for sending message');
            }

            // 1. Find or create conversation
            // Ensure consistent participant ordering for lookup
            const [p1, p2] = [senderId, receiverId].sort();

            let { data: conversation, error: convError } = await (supabase
                .from('conversations') as any)
                .select('id')
                .eq('participant1_id', p1)
                .eq('participant2_id', p2)
                .maybeSingle();

            if (convError) {
                console.error('Error finding conversation:', convError);
                throw convError;
            }

            let conversationId = conversation?.id;

            if (!conversationId) {
                const { data: newConv, error: createError } = await (supabase
                    .from('conversations') as any)
                    .insert({ participant1_id: p1, participant2_id: p2 })
                    .select('id')
                    .single();
                
                if (createError) {
                    console.error('Error creating conversation:', createError);
                    throw createError;
                }
                conversationId = newConv.id;
            }

            // 2. Insert message
            const { error: msgError } = await (supabase
                .from('messages') as any)
                .insert({
                    conversation_id: conversationId,
                    sender_id: senderId,
                    content
                });

            if (msgError) {
                console.error('Error inserting message:', msgError);
                throw msgError;
            }

            return { conversationId };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
            queryClient.invalidateQueries({ queryKey: ['messages'] });
        }
    });
}
