import { useState, useMemo } from 'react';
import {
    Users,
    ClipboardList,
    Calendar,
    AlertTriangle,
    TrendingUp,
    CheckCircle,
    ChevronRight,
    Activity,
    Stethoscope,
    FileText,
    MessageSquare,
    Bell,
    Star,
    Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    BarChart,
    Bar,
    Legend,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { useDoctorProfile } from '../../hooks/doctor/useDoctorProfile';
import { useDoctorDashboardStats } from '../../hooks/doctor/useDoctorDashboardStats';
import { useDoctorReferrals } from '../../hooks/doctor/useDoctorReferrals';
import { useDoctorAppointments } from '../../hooks/doctor/useDoctorAppointments';
import { format } from 'date-fns';


// todaySchedule is now fetched dynamically


const quickActions = [
    { icon: Stethoscope, label: 'New Audiogram', color: 'from-blue-500 to-indigo-600', to: '/doctor/audiogram' },
    { icon: FileText, label: 'Write SOAP Note', color: 'from-emerald-500 to-teal-600', to: '/doctor/documentation' },
    { icon: MessageSquare, label: 'Message Parent', color: 'from-purple-500 to-violet-600', to: '/doctor/messages' },
    { icon: Calendar, label: 'Schedule Appt', color: 'from-amber-500 to-orange-600', to: '/doctor/appointments' },
];

const priorityColors = {
    critical: { bg: 'bg-red-50', border: 'border-red-400', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
    urgent: { bg: 'bg-amber-50', border: 'border-amber-400', badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    high: { bg: 'bg-orange-50', border: 'border-orange-300', badge: 'bg-orange-100 text-orange-700', dot: 'bg-orange-400' },
    routine: { bg: 'bg-blue-50', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-700', dot: 'bg-blue-400' },
};

const statusColors = {
    scheduled: 'text-blue-600 bg-blue-50',
    completed: 'text-emerald-600 bg-emerald-50',
    'in-progress': 'text-blue-600 bg-blue-50 animate-pulse',
    upcoming: 'text-gray-500 bg-gray-50',
    pending: 'text-amber-600 bg-amber-50 border border-amber-200',
    break: 'text-gray-400 bg-gray-50',
};

export default function DoctorDashboard() {
    const navigate = useNavigate();
    const [_activeTab, setActiveTab] = useState('schedule');
    const { data: doctor } = useDoctorProfile();
    const { data: statsData } = useDoctorDashboardStats((doctor as any)?.id);
    const { data: referrals } = useDoctorReferrals((doctor as any)?.id);
    const { data: appointments } = useDoctorAppointments((doctor as any)?.id);

    const todaySchedule = useMemo(() => {
        if (!appointments) return [];
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        return (appointments as any[])
            .filter(appt => format(new Date(appt.appointment_date), 'yyyy-MM-dd') === todayStr)
            .map(appt => ({
            id: appt.id,
            patient: (appt.profiles as any)?.full_name || 'Unknown Patient',
            age: 0, // Age not directly in profiles join but could be added
            time: new Date(appt.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: appt.reason || 'Consultation',
            status: appt.status === 'scheduled' ? 'upcoming' : appt.status,
            room: 'Clinic',
            mode: 'in-person',
            schoolName: (appt.profiles as any)?.students?.[0]?.schools?.name || 'Unknown School'
        }));
    }, [appointments]);

    const weeklyChartData = useMemo(() => {
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        const referredToday = ((referrals as any[]) || []).filter(r => format(new Date(r.created_at), 'yyyy-MM-dd') === todayStr).length;

        return [
            { day: 'Mon', reviewed: 14, referred: 3, scheduled: 8 },
            { day: 'Tue', reviewed: 11, referred: 2, scheduled: 9 },
            { day: 'Wed', reviewed: 16, referred: 4, scheduled: 10 },
            { day: 'Thu', reviewed: 9, referred: 1, scheduled: 7 },
            { day: 'Fri', reviewed: 13, referred: 3, scheduled: 8 },
            { day: 'Sat', reviewed: 5, referred: 1, scheduled: 4 },
            { day: 'Today', reviewed: statsData?.reviewedToday || 0, referred: referredToday, scheduled: statsData?.scheduledToday || 0 },
        ];
    }, [statsData, referrals]);

    const stats = useMemo(() => [
        { label: 'Pending Review', value: statsData?.pendingReview || 0, icon: ClipboardList, color: 'from-amber-500 to-orange-500', bg: 'bg-amber-50', text: 'text-amber-700', delta: 'Requires action' },
        { label: 'Reviewed Today', value: statsData?.reviewedToday || 0, icon: CheckCircle, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50', text: 'text-emerald-700', delta: 'Target: 15' },
        { label: 'Scheduled Today', value: statsData?.scheduledToday || 0, icon: Calendar, color: 'from-blue-500 to-indigo-500', bg: 'bg-blue-50', text: 'text-blue-700', delta: '2 remaining' },
        { label: 'Total Patients', value: statsData?.totalPatients || 0, icon: Users, color: 'from-purple-500 to-violet-500', bg: 'bg-purple-50', text: 'text-purple-700', delta: 'Unique caseload' },
    ], [statsData]);

    const criticalAlerts = useMemo(() => {
        if (!referrals) return [];
        return (referrals as any[])
            .map(r => {
                const studentScreenings = r.students?.screenings || [];
                const latestStudentScreening = studentScreenings.length > 0 
                    ? [...studentScreenings].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
                    : null;
                const activeScreening = r.screenings || latestStudentScreening;

                return {
                    ...r,
                    activeScreening
                };
            })
            .filter(r => r.activeScreening?.screening_status === 'refer' || r.status === 'pending')
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .slice(0, 3)
            .map(r => ({
                id: r.id,
                patient: `${r.students?.first_name} ${r.students?.last_name}`,
                school: r.students?.schools?.name || 'Unknown School',
                age: r.students?.age,
                alert: r.activeScreening?.notes || `Referral received for ${r.activeScreening?.overall_status || 'assessment'}`,
                priority: r.activeScreening?.screening_status === 'refer' ? 'critical' : 'urgent',
                time: new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }));
    }, [referrals]);

    const recentReferrals = useMemo(() => {
        if (!referrals) return [];
        return (referrals as any[])
            .map(r => {
                const studentScreenings = r.students?.screenings || [];
                const latestStudentScreening = studentScreenings.length > 0 
                    ? [...studentScreenings].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
                    : null;
                const activeScreening = r.screenings || latestStudentScreening;

                return {
                    ...r,
                    activeScreening
                };
            })
            .slice(0, 3)
            .map(r => ({
                patient: `${r.students?.first_name} ${r.students?.last_name}`,
                from: 'Health Worker',
                school: r.students?.schools?.name || 'Unknown School',
                priority: r.activeScreening?.screening_status === 'refer' ? 'critical' : 'routine',
                received: new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }));
    }, [referrals]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Clinical Dashboard</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} · {statsData?.scheduledToday || 0} scheduled
                        <span className="ml-2 text-[10px] bg-gray-100 px-1.5 py-0.5 rounded font-mono text-gray-400">Dr. ID: {(doctor as any)?.id?.split('-')[0]}...</span>
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                        <Zap className="w-3 h-3" />
                        Live Updates
                    </div>
                </div>
            </div>

            {/* Critical Alerts Bar */}
            {criticalAlerts.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                        <h2 className="font-semibold text-red-800">Clinical Alerts Requiring Action</h2>
                        <span className="ml-auto text-xs bg-red-100 text-red-600 font-bold px-2.5 py-1 rounded-full">
                            {criticalAlerts.length} alerts
                        </span>
                    </div>
                    <div className="space-y-2">
                        {criticalAlerts.map((a) => {
                            const cfg = priorityColors[a.priority as keyof typeof priorityColors];
                            return (
                                <motion.div
                                    key={a.id}
                                    whileHover={{ x: 4 }}
                                    className={`flex items-start gap-3 p-3 rounded-xl border-l-4 ${cfg.bg} ${cfg.border} cursor-pointer`}
                                >
                                    <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot} flex-shrink-0 mt-1.5`} />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-semibold text-gray-900 text-sm">{a.patient}</span>
                                            <span className="text-xs text-gray-400">{a.school} · Age {a.age}</span>
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${cfg.badge}`}>
                                                {a.priority.toUpperCase()}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 mt-0.5">{a.alert}</p>
                                    </div>
                                    <div className="flex items-center gap-3 flex-shrink-0">
                                        <span className="text-xs text-gray-400">{a.time}</span>
                                        <button
                                            onClick={() => navigate('/doctor/patients')}
                                            className="text-xs bg-white border border-gray-200 text-gray-700 px-3 py-1 rounded-lg font-medium hover:bg-gray-50 transition"
                                        >
                                            Review
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map(({ label, value, icon: Icon, color, bg, text, delta }, idx) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        className={`${bg} rounded-2xl p-5 border border-white/80 shadow-sm`}
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow`}>
                                <Icon className="w-5 h-5 text-white" />
                            </div>
                            <TrendingUp className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className={`text-3xl font-bold ${text}`}>{value}</p>
                        <p className="text-sm font-medium text-gray-700 mt-0.5">{label}</p>
                        <p className="text-xs text-gray-400 mt-1">{delta}</p>
                    </motion.div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {quickActions.map(({ icon: Icon, label, color, to }) => (
                    <motion.button
                        key={label}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate(to)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br ${color} text-white shadow-md hover:shadow-lg transition-shadow`}
                    >
                        <Icon className="w-6 h-6" />
                        <span className="text-sm font-semibold">{label}</span>
                    </motion.button>
                ))}
            </div>

            {/* Main Grid */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Today's Schedule */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-500" />
                            Today's Schedule
                        </h2>
                        <div className="flex gap-2">
                            {['schedule', 'performance'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className="text-xs px-3 py-1.5 rounded-lg font-medium capitalize text-gray-600 hover:bg-gray-100 transition"
                                >
                                    {tab}
                                </button>
                            ))}
                            <button
                                onClick={() => navigate('/doctor/appointments')}
                                className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                            >
                                View all <ChevronRight className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                    <div className="p-4 space-y-2">
                        {todaySchedule.length > 0 ? todaySchedule.map((appt, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: idx * 0.04 }}
                                className={`flex items-center gap-3 p-3 rounded-xl transition ${appt.status === 'break' ? 'opacity-40' : 'hover:bg-gray-50 cursor-pointer'}`}
                            >
                                <div className="w-20 flex-shrink-0">
                                    <span className="text-xs font-semibold text-gray-500">{appt.time}</span>
                                </div>

                                <div className="flex flex-col items-center flex-shrink-0">
                                    <div className={`w-3 h-3 rounded-full ${appt.status === 'completed' ? 'bg-emerald-400' : appt.status === 'in-progress' ? 'bg-blue-500 ring-4 ring-blue-100' : appt.status === 'break' ? 'bg-gray-200' : 'bg-gray-300'}`} />
                                    {idx < todaySchedule.length - 1 && <div className="w-0.5 h-6 bg-gray-100 mt-1" />}
                                </div>

                                {appt.status !== 'break' && (
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-medium text-gray-800 text-sm">{appt.patient}</p>
                                            <span className="text-xs text-gray-400">{appt.schoolName}</span>
                                            {appt.age > 0 && <span className="text-xs text-gray-400">Age {appt.age}</span>}
                                            <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[appt.status as keyof typeof statusColors]}`}>
                                                {appt.status === 'in-progress' ? 'In Progress' : appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-0.5">{appt.type} · {appt.room}</p>
                                    </div>
                                )}
                                {appt.status === 'break' && (
                                    <p className="text-sm text-gray-400 italic">{appt.patient}</p>
                                )}
                            </motion.div>
                        )) : (
                            <div className="py-12 text-center">
                                <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                                <p className="text-sm text-gray-400">No appointments scheduled for today.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right column */}
                <div className="space-y-4">
                    {/* Recent Referrals */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
                                <Bell className="w-4 h-4 text-red-500" />
                                New Referrals
                            </h2>
                            <button onClick={() => navigate('/doctor/referrals')} className="text-xs text-blue-600 font-medium">View all</button>
                        </div>
                        <div className="space-y-2">
                            {recentReferrals.map((r, i) => {
                                const cfg = priorityColors[r.priority as keyof typeof priorityColors];
                                return (
                                    <div key={i} className={`p-3 rounded-xl ${cfg.bg} border ${cfg.border} border-opacity-50`}>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${cfg.dot} flex-shrink-0`} />
                                            <p className="font-medium text-gray-800 text-sm">{r.patient}</p>
                                            <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ml-auto ${cfg.badge}`}>
                                                {r.priority}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1 pl-4">{r.school} · {r.received}</p>
                                    </div>
                                );
                            })}
                        </div>
                        <button
                            onClick={() => navigate('/doctor/referrals')}
                            className="w-full mt-3 py-2 text-sm text-blue-600 font-semibold hover:bg-blue-50 rounded-xl transition"
                        >
                            Process Referrals
                        </button>
                    </div>

                    {/* Performance metrics */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                        <h2 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-sm">
                            <Activity className="w-4 h-4 text-purple-500" />
                            This Week
                        </h2>
                        <div className="space-y-3">
                            {[
                                { label: 'Avg. Review Time', value: '18 min', sub: '↓ 2 min vs last week', color: 'text-emerald-600' },
                                { label: 'Referral Acceptance', value: '94%', sub: '↑ 3% vs last week', color: 'text-emerald-600' },
                                { label: 'Patient Satisfaction', value: '4.8 / 5', sub: '↔ Stable', color: 'text-blue-600' },
                            ].map(({ label, value, sub, color }) => (
                                <div key={label} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                                    <div>
                                        <p className="text-sm text-gray-700 font-medium">{label}</p>
                                        <p className="text-xs text-gray-400">{sub}</p>
                                    </div>
                                    <span className={`text-sm font-bold ${color}`}>{value}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            <span>4.8 average patient rating</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Weekly Chart */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-blue-500" />
                        Weekly Activity
                    </h2>
                    <span className="text-xs text-gray-400">Last 7 days</span>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={weeklyChartData} barCategoryGap="25%">
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="reviewed" fill="#3b82f6" name="Reviewed" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="referred" fill="#f59e0b" name="Referred" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="scheduled" fill="#10b981" name="Scheduled" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
