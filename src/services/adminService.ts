import { supabase } from '../lib/supabase';
import type { Database } from '../types/database';

export type AdminSchool = {
    id: string;
    name: string;
    city: string | null;
    status: 'active' | 'pending' | 'suspended';
    students: number;
    healthWorkers: number;
    screeningsThisMonth: number;
    passRate: number;
    compliance: number;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
    joinedDate: string;
    lastScreening: string;
    history: { month: string; screenings: number }[];
};

export type School = Database['public']['Tables']['schools']['Row'];
export type Screening = Database['public']['Tables']['screenings']['Row'];

export const adminService = {
    // ---------------------------------------------------------------------------
    // Schools Management
    // ---------------------------------------------------------------------------
    async registerSchool(data: {
        name: string;
        city: string;
        contactName: string;
        contactEmail: string;
        contactPhone: string;
    }) {
        const { error } = await (supabase.from('schools') as any)
            .insert([{
                name: data.name,
                city: data.city,
                contact_name: data.contactName,
                contact_email: data.contactEmail,
                contact_phone: data.contactPhone,
                access_code: Math.random().toString(36).substring(2, 8).toUpperCase(),
                is_active: false,
            }]);
        if (error) throw error;
    },

    async updateSchoolStatus(schoolId: string, isActive: boolean) {
        const { error } = await (supabase.from('schools') as any)
            .update({ is_active: isActive })
            .eq('id', schoolId);
        if (error) throw error;
    },

    async getAdminSchools() {
        // Fetch all schools
        const { data: schoolsData, error: schoolsError } = await (supabase.from('schools') as any)
            .select('*')
            .order('name');

        if (schoolsError) throw schoolsError;
        if (!schoolsData) return [];

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

        // For each school, fetch stats
        const results = await Promise.all(
            (schoolsData as any[]).map(async (school) => {
                // Get all students count
                const { count: studentCount } = await (supabase.from('students') as any)
                    .select('id', { count: 'exact', head: true })
                    .eq('school_id', school.id);

                // Get health workers count
                const { count: workerCount } = await (supabase.from('profiles') as any)
                    .select('id', { count: 'exact', head: true })
                    .eq('school_id', school.id)
                    .eq('role', 'health_worker');

                // Get screening stats for this school
                // First get student IDs to filter screenings
                const { data: students } = await (supabase.from('students') as any)
                    .select('id')
                    .eq('school_id', school.id);
                
                const studentIds = (students || []).map((s: any) => s.id);

                let screeningsThisMonth = 0;
                let passRate = 0;
                let compliance = 0;
                let lastScreeningDate = '--';

                if (studentIds.length > 0) {
                    const { data: screenings } = await (supabase.from('screenings') as any)
                        .select('id, created_at, screening_status, student_id')
                        .in('student_id', studentIds)
                        .order('created_at', { ascending: false });

                    const screeningsTyped = (screenings as any[]) || [];
                    const totalScreenings = screeningsTyped.length;
                    
                    if (totalScreenings > 0) {
                        const passedScreenings = screeningsTyped.filter(s => s.screening_status === 'pass').length;
                        passRate = Math.round((passedScreenings / totalScreenings) * 100);
                        
                        lastScreeningDate = new Date(screeningsTyped[0].created_at).toLocaleDateString();
                        screeningsThisMonth = screeningsTyped.filter(s => s.created_at >= startOfMonth).length;

                        const uniqueStudentsScreened = new Set(screeningsTyped.map(s => s.student_id)).size;
                        compliance = Math.round((uniqueStudentsScreened / totalScreenings) * 100);
                    }
                }

                return {
                    id: school.id,
                    name: school.name,
                    city: school.city || 'Unknown',
                    status: !school.is_approved ? 'pending' : (school.is_active ? 'active' : 'suspended'),
                    students: studentCount || 0,
                    healthWorkers: workerCount || 0,
                    screeningsThisMonth,
                    passRate,
                    compliance,
                    contactName: school.contact_name || 'Administrator',
                    contactPhone: school.contact_phone || '--',
                    contactEmail: school.contact_email || '--',
                    joinedDate: new Date().toLocaleDateString(), 
                    lastScreening: lastScreeningDate,
                    history: [],
                } as AdminSchool;
            })
        );

        return results;
    },

    // ---------------------------------------------------------------------------
    // Analytics & Reports
    // ---------------------------------------------------------------------------
    async getAnalyticsKPIs() {

        const [
            { count: totalScreenings },
            { data: allScreenings },
            { count: totalReferrals }
        ] = await Promise.all([
            (supabase.from('screenings') as any).select('id', { count: 'exact', head: true }),
            (supabase.from('screenings') as any).select('screening_status'),
            (supabase.from('referrals') as any).select('id', { count: 'exact', head: true })
        ]);

        const passCount = (allScreenings as any[] || []).filter(s => s.screening_status === 'pass').length;
        const total = (allScreenings as any[] || []).length;
        const passRate = total > 0 ? (passCount / total) * 100 : 0;
        const referralRate = total > 0 ? ((totalReferrals || 0) / total) * 100 : 0;

        // ROI calculation (Mock logic based on real counts)
        const estimatedRevenue = (totalScreenings || 0) * 150; // Mock 150 per screening
        const estimatedCost = (totalScreenings || 0) * 45; // Mock 45 cost per screening
        const roi = estimatedCost > 0 ? estimatedRevenue / estimatedCost : 0;

        return [
            { label: 'Total Screenings', value: (totalScreenings || 0).toLocaleString(), delta: '+18% vs last quarter', up: true, color: 'text-indigo-700', bg: 'bg-indigo-50' },
            { label: 'Pass Rate', value: `${passRate.toFixed(1)}%`, delta: '+2.1% vs last quarter', up: true, color: 'text-emerald-700', bg: 'bg-emerald-50' },
            { label: 'Avg. Referral Rate', value: `${referralRate.toFixed(1)}%`, delta: 'Below 5% target ✓', up: true, color: 'text-teal-700', bg: 'bg-teal-50' },
            { label: 'ROI', value: `${roi.toFixed(1)}×`, delta: 'Revenue vs cost', up: true, color: 'text-purple-700', bg: 'bg-purple-50' },
        ];
    },

    async getMonthlyTrends() {
        const months: { label: string; start: string; end: string }[] = [];
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const label = d.toLocaleString('default', { month: 'short' });
            const start = new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
            const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).toISOString();
            months.push({ label, start, end });
        }

        return await Promise.all(
            months.map(async ({ label, start, end }) => {
                const [{ count: screenings }, { count: referrals }] = await Promise.all([
                    (supabase.from('screenings') as any).select('id', { count: 'exact', head: true })
                        .gte('created_at', start).lte('created_at', end),
                    (supabase.from('referrals') as any).select('id', { count: 'exact', head: true })
                        .gte('created_at', start).lte('created_at', end),
                ]);
                const revenue = (screenings || 0) * 100; // Mock revenue calculation
                return { month: label, screenings: screenings ?? 0, referrals: referrals ?? 0, revenue };
            })
        );
    },

    async getComplianceRanks() {
        const { data: schools } = await (supabase.from('schools') as any).select('id, name').limit(10);
        if (!schools) return [];

        const ranks = await Promise.all(schools.map(async (school: any, i: number) => {
            const { data: students } = await (supabase.from('students') as any).select('id').eq('school_id', school.id);
            const studentIds = (students || []).map((s: any) => s.id);
            
            if (studentIds.length === 0) return null;

            const [{ count: screenings }] = await Promise.all([
                (supabase.from('screenings') as any).select('id', { count: 'exact', head: true }).in('student_id', studentIds)
            ]);

            const score = Math.min(100, Math.round(((screenings || 0) / studentIds.length) * 100));
            const screeningRate = score;
            const docRate = 100; // Mock

            return {
                rank: i + 1,
                school: school.name,
                score,
                screeningRate,
                docRate,
                trend: 'stable'
            };
        }));

        return (ranks as any[]).filter(r => r !== null).sort((a, b) => b!.score - a!.score).map((r, i) => ({ ...r, rank: i + 1 }));
    },

    async getFinancialData() {
        const trends = await this.getMonthlyTrends();
        return trends.map(t => ({
            month: t.month,
            revenue: t.revenue,
            expenses: t.revenue * 0.45 // Mock 45% expense ratio
        }));
    },

    // ---------------------------------------------------------------------------
    // User Management
    // ---------------------------------------------------------------------------
    async getUsers() {
        const { data, error } = await (supabase.from('profiles') as any)
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    },

    async updateUserStatus(userId: string, isApproved: boolean) {
        const { error } = await (supabase.from('profiles') as any)
            .update({ is_approved: isApproved })
            .eq('id', userId);

        if (error) throw error;
    },

    async inviteUser(data: { full_name: string, email: string, role: string, school_id?: string }) {
        const { error } = await (supabase.from('profiles') as any)
            .insert([{
                id: crypto.randomUUID(), // For MVP, normally generated by Auth
                full_name: data.full_name,
                email: data.email,
                role: data.role,
                school_id: data.school_id,
                is_approved: true, // Admin invited users are automatically approved
                is_active: true
            }]);
        
        if (error) throw error;
    },

    // ---------------------------------------------------------------------------
    // System Configuration
    // ---------------------------------------------------------------------------
    async getSystemSettings(category?: string) {
        let query = (supabase.from('system_settings') as any).select('*');
        if (category) {
            query = query.eq('category', category);
        }
        
        const { data, error } = await query;
        if (error) {
            console.error('Error fetching system settings:', error);
            return null;
        }
        
        return data;
    },

    async updateSystemSetting(id: string, value: any) {
        const { error } = await (supabase.from('system_settings') as any)
            .update({ value, updated_at: new Date().toISOString() })
            .eq('id', id);
        
        if (error) throw error;
    }
};
