import { QueryClient } from '@tanstack/react-query';
import localforage from 'localforage';
import { supabase } from './supabase';
import toast from 'react-hot-toast';

// Configure localforage
localforage.config({
    name: 'HearSafe',
    storeName: 'offline_mutations',
});

interface OfflineMutation {
    id: string;
    table: string;
    action: 'insert' | 'update' | 'delete';
    payload: any;
    timestamp: number;
}

// Keep track of sync status to avoid concurrent syncs
let isSyncing = false;

export async function queueOfflineMutation(table: string, action: 'insert' | 'update' | 'delete', payload: any) {
    const mutation: OfflineMutation = {
        id: crypto.randomUUID(),
        table,
        action,
        payload,
        timestamp: Date.now(),
    };

    try {
        const queue: OfflineMutation[] = await localforage.getItem('mutation_queue') || [];
        queue.push(mutation);
        await localforage.setItem('mutation_queue', queue);
        console.log(`Queued offline mutation for ${table}`);
        toast.promise(Promise.resolve(), {
            loading: 'Saving offline...',
            success: 'Saved offline. Will sync when reconnected.',
            error: '',
        });
    } catch (error) {
        console.error('Failed to queue offline mutation:', error);
    }
}

export async function syncOfflineMutations(queryClient: QueryClient) {
    if (isSyncing || !navigator.onLine) return;

    isSyncing = true;

    try {
        const queue: OfflineMutation[] = await localforage.getItem('mutation_queue') || [];
        if (queue.length === 0) {
            isSyncing = false;
            return;
        }

        console.log(`Starting sync for ${queue.length} items...`);
        // We could show a toast here, but it might be spammy if it happens often in the background

        const failedQueue: OfflineMutation[] = [];
        let syncSuccessCount = 0;

        // Process sequentially to maintain order
        for (const mutation of queue) {
            try {
                if (mutation.action === 'insert') {
                    // @ts-ignore - Dynamic table names bypass static generic types
                    const { error } = await supabase.from(mutation.table).insert(mutation.payload);
                    if (error) throw error;
                } else if (mutation.action === 'update') {
                    // @ts-ignore - Dynamic table names bypass static generic types
                    const { error } = await supabase.from(mutation.table).update(mutation.payload).eq('id', mutation.payload.id);
                    if (error) throw error;
                } else if (mutation.action === 'delete') {
                    // @ts-ignore - Dynamic table names bypass static generic types
                    const { error } = await supabase.from(mutation.table).delete().eq('id', mutation.payload.id);
                    if (error) throw error;
                }
                syncSuccessCount++;
            } catch (err) {
                console.error(`Failed to sync mutation ${mutation.id}:`, err);
                failedQueue.push(mutation);
            }
        }

        // Update queue with only failed items
        await localforage.setItem('mutation_queue', failedQueue);

        if (syncSuccessCount > 0) {
            toast.success(`Successfully synced ${syncSuccessCount} offline actions.`);
            // Invalidate EVERYTHING since we don't know exactly what changed in a broad sense,
            // or we could be smarter, but bulk invalidation is safer for a general sync.
            queryClient.invalidateQueries();
        }

    } catch (error) {
        console.error('Error during offline sync process:', error);
    } finally {
        isSyncing = false;
    }
}

// Setup a listener for when we come back online
export function setupOfflineSync(queryClient: QueryClient) {
    window.addEventListener('online', () => {
        console.log('App came online, attempting to sync...');
        syncOfflineMutations(queryClient);
    });

    // Attempt sync immediately on load just in case we were offline when closed
    if (navigator.onLine) {
        syncOfflineMutations(queryClient);
    }
}
