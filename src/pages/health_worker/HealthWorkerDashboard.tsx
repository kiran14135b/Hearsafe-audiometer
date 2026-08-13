import { useState, useEffect } from 'react';
import { Users, FileText, Clock, AlertCircle, TrendingUp, ArrowRight, CheckCircle, Activity, Building2 } from 'lucide-react';
import { NoiseDetector } from '../../components/NoiseDetector';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import { useScreenings } from '../../hooks/useScreenings';
import { useSchools } from '../../hooks/useSchools';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import clsx from 'clsx';

const STATUS_STYLES: Record<string, { bar: string; badge: string }> = {
    Normal: { bar: 'bg-emerald-400', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
    Mild: { bar: 'bg-amber-400', badge: 'bg-amber-50 text-amber-700 ring-amber-200' },
    Moderate: { bar: 'bg-orange-400', badge: 'bg-orange-50 text-orange-700 ring-orange-200' },
    Severe: { bar: 'bg-red-500', badge: 'bg-red-50 text-red-700 ring-red-200' },
    Profound: { bar: 'bg-purple-700', badge: 'bg-purple-50 text-purple-700 ring-purple-200' },
    Pending: { bar: 'bg-gray-300', badge: 'bg-gray-50 text-gray-600 ring-gray-200' },
};

export default function HealthWorkerDashboard() {
    const { profile } = useAuth();
    const workerId = profile?.id || null;
    const { data: schools = [] } = useSchools();

    const [selectedSchoolId, setSelectedSchoolId] = useState<string>('');
    // Removed auto-default to primarySchoolId to default to 'All School'

    const activeSchoolId = selectedSchoolId;
    const queryClient = useQueryClient();
    const { data: stats, isLoading: statsLoading } = useDashboardStats(activeSchoolId, workerId ?? '');
    const { data: recentScreenings, isLoading: screeningsLoading } = useScreenings({ healthWorkerId: workerId ?? '' });

    useEffect(() => {
        if (!workerId || !activeSchoolId) return;

        const channel = supabase
            .channel('dashboard-updates')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'screenings', filter: `health_worker_id=eq.${workerId}` },
                (payload) => {
                    if (payload.new.overall_status === 'Severe' || payload.new.overall_status === 'Profound') {
                        toast.error(`🚨 New ${payload.new.overall_status} Referral Alert!`, { duration: 5000 });
                    }
                    queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
                    queryClient.invalidateQueries({ queryKey: ['screenings'] });
                })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'students', filter: `school_id=eq.${activeSchoolId}` },
                () => queryClient.invalidateQueries({ queryKey: ['dashboardStats'] }))
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [queryClient, workerId, activeSchoolId]);

    const statItems = [
        {
            name: 'Total Students', value: statsLoading ? '—' : stats?.totalStudents,
            icon: Users, gradient: 'from-blue-500 to-indigo-600',
            bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-100',
            sub: 'Enrolled at school', trend: '+4 this month',
        },
        {
            name: "Today's Screenings", value: statsLoading ? '—' : stats?.todayScreenings,
            icon: FileText, gradient: 'from-indigo-500 to-purple-600',
            bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-100',
            sub: 'Completed today', trend: 'On track',
        },
        {
            name: 'Pending Tests', value: statsLoading ? '—' : stats?.pendingTests,
            icon: Clock, gradient: 'from-amber-500 to-orange-500',
            bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100',
            sub: 'Awaiting screening', trend: 'Action needed',
        },
        {
            name: 'Referred Cases', value: statsLoading ? '—' : stats?.referredCases,
            icon: AlertCircle, gradient: 'from-red-500 to-rose-600',
            bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-100',
            sub: 'Sent to specialist', trend: 'Monitor closely',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Good morning, {profile?.full_name?.split(' ')[0] || 'there'} 👋
                    </h1>
                    <div className="mt-1 flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
                        <p className="text-sm text-gray-500 font-medium">Live overview · </p>
                        <div className="relative flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                            <select 
                                value={activeSchoolId}
                                onChange={(e) => setSelectedSchoolId(e.target.value)}
                                className="bg-transparent border-none p-0 pr-6 text-sm font-bold text-indigo-600 focus:ring-0 cursor-pointer hover:text-indigo-700 transition-colors"
                            >
                                <option value="">All School</option>
                                {(schools as any[]).map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Link to="/health-worker/screenings"
                        className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-md shadow-indigo-200">
                        <Activity className="w-4 h-4" />
                        New Screening
                    </Link>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {statItems.map((item) => (
                    <div key={item.name}
                        className={`relative overflow-hidden rounded-2xl bg-white p-5 border ${item.border} shadow-sm hover:shadow-md transition-shadow duration-300`}>
                        {/* Gradient bar */}
                        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${item.gradient}`} />

                        <div className="flex items-start justify-between">
                            <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}>
                                <item.icon className={`w-5 h-5 ${item.text}`} />
                            </div>
                            <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                <TrendingUp className="w-3 h-3" />{item.trend}
                            </span>
                        </div>
                        <p className={`text-3xl font-bold ${item.text} mt-3`}>{item.value ?? '—'}</p>
                        <p className="text-sm font-semibold text-gray-700 mt-0.5">{item.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.sub}</p>
                    </div>
                ))}
            </div>

            {/* Main content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Screenings */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                        <div>
                            <h3 className="font-semibold text-gray-900">Recent Screenings</h3>
                            <p className="text-xs text-gray-400 mt-0.5">Latest hearing test results</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full ring-1 ring-emerald-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Live
                            </span>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-50">
                        {/* Table Header */}
                        <div className="grid grid-cols-12 gap-4 bg-gray-50 px-6 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                            <div className="col-span-4">Student</div>
                            <div className="col-span-2">Class</div>
                            <div className="col-span-3">Status</div>
                            <div className="col-span-3 text-right">Time</div>
                        </div>

                        {screeningsLoading ? (
                            <div className="p-10 text-center">
                                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                                <p className="text-sm text-gray-400 mt-3">Loading screenings...</p>
                            </div>
                        ) : !recentScreenings?.length ? (
                            <div className="p-10 text-center">
                                <FileText className="w-10 h-10 text-gray-200 mx-auto" />
                                <p className="text-sm text-gray-400 mt-3">No recent screenings yet.</p>
                                <Link to="/health-worker/screenings" className="text-indigo-600 text-sm font-medium hover:underline mt-1 block">
                                    Start your first screening →
                                </Link>
                            </div>
                        ) : (
                            recentScreenings.map((screening) => {
                                const status = screening.overall_status || 'Pending';
                                const styles = STATUS_STYLES[status] || STATUS_STYLES.Pending;
                                return (
                                    <div key={screening.id}
                                        className="grid grid-cols-12 gap-4 items-center px-6 py-3.5 hover:bg-gray-50/70 transition-colors">
                                        <div className="col-span-4 flex items-center gap-2.5">
                                            <div className={`w-2 h-8 rounded-full ${styles.bar}`} />
                                            <span className="font-medium text-gray-800 text-sm">
                                                {(screening.students as any)?.first_name} {(screening.students as any)?.last_name}
                                            </span>
                                        </div>
                                        <div className="col-span-2 text-sm text-gray-500">
                                            {(screening.students as any)?.class}
                                        </div>
                                        <div className="col-span-3">
                                            <span className={clsx('inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold ring-1', styles.badge)}>
                                                {status === 'Normal' && <CheckCircle className="w-3 h-3" />}
                                                {status === 'Severe' && <AlertCircle className="w-3 h-3" />}
                                                {status}
                                            </span>
                                        </div>
                                        <div className="col-span-3 text-sm text-gray-400 text-right">
                                            {new Date(screening.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="border-t border-gray-100 px-6 py-3">
                        <Link to="/health-worker/screenings"
                            className="flex items-center justify-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
                            View all screenings <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>

                {/* Noise Detector */}
                <div className="lg:col-span-1">
                    <NoiseDetector />
                </div>
            </div>
        </div>
    );
}
