import { useEffect } from 'react';
import { Users, ClipboardCheck, AlertTriangle, BookOpen, ClipboardList, MessageSquare, Calendar, ChevronRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useEducatorDashboard } from '../../hooks/educator/useEducatorDashboard';
import { supabase } from '../../lib/supabase';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const STATUS_BAR_COLORS = {
    normal: 'bg-emerald-500',
    mild: 'bg-yellow-400',
    moderate: 'bg-orange-500',
    severe: 'bg-red-500',
    profound: 'bg-purple-700',
};

const ACTIVITY_ICONS: Record<string, string> = {
    profound: '🟣',
    severe: '🚨',
    moderate: '⚠️',
    mild: '🟡',
    normal: '✅',
};

const SCHEDULE_STATUS_STYLES: Record<string, string> = {
    completed: 'text-emerald-700 bg-emerald-50 ring-emerald-200',
    'in-progress': 'text-blue-700 bg-blue-50 ring-blue-200',
    pending: 'text-gray-600 bg-gray-50 ring-gray-200',
};

export default function EducatorDashboard() {
    const { profile } = useAuth();
    const queryClient = useQueryClient();
    const { data: stats, isLoading } = useEducatorDashboard(profile?.school_id ?? null);

    // Real-time subscription for new screenings
    useEffect(() => {
        if (!profile?.school_id) return;

        const screeningsChannel = supabase
            .channel('educator-screenings-updates')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'screenings',
            }, (payload) => {
                const status = payload.new.overall_status;
                if (status === 'Severe' || status === 'Profound') {
                    toast.error(`Severe case detected! Immediate follow-up needed.`, { duration: 6000, icon: '🚨' });
                } else if (status === 'Moderate') {
                    toast('New moderate case — schedule follow-up.', { duration: 4000, icon: '⚠️' });
                }
                queryClient.invalidateQueries({ queryKey: ['educatorDashboard'] });
            })
            .subscribe();

        const sessionsChannel = supabase
            .channel('educator-sessions-updates')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'screening_sessions',
            }, () => {
                queryClient.invalidateQueries({ queryKey: ['educatorDashboard'] });
            })
            .subscribe();

        return () => { 
            supabase.removeChannel(screeningsChannel); 
            supabase.removeChannel(sessionsChannel);
        };
    }, [profile?.school_id, queryClient]);

    const statCards = [
        { name: 'Total Students', value: stats?.totalStudents ?? '—', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
        { name: 'Tests This Month', value: stats?.testsThisMonth ?? '—', icon: ClipboardCheck, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
        { name: 'Need Follow-up', value: stats?.needFollowUp ?? '—', icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
        { name: 'Active Classes', value: stats?.activeClasses ?? '—', icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Educator Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-500">Overview of your classes' hearing health status.</p>
                </div>
                <div className="flex gap-3 flex-wrap">
                    <button className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-colors">
                        <ClipboardList className="h-4 w-4" />
                        View Roster
                    </button>
                    <button className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-colors">
                        <Calendar className="h-4 w-4" />
                        Schedule Screening
                    </button>
                    <button className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors">
                        <MessageSquare className="h-4 w-4" />
                        Message Parents
                    </button>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((card) => (
                    <div key={card.name} className={`relative overflow-hidden rounded-xl bg-white p-6 shadow-sm border ${card.border} hover:shadow-md transition-shadow duration-300`}>
                        <dt>
                            <div className={clsx('absolute rounded-lg p-3', card.bg)}>
                                <card.icon className={clsx('h-6 w-6', card.color)} />
                            </div>
                            <p className="ml-16 truncate text-sm font-medium text-gray-500">{card.name}</p>
                        </dt>
                        <dd className="ml-16 flex items-baseline pb-1 sm:pb-2">
                            {isLoading ? (
                                <div className="h-8 w-12 animate-pulse bg-gray-100 rounded" />
                            ) : (
                                <p className="text-2xl font-semibold text-gray-900">{card.value}</p>
                            )}
                        </dd>
                    </div>
                ))}
            </div>

            {/* Class Cards + Schedule */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Class Cards */}
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-base font-semibold text-gray-900">My Classes</h2>
                    {isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-32 animate-pulse bg-gray-100 rounded-xl" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {stats?.classDistribution.map((cls: any) => {
                                const total = cls.normal + cls.mild + cls.moderate + cls.severe + cls.profound;
                                const screened = total;
                                const pct = (n: number) => total > 0 ? (n / total) * 100 : 0;
                                const completionPct = cls.students > 0 ? Math.round((screened / cls.students) * 100) : 0;

                                return (
                                    <div key={cls.class} className="rounded-xl bg-white border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all group cursor-pointer">
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-900">{cls.class}</h3>
                                                <p className="text-xs text-gray-500 mt-0.5">{cls.students} students · {screened} screened</p>
                                            </div>
                                            <span className={clsx(
                                                'text-xs font-medium px-2 py-0.5 rounded-full',
                                                cls.profound > 0 ? 'bg-purple-50 text-purple-700' : cls.severe > 0 ? 'bg-red-50 text-red-700' : cls.moderate > 0 ? 'bg-orange-50 text-orange-700' : 'bg-emerald-50 text-emerald-700'
                                            )}>
                                                {cls.profound > 0 ? `${cls.profound} profound` : cls.severe > 0 ? `${cls.severe} severe` : cls.moderate > 0 ? `${cls.moderate} moderate` : 'Healthy'}
                                            </span>
                                        </div>

                                        {/* Status distribution bar */}
                                        <div className="flex h-2 rounded-full overflow-hidden gap-0.5 mb-3">
                                            {cls.normal > 0 && <div className="bg-emerald-500 rounded-full" style={{ width: `${pct(cls.normal)}%` }} />}
                                            {cls.mild > 0 && <div className="bg-yellow-400 rounded-full" style={{ width: `${pct(cls.mild)}%` }} />}
                                            {cls.moderate > 0 && <div className="bg-orange-500 rounded-full" style={{ width: `${pct(cls.moderate)}%` }} />}
                                            {cls.severe > 0 && <div className="bg-red-500 rounded-full" style={{ width: `${pct(cls.severe)}%` }} />}
                                            {cls.profound > 0 && <div className="bg-purple-700 rounded-full" style={{ width: `${pct(cls.profound)}%` }} />}
                                            {total === 0 && <div className="bg-gray-200 rounded-full" style={{ width: '100%' }} />}
                                        </div>

                                        {/* Legend */}
                                        <div className="flex flex-wrap gap-x-3 gap-y-1">
                                            {[
                                                { label: 'Normal', count: cls.normal, color: STATUS_BAR_COLORS.normal },
                                                { label: 'Mild', count: cls.mild, color: STATUS_BAR_COLORS.mild },
                                                { label: 'Moderate', count: cls.moderate, color: STATUS_BAR_COLORS.moderate },
                                                { label: 'Severe', count: cls.severe, color: STATUS_BAR_COLORS.severe },
                                                { label: 'Profound', count: cls.profound, color: STATUS_BAR_COLORS.profound },
                                            ].filter(item => item.count > 0).map(item => (
                                                <span key={item.label} className="flex items-center gap-1 text-xs text-gray-500">
                                                    <span className={`h-2 w-2 rounded-full ${item.color}`} />
                                                    {item.label}: {item.count}
                                                </span>
                                            ))}
                                        </div>

                                        {/* Completion */}
                                        <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
                                            <span className="text-xs text-gray-400">Screening completion</span>
                                            <span className={clsx('text-xs font-semibold', completionPct === 100 ? 'text-emerald-600' : completionPct >= 50 ? 'text-amber-600' : 'text-red-500')}>
                                                {completionPct}%
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Today's Schedule */}
                <div className="space-y-4">
                    <h2 className="text-base font-semibold text-gray-900">Today's Schedule</h2>
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        {isLoading ? (
                            <div className="p-4 space-y-3">
                                {[1, 2, 3, 4].map(i => <div key={i} className="h-16 animate-pulse bg-gray-100 rounded-lg" />)}
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {stats?.todaySchedule.map((item) => (
                                    <div key={item.id} className="px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                                        <div className="text-center min-w-[56px]">
                                            <p className="text-xs font-bold text-gray-800">{item.time.split(' ')[0]}</p>
                                            <p className="text-xs text-gray-400">{item.time.split(' ')[1]}</p>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-800 truncate">{item.class}</p>
                                            <p className="text-xs text-gray-500">{item.students} students</p>
                                        </div>
                                        <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full ring-1 ring-inset', SCHEDULE_STATUS_STYLES[item.status])}>
                                            {item.status === 'in-progress' ? 'In Progress' : item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Recent Activity Feed */}
            <div>
                <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Activity</h2>
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="divide-y divide-gray-50">
                        {isLoading ? (
                            <div className="p-4 space-y-3">
                                {[1, 2, 3].map(i => <div key={i} className="h-16 animate-pulse bg-gray-100 rounded-lg" />)}
                            </div>
                        ) : stats?.recentActivity.map((activity) => (
                            <div key={activity.id} className={clsx(
                                'flex items-start gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors',
                                activity.severity === 'profound' && 'bg-purple-50/40',
                                activity.severity === 'severe' && 'bg-red-50/40',
                                activity.severity === 'moderate' && 'bg-orange-50/40',
                            )}>
                                <span className="text-lg mt-0.5 flex-shrink-0">{ACTIVITY_ICONS[activity.severity] || '📉'}</span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-gray-800">{activity.message}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">{activity.time}</p>
                                </div>
                                <button className="flex-shrink-0 text-gray-300 hover:text-emerald-600 transition-colors">
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
