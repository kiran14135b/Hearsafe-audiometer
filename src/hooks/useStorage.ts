import { useState } from 'react';
import { supabase } from '../lib/supabase';

export function useStorage() {
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const uploadFile = async (
        bucket: string,
        path: string,
        file: File,
        options?: {
            cacheControl?: string;
            upsert?: boolean;
        }
    ) => {
        try {
            setIsUploading(true);
            setError(null);

            const { data, error: uploadError } = await supabase.storage
                .from(bucket)
                .upload(path, file, {
                    cacheControl: '3600',
                    upsert: false,
                    ...options,
                });

            if (uploadError) {
                throw uploadError;
            }

            return data;
        } catch (err) {
            setError(err instanceof Error ? err : new Error('An unknown error occurred during upload.'));
            throw err;
        } finally {
            setIsUploading(false);
        }
    };

    const getFileUrl = (bucket: string, path: string) => {
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        return data.publicUrl;
    };

    const deleteFile = async (bucket: string, path: string) => {
        try {
            setError(null);
            const { error: deleteError } = await supabase.storage.from(bucket).remove([path]);
            if (deleteError) {
                throw deleteError;
            }
            return true;
        } catch (err) {
            setError(err instanceof Error ? err : new Error('An unknown error occurred during deletion.'));
            throw err;
        }
    };

    return {
        uploadFile,
        getFileUrl,
        deleteFile,
        isUploading,
        error,
    };
}
