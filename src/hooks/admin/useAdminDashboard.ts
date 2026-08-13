import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

// ---------------------------------------------------------------------------
// System-wide KPI counts
// ---------------------------------------------------------------------------
export function useAdminStats() {
    return useQuery({
        queryKey: ['adminStats'],
        queryFn: async () => {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

            const [
                { count: totalUsers },
                { count: totalSchools },
                { count: monthlyScreenings },
                { count: pendingReferrals },
                { count: atRiskStudents },
                { count: totalStudents },
            ] = await Promise.all([
                supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('is_active', true),
                supabase.from('schools').select('id', { count: 'exact', head: true }).eq('is_active', true),
                supabase.from('screenings').select('id', { count: 'exact', head: true }).gte('created_at', startOfMonth),
                supabase.from('referrals').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
                supabase.from('screenings').select('id', { count: 'exact', head: true }).eq('screening_status', 'refer'),
                supabase.from('students').select('id', { count: 'exact', head: true }),
            ]);

            return {
                totalUsers: totalUsers ?? 0,
                totalSchools: totalSchools ?? 0,
                monthlyScreenings: monthlyScreenings ?? 0,
                pendingReferrals: pendingReferrals ?? 0,
                atRiskStudents: atRiskStudents ?? 0,
                totalStudents: totalStudents ?? 0,
            };
        },
        staleTime: 60_000,
    });
}

// ---------------------------------------------------------------------------
// Monthly trends (last 6 months)
// ---------------------------------------------------------------------------
export function useAdminTrends() {
    return useQuery({
        queryKey: ['adminTrends'],
        queryFn: async () => {
            const months: { label: string; start: string; end: string }[] = [];
            const now = new Date();
            for (let i = 5; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const label = d.toLocaleString('default', { month: 'short' });
                const start = new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
                const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).toISOString();
                months.push({ label, start, end });
            }

            const results = await Promise.all(
                months.map(async ({ label, start, end }) => {
                    const [{ count: screenings }, { count: referrals }] = await Promise.all([
                        supabase.from('screenings').select('id', { count: 'exact', head: true })
                            .gte('created_at', start).lte('created_at', end),
                        supabase.from('referrals').select('id', { count: 'exact', head: true })
                            .gte('created_at', start).lte('created_at', end),
                    ]);
                    return { month: label, screenings: screenings ?? 0, referrals: referrals ?? 0 };
                })
            );
            return results;
        },
        staleTime: 120_000,
    });
}

// ---------------------------------------------------------------------------
// Health status distribution (pass/monitor/refer)
// ---------------------------------------------------------------------------
export function useAdminScreeningDist() {
    return useQuery({
        queryKey: ['adminScreeningDist'],
        queryFn: async () => {
            const [{ count: pass }, { count: monitor }, { count: refer }] = await Promise.all([
                supabase.from('screenings').select('id', { count: 'exact', head: true }).eq('screening_status', 'pass'),
                supabase.from('screenings').select('id', { count: 'exact', head: true }).eq('screening_status', 'monitor'),
                supabase.from('screenings').select('id', { count: 'exact', head: true }).eq('screening_status', 'refer'),
            ]);
            return [
                { name: 'Pass', value: pass ?? 0, color: '#10b981' },
                { name: 'Monitor', value: monitor ?? 0, color: '#f59e0b' },
                { name: 'Refer', value: refer ?? 0, color: '#ef4444' },
            ];
        },
        staleTime: 120_000,
    });
}

// ---------------------------------------------------------------------------
// Recent activity feed (screenings + referrals)
// ---------------------------------------------------------------------------
export function useAdminActivity() {
    return useQuery({
        queryKey: ['adminActivity'],
        queryFn: async () => {
            const [
                { data: recentScreenings },
                { data: recentReferrals },
            ] = await Promise.all([
                supabase
                    .from('screenings')
                    .select('id, created_at, student_id, overall_status, students(first_name, last_name, schools(name))')
                    .order('created_at', { ascending: false })
                    .limit(5),
                supabase
                    .from('referrals')
                    .select('id, created_at, status, students(first_name, last_name, schools(name))')
                    .order('created_at', { ascending: false })
                    .limit(5),
            ]);

            type FeedItem = { type: 'screening' | 'referral'; time: string; label: string; critical: boolean };
            const feed: FeedItem[] = [];

            for (const s of (recentScreenings ?? []) as any[]) {
                const student = s.students;
                const school = student?.schools?.name ?? 'Unknown School';
                const name = student ? `${student.first_name} ${student.last_name}` : 'Unknown';
                feed.push({
                    type: 'screening',
                    time: s.created_at,
                    label: `${school} — ${name} screened (${s.overall_status ?? 'pending'})`,
                    critical: s.overall_status === 'Severe' || s.overall_status === 'Profound',
                });
            }

            for (const r of (recentReferrals ?? []) as any[]) {
                const student = r.students;
                const school = student?.schools?.name ?? '';
                const name = student ? `${student.first_name} ${student.last_name}` : 'Unknown';
                feed.push({
                    type: 'referral',
                    time: r.created_at,
                    label: `Referral ${r.status}: ${name}${school ? ` (${school})` : ''}`,
                    critical: r.status === 'pending',
                });
            }

            feed.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
            return feed.slice(0, 8);
        },
        staleTime: 30_000,
    });
}

// ---------------------------------------------------------------------------
// Top schools by screening count
// ---------------------------------------------------------------------------
export function useAdminTopSchools() {
    return useQuery({
        queryKey: ['adminTopSchools'],
        queryFn: async () => {
            const { data: schoolsData, error } = await supabase
                .from('schools')
                .select('id, name')
                .eq('is_active', true)
                .limit(10);

            if (error || !schoolsData) return [];
            const schools = schoolsData as { id: string; name: string }[];

            const results = await Promise.all(
                schools.map(async (school, idx) => {
                    // Get all student IDs for this school first to avoid repeated async calls in the next step
                    const { data: studentData } = await supabase
                        .from('students')
                        .select('id')
                        .eq('school_id', school.id);
                    
                    const studentIds = (studentData as { id: string }[] | null)?.map(s => s.id) ?? [];

                    if (studentIds.length === 0) {
                        return { rank: idx + 1, name: school.name, screenings: 0, passRate: 0 };
                    }

                    const [{ count: screenings }, { count: passed }] = await Promise.all([
                        supabase.from('screenings')
                            .select('id', { count: 'exact', head: true })
                            .in('student_id', studentIds),
                        supabase.from('screenings')
                            .select('id', { count: 'exact', head: true })
                            .eq('screening_status', 'pass')
                            .in('student_id', studentIds),
                    ]);
                    
                    const total = screenings ?? 0;
                    const passRate = total > 0 ? Math.round(((passed ?? 0) / total) * 100) : 0;
                    return { rank: idx + 1, name: school.name, screenings: total, passRate };
                })
            );

            return results
                .filter(s => s.screenings > 0)
                .sort((a, b) => b.screenings - a.screenings)
                .slice(0, 5)
                .map((s, i) => ({ ...s, rank: i + 1 }));
        },
        staleTime: 120_000,
    });
}
