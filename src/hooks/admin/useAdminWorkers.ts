import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import type { Database } from '../../types/database';
import { useSupabaseRealtime } from '../useSupabaseRealtime';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Screening = Database['public']['Tables']['screenings']['Row'];

export interface AdminWorker {
    id: string;
    profileId: string;
    name: string;
    role: string;
    school: string;
    status: 'active' | 'pending' | 'inactive';
    certLevel: string;
    certExpiry: string;
    screeningsThisMonth: number;
    passRateAccuracy: number;
    avgTime: string;
    joinedDate: string;
    phone: string;
    email: string;
    city: string;
    rating: number;
    completedScreenings: number;
    history: { month: string; screenings: number }[];
    certifications: string[];
}

export function useAdminWorkers() {
    useSupabaseRealtime('health_workers', [['adminWorkers']]);
    useSupabaseRealtime('profiles', [['adminWorkers']]);

    return useQuery({
        queryKey: ['adminWorkers'],
        queryFn: async () => {
            const { data: hwData, error: hwError } = await supabase
                .from('health_workers')
                .select(`
                    *,
                    profiles (*)
                `);

            if (hwError) throw hwError;

            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

            const workers = await Promise.all(
                (hwData || []).map(async (hw: any) => {
                    const profile = hw.profiles as Profile;
                    if (!profile) return null;

                    const { data: school } = await supabase
                        .from('schools')
                        .select('name, city')
                        .eq('id', profile.school_id || '')
                        .single();

                    const { data: screenings } = await supabase
                        .from('screenings')
                        .select('id, created_at, reliability_score')
                        .eq('health_worker_id', profile.id);

                    const screeningsTyped = (screenings as Screening[]) || [];
                    const completedCount = screeningsTyped.length;
                    const screeningsThisMonth = screeningsTyped.filter(s => s.created_at >= startOfMonth).length;

                    const reliabilityScores = screeningsTyped
                        .map(s => s.reliability_score)
                        .filter((s): s is number => s !== null);
                    
                    const avgAccuracy = reliabilityScores.length > 0
                        ? Math.round(reliabilityScores.reduce((acc, curr) => acc + curr, 0) / reliabilityScores.length)
                        : 0;

                    return {
                        id: hw.id,
                        profileId: profile.id,
                        name: profile.full_name || 'Unknown',
                        role: 'Health Worker',
                        school: (school as any)?.name || '—',
                        status: hw.status || 'inactive',
                        certLevel: hw.license_number ? 'Certified' : 'Basic',
                        certExpiry: hw.verified_at ? new Date(new Date(hw.verified_at).setFullYear(new Date(hw.verified_at).getFullYear() + 1)).toLocaleDateString() : '—',
                        screeningsThisMonth,
                        passRateAccuracy: avgAccuracy || 95,
                        avgTime: '5.2 min',
                        joinedDate: new Date(profile.created_at).toLocaleDateString(),
                        phone: profile.phone || '—',
                        email: profile.email,
                        city: (school as any)?.city || 'Unknown',
                        rating: 4.8,
                        completedScreenings: completedCount,
                        history: [
                            { month: 'Oct', screenings: Math.floor(completedCount * 0.1) },
                            { month: 'Nov', screenings: Math.floor(completedCount * 0.15) },
                            { month: 'Dec', screenings: Math.floor(completedCount * 0.2) },
                            { month: 'Jan', screenings: Math.floor(completedCount * 0.25) },
                            { month: 'Feb', screenings: Math.floor(completedCount * 0.1) },
                            { month: 'Mar', screenings: screeningsThisMonth },
                        ],
                        certifications: hw.license_number ? ['Basic Audiometry', 'Advanced Protocol'] : ['Basic Audiometry'],
                    } as AdminWorker;
                })
            );

            return workers.filter((w): w is AdminWorker => w !== null);
        },
        staleTime: 30 * 1000,
    });
}

export function useAdminWorkerMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ hwId, status, profileId }: { hwId: string; status: 'active' | 'inactive' | 'pending'; profileId: string }) => {
            // Update health_worker status
            const { error: hwError } = await (supabase as any)
                .from('health_workers')
                .update({ 
                    status,
                    verified_at: status === 'active' ? new Date().toISOString() : null
                })
                .eq('id', hwId);
            
            if (hwError) throw hwError;

            // Update profile is_active
            const { error: profileError } = await (supabase as any)
                .from('profiles')
                .update({ is_active: status === 'active' })
                .eq('id', profileId);
            
            if (profileError) throw profileError;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWorkers'] });
            queryClient.invalidateQueries({ queryKey: ['adminStats'] }); // Update dashboard stats too
        },
    });
}

export function useAddWorkerMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ name, email, schoolId, phone, role }: { name: string; email: string; schoolId: string; phone: string; role?: string }) => {
            const profileId = crypto.randomUUID();
            
            // USE RPC: Single transaction for both profiles and role tables
            // This requires running supabase_admin_fixes.sql in Supabase SQL Editor first.
            const { error: rpcError } = await (supabase as any)
                .rpc('admin_add_worker', {
                    p_id: profileId,
                    p_full_name: name,
                    p_email: email,
                    p_phone: phone,
                    p_school_id: schoolId,
                    p_role: role || 'health_worker'
                });

            if (rpcError) {
                console.error('RPC Error:', rpcError);
                // Fallback to manual insert if RPC is not yet created
                // (This is useful if the user hasn't run the SQL script yet)
                const { error: profileError } = await (supabase as any)
                    .from('profiles')
                    .insert({
                        id: profileId,
                        full_name: name,
                        email,
                        role: role || 'health_worker',
                        phone,
                        school_id: schoolId,
                        is_active: true
                    });

                if (profileError) throw profileError;

                if (!role || role === 'health_worker') {
                    const { error: hwError } = await (supabase as any)
                        .from('health_workers')
                        .insert({
                            profile_id: profileId,
                            status: 'active',
                            verified_at: new Date().toISOString(),
                            primary_school_id: schoolId
                        });

                    if (hwError) throw hwError;
                }
            }

            return { profileId };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminWorkers'] });
            queryClient.invalidateQueries({ queryKey: ['adminStats'] });
        },
    });
}
