import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Users, School, Activity, AlertTriangle,
    TrendingUp, TrendingDown, CheckCircle,
    RefreshCw, ArrowUp, Clock,
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useAdminStats, useAdminTrends, useAdminScreeningDist, useAdminActivity, useAdminTopSchools } from '../../hooks/admin/useAdminDashboard';
import { formatDistanceToNow } from 'date-fns';

const systemHealth = [
    { label: 'API Server', status: 'operational', latency: '42ms' },
    { label: 'Database', status: 'operational', latency: '8ms' },
    { label: 'Storage', status: 'warning', latency: '87% used' },
    { label: 'WebSocket', status: 'operational', latency: '12ms' },
];

const RCOLORS = ['#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [refreshing, setRefreshing] = useState(false);

    const { data: stats, refetch: refetchStats } = useAdminStats();
    const { data: trends = [], refetch: refetchTrends } = useAdminTrends();
    const { data: dist = [], refetch: refetchDist } = useAdminScreeningDist();
    const { data: activity = [], refetch: refetchActivity } = useAdminActivity();
    const { data: topSchools = [] } = useAdminTopSchools();

    const handleRefresh = async () => {
        setRefreshing(true);
        await Promise.all([refetchStats(), refetchTrends(), refetchDist(), refetchActivity()]);
        setRefreshing(false);
    };

    const kpis = [
        {
            label: 'Active Users', value: stats ? stats.totalUsers.toLocaleString() : '—',
            delta: 'System-wide', up: true, icon: Users, color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-50', text: 'text-blue-700',
        },
        {
            label: 'Registered Schools', value: stats ? stats.totalSchools.toLocaleString() : '—',
            delta: 'Active schools', up: true, icon: School, color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-50', text: 'text-emerald-700',
        },
        {
            label: 'Screenings This Month', value: stats ? stats.monthlyScreenings.toLocaleString() : '—',
            delta: 'Current month', up: true, icon: Activity, color: 'from-purple-500 to-violet-600', bg: 'bg-purple-50', text: 'text-purple-700',
        },
        {
            label: 'Referrals Pending', value: stats ? stats.pendingReferrals.toLocaleString() : '—',
            delta: `${stats?.atRiskStudents ?? '—'} at-risk students`, up: false, icon: AlertTriangle, color: 'from-amber-500 to-orange-600', bg: 'bg-amber-50', text: 'text-amber-700',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Master Dashboard</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} · Live data
                    </p>
                </div>
                <button
                    onClick={handleRefresh}
                    className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition"
                >
                    <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            {/* System Health Bar */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-4">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">System Health</p>
                <div className="flex flex-wrap gap-6">
                    {systemHealth.map(({ label, status, latency }) => (
                        <div key={label} className="flex items-center gap-2.5">
                            {status === 'operational'
                                ? <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                                : <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />}
                            <div>
                                <p className="text-xs font-semibold text-gray-700">{label}</p>
                                <p className="text-xs text-gray-400">{latency}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {kpis.map(({ label, value, delta, up, icon: Icon, color, bg, text }, idx) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.07 }}
                        className={`${bg} rounded-2xl p-5 border border-white/80 shadow-sm`}
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow`}>
                                <Icon className="w-5 h-5 text-white" />
                            </div>
                            {up ? <TrendingUp className="w-4 h-4 text-emerald-500" /> : <TrendingDown className="w-4 h-4 text-red-400" />}
                        </div>
                        <p className={`text-3xl font-bold ${text}`}>{value}</p>
                        <p className="text-sm font-medium text-gray-700 mt-0.5">{label}</p>
                        <p className="text-xs text-gray-400 mt-1">{delta}</p>
                    </motion.div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Trend Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-indigo-500" />
                            6-Month Screening Trends
                        </h2>
                        <button onClick={() => navigate('/admin/analytics')} className="text-xs text-indigo-600 font-medium hover:text-indigo-700">Full report →</button>
                    </div>
                    {trends.length === 0 ? (
                        <div className="flex items-center justify-center h-52 text-gray-400 text-sm">Loading trends...</div>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart data={trends}>
                                <defs>
                                    <linearGradient id="s" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="r" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                <YAxis tick={{ fontSize: 11 }} />
                                <Tooltip />
                                <Area type="monotone" dataKey="screenings" stroke="#6366f1" strokeWidth={2} fill="url(#s)" name="Screenings" />
                                <Area type="monotone" dataKey="referrals" stroke="#ef4444" strokeWidth={2} fill="url(#r)" name="Referrals" />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Results Distribution */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="font-semibold text-gray-800 mb-4">Results Distribution</h2>
                    <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                            <Pie data={dist} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                                {dist.map((_, i) => <Cell key={i} fill={RCOLORS[i]} />)}
                            </Pie>
                            <Tooltip />
                            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                        {dist.map(d => (
                            <div key={d.name} className="text-center">
                                <p className="text-lg font-bold text-gray-800">{d.value.toLocaleString()}</p>
                                <p className="text-xs text-gray-400">{d.name}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Row */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Top Schools */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-gray-800">Top Performing Schools</h2>
                        <button onClick={() => navigate('/admin/schools')} className="text-xs text-indigo-600 font-medium">View all →</button>
                    </div>
                    {topSchools.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-6">No school data available yet.</p>
                    ) : (
                        <div className="space-y-2">
                            {topSchools.map(({ rank, name, screenings, passRate }) => (
                                <div key={rank} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0">
                                    <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center justify-center">{rank}</span>
                                    <p className="flex-1 font-medium text-gray-800 text-sm">{name}</p>
                                    <span className="text-xs text-gray-400">{screenings} screenings</span>
                                    <div className="flex items-center gap-1">
                                        <ArrowUp className="w-3 h-3 text-emerald-500" />
                                        <span className="text-sm font-bold text-emerald-600">{passRate}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Activity Feed */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="font-semibold text-gray-800 mb-4">Recent Activity</h2>
                    {activity.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-6">No recent activity.</p>
                    ) : (
                        <div className="space-y-3">
                            {activity.map((item, i) => {
                                const Icon = item.type === 'screening'
                                    ? (item.critical ? AlertTriangle : CheckCircle)
                                    : Clock;
                                const color = item.type === 'screening'
                                    ? (item.critical ? 'text-red-500' : 'text-emerald-500')
                                    : 'text-amber-500';
                                return (
                                    <div key={i} className="flex items-start gap-3">
                                        <Icon className={`w-4 h-4 ${color} flex-shrink-0 mt-0.5`} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-gray-700">{item.label}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {formatDistanceToNow(new Date(item.time), { addSuffix: true })}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
