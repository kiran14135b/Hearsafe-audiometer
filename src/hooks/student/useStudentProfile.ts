import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

/**
 * Shared hook for all student portal pages.
 *
 * Resolution order:
 *  1. Find student row WHERE profile_id = auth user id        (already linked)
 *  2a. Name match (first+last, case-insensitive) with no profile_id
 *  2b. First-name-only match within the same school
 *  2c. Any single unlinked student in the same school (single-student schools)
 *  3.  Create a new row ONLY if nothing matched above         (truly new account)
 *
 * This ensures that when a health worker adds a student manually and later that
 * student signs up, their screenings/data automatically appear in the student portal.
 */
export function useStudentProfile() {
    const { profile } = useAuth();

    return useQuery({
        queryKey: ['studentProfile', profile?.id],
        queryFn: async () => {
            if (!profile?.id) return null;

            const schoolId = profile.school_id || 'd1ba280f-90db-4927-8178-5d43ef19ec6b';

            // ── Step 1: Find by profile_id (fast path, already linked) ──────
            const { data: linked } = await (supabase as any)
                .from('students')
                .select('*')
                .eq('profile_id', profile.id)
                .maybeSingle();

            if (linked) return linked as any;

            // ── Helper: link an existing row and return it ───────────────────
            const linkRow = async (id: string) => {
                const { data } = await (supabase as any)
                    .from('students')
                    .update({ profile_id: profile.id })
                    .eq('id', id)
                    .select()
                    .single();
                return data ?? null;
            };

            // ── Step 2a: Full name match (first + last) ──────────────────────
            const nameParts = (profile.full_name || '').trim().split(/\s+/);
            const firstName = nameParts[0] || '';
            const lastName  = nameParts.slice(1).join(' ') || '';

            if (firstName) {
                const q = (supabase as any)
                    .from('students')
                    .select('*')
                    .ilike('first_name', firstName)
                    .is('profile_id', null)
                    .eq('school_id', schoolId);

                // Apply last-name filter only when we actually have one
                const { data: candidates } = lastName
                    ? await q.ilike('last_name', lastName)
                    : await q;

                if (candidates?.length === 1) {
                    const linked2 = await linkRow(candidates[0].id);
                    if (linked2) return linked2 as any;
                }

                // ── Step 2b: (Removed) First-name-only (relaxed, same school) ──────────
                // Removed to prevent aggressive linking to wrong students

            } // end if (firstName)

            // ── Step 3: Truly new account — create a fresh row ───────────────
            const { data: created, error: insertErr } = await (supabase as any)
                .from('students')
                .insert({
                    profile_id: profile.id,
                    first_name: firstName || 'Student',
                    last_name:  lastName  || '',
                    class:      'Unknown',
                    section:    'Unknown',
                    school_id:  schoolId,
                })
                .select()
                .single();

            if (insertErr) throw insertErr;
            return created as any;
        },
        enabled: !!profile?.id,
        retry: 1,
        staleTime: 30_000,
    });
}
