import localforage from 'localforage';

// Configure standard localforage instance for this app
localforage.config({
    name: 'HearSafePortal',
    storeName: 'offline_queue'
});

export interface QueuedScreening {
    id: string; // Temporary local ID
    student_id: string;
    left_ear_level: number;
    left_ear_freq: number;
    right_ear_level: number;
    right_ear_freq: number;
    overall_status: string;
    timestamp: number;
}

export const saveScreeningOffline = async (screening: QueuedScreening) => {
    try {
        const queue = await getOfflineQueue();
        queue.push(screening);
        await localforage.setItem('screenings', queue);
        return true;
    } catch (error) {
        console.error('Error saving offline:', error);
        return false;
    }
};

export const getOfflineQueue = async (): Promise<QueuedScreening[]> => {
    try {
        const queue = await localforage.getItem<QueuedScreening[]>('screenings');
        return queue || [];
    } catch (error) {
        console.error('Error getting offline queue:', error);
        return [];
    }
};

export const clearOfflineQueue = async () => {
    try {
        await localforage.removeItem('screenings');
        return true;
    } catch (error) {
        console.error('Error clearing offline queue:', error);
        return false;
    }
};
