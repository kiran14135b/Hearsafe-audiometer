import { useState, useMemo } from 'react';
import {
    FileText,
    MessageSquare,
    Phone,
    AlertTriangle,
    Clock,
    Minus,
    ChevronRight,
    Activity,
    User,
    ClipboardList,
    Stethoscope,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useParentStudents } from '../../hooks/useParentStudents';
import { useScreenings } from '../../hooks/useScreenings';
import { useParentAppointments } from '../../hooks/useParentAppointments';
import { LinkStudentModal } from '../../components/LinkStudentModal';
import { format } from 'date-fns';

const quickActions = [
    { icon: Stethoscope, label: 'Doctor Recommendations', color: 'from-teal-500 to-emerald-500', to: '/parent/recommendations' },
    { icon: FileText, label: 'Reports', color: 'from-blue-500 to-indigo-500', to: '/parent/screenings' },
    { icon: MessageSquare, label: 'Message', color: 'from-purple-500 to-pink-500', to: '/parent/messages' },
    { icon: Phone, label: 'Contact', color: 'from-orange-500 to-red-500', to: '/parent/clinics' },
];

const statusConfig = {
    Good: { color: 'from-emerald-400 to-teal-500', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'Excellent', textColor: 'text-emerald-700' },
    Normal: { color: 'from-emerald-400 to-teal-500', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'Normal', textColor: 'text-emerald-700' },
    Mild: { color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', border: 'border-amber-200', text: 'Mild', textColor: 'text-amber-700' },
    Moderate: { color: 'from-orange-400 to-rose-500', bg: 'bg-orange-50', border: 'border-orange-200', text: 'Moderate', textColor: 'text-orange-700' },
    Severe: { color: 'from-red-400 to-rose-500', bg: 'bg-red-50', border: 'border-red-200', text: 'Critical', textColor: 'text-red-700' },
    Profound: { color: 'from-purple-500 to-pink-600', bg: 'bg-purple-50', border: 'border-purple-200', text: 'Profound', textColor: 'text-purple-800' },
    Pending: { color: 'from-gray-300 to-gray-400', bg: 'bg-gray-50', border: 'border-gray-200', text: 'Awaiting Test', textColor: 'text-gray-500' },
};

const alertConfig = {
    urgent: { bg: 'bg-red-50', border: 'border-red-200', iconColor: 'text-red-500' },
    info: { bg: 'bg-blue-50', border: 'border-blue-200', iconColor: 'text-blue-500' },
    success: { bg: 'bg-emerald-50', border: 'border-emerald-200', iconColor: 'text-emerald-500' },
};

function ScoreRing({ score, status }: { score: number; status: string }) {
    const cfg = (statusConfig as any)[status] || statusConfig.Pending;
    const radius = 36;
    const circ = 2 * Math.PI * radius;
    const filled = (score / 100) * circ;
    return (
        <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke={status === 'Normal' || status === 'Good' ? '#10b981' : status === 'Pending' ? '#d1d5db' : '#f59e0b'}
                    strokeWidth="8"
                    strokeDasharray={`${filled} ${circ}`}
                    strokeLinecap="round"
                    className="transition-all duration-700"
                />
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className={`text-2xl font-bold ${cfg.textColor}`}>{score}</span>
                <span className="text-xs text-gray-400">/ 100</span>
            </div>
        </div>
    );
}

export default function ParentDashboard() {
    const navigate = useNavigate();
    const { profile } = useAuth();
    const parentId = profile?.id;

    const { data: children, isLoading: childrenLoading } = useParentStudents(parentId);
    const { data: screenings } = useScreenings({ parentId });
    const { data: appointments } = useParentAppointments(parentId);

    const [_selectedChild, setSelectedChild] = useState<any>(null);
    const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

    const familyScore = useMemo(() => {
        if (!children || children.length === 0) return 0;
        // Mock score generation for demo based on status if HL values missing
        const scores = children.map(c => {
            if (c.overall_status === 'Normal' || c.overall_status === 'Good') return 90;
            if (c.overall_status === 'Mild') return 75;
            if (c.overall_status === 'Moderate') return 60;
            if (c.overall_status === 'Severe') return 40;
            if (c.overall_status === 'Profound') return 20;
            return 100; // default for unknown/perfect
        });
        return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    }, [children]);

    const timelineConfig = {
        medical: 'bg-blue-500',
        referral: 'bg-orange-500',
        reminder: 'bg-teal-500',
        message: 'bg-purple-500',
    };

    const timeline = useMemo(() => {
        const events: any[] = [];
        
        if (screenings) {
            events.push(...screenings.slice(0, 3).map(s => ({
                time: format(new Date(s.created_at), 'p'),
                event: `${s.students.first_name}'s screening results recorded: ${s.overall_status}`,
                type: s.overall_status === 'Severe' || s.overall_status === 'Profound' ? 'referral' : 'medical',
                date: new Date(s.created_at)
            })));
        }

        if (appointments) {
            (appointments as any[]).slice(0, 2).forEach(a => {
                events.push({
                    time: format(new Date(a.appointment_date), 'p'),
                    event: `Appointment with ${a.ent_doctors?.name || 'Doctor'} - ${a.status}`,
                    type: 'medical',
                    date: new Date(a.appointment_date)
                });
            });
        }

        return events.sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 4);
    }, [screenings, appointments]);

    const alerts = useMemo(() => {
        if (!screenings) return [];
        return screenings
            .filter(s => s.overall_status === 'Severe' || s.overall_status === 'Moderate' || s.overall_status === 'Profound')
            .map(s => ({
                id: s.id,
                type: 'urgent',
                message: `${s.students.first_name}'s screening result is ${s.overall_status} — referral recommended`,
                time: format(new Date(s.created_at), 'p, MMM d'),
                icon: AlertTriangle,
            }));
    }, [screenings]);
    return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Family Dashboard</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {format(new Date(), 'EEEE, MMMM d, yyyy')} · {children?.length || 0} children enrolled
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsLinkModalOpen(true)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-teal-50 text-teal-700 text-sm font-semibold rounded-lg border border-teal-100 hover:bg-teal-100 transition-colors"
                    >
                        Link Child
                    </button>
                    <div className="text-right hidden sm:block">
                        <p className="text-xs text-gray-500">Overall Family Score</p>
                        <div className="flex items-center gap-1.5">
                            <Activity className="w-4 h-4 text-teal-500" />
                            <span className="text-xl font-bold text-teal-700">{familyScore}</span>
                            <span className="text-sm text-gray-400">/ 100</span>
                        </div>
                    </div>
                </div>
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

            {/* Children status cards */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-semibold text-gray-800">My Children</h2>
                    <button
                        onClick={() => navigate('/parent/family')}
                        className="flex items-center gap-1 text-sm text-teal-600 hover:text-teal-700 font-medium"
                    >
                        View all <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    {childrenLoading ? (
                        <div className="p-10 text-center col-span-2">
                            <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" />
                            <p className="text-sm text-gray-400 mt-3">Loading children...</p>
                        </div>
                    ) : !children?.length ? (
                        <div className="p-10 text-center col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
                            <User className="w-10 h-10 text-gray-200 mx-auto" />
                            <p className="text-sm text-gray-400 mt-3">No children enrolled yet.</p>
                            <button
                                onClick={() => setIsLinkModalOpen(true)}
                                className="mt-4 px-4 py-2 bg-teal-600 text-white text-sm font-semibold rounded-xl hover:bg-teal-700 shadow-md shadow-teal-100 transition"
                            >
                                Link Your Child
                            </button>
                        </div>
                    ) : (
                        children.map((child, idx) => {
                            const cfg = (statusConfig as any)[child.overall_status] || statusConfig.Pending;
                            // Mock score generation
                            const score = child.overall_status === 'Normal' ? 90 : child.overall_status === 'Mild' ? 75 : child.overall_status === 'Moderate' ? 60 : child.overall_status === 'Severe' ? 40 : child.overall_status === 'Profound' ? 20 : 100;
                            return (
                                <motion.div
                                    key={child.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className={`${cfg.bg} border ${cfg.border} rounded-2xl p-5 cursor-pointer hover:shadow-md transition-shadow`}
                                    onClick={() => { setSelectedChild(child); navigate('/parent/family'); }}
                                >
                                    <div className="flex items-start gap-4">
                                        {/* Avatar */}
                                        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${cfg.color} flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow`}>
                                            {child.first_name[0]}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-semibold text-gray-900">{child.first_name} {child.last_name}</h3>
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.textColor} bg-white/70`}>
                                                    {cfg.text}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500">{child.class} · {child.section}</p>

                                            <div className="flex items-center gap-4 mt-3">
                                                {/* Ears - mock for now as we don't have per-ear score column, but we have audiogram results */}
                                                <div className="flex gap-3">
                                                    <div className="text-center">
                                                        <p className="text-xs text-gray-400">Status</p>
                                                        <p className="text-sm font-bold text-gray-700">{child.overall_status}</p>
                                                    </div>
                                                </div>

                                                {/* Trend */}
                                                <div className="flex items-center gap-1">
                                                    <Minus className="w-4 h-4 text-gray-400" />
                                                    <span className="text-xs font-medium text-gray-500">
                                                        Stable
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    Last: {child.lastScreening ? format(new Date(child.lastScreening), 'MMM d, yyyy') : 'Never'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Score ring */}
                                        <div className="flex-shrink-0">
                                            <ScoreRing score={score} status={child.overall_status} />
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Bottom grid: Alerts + Timeline */}
            <div className="grid lg:grid-cols-2 gap-4">
                {/* Alerts */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                            Important Alerts
                        </h2>
                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                            {alerts.filter(a => a.type === 'urgent').length} urgent
                        </span>
                    </div>
                    <div className="space-y-3">
                        {alerts.map((alert) => {
                            const acfg = alertConfig[alert.type as keyof typeof alertConfig];
                            const Icon = alert.icon;
                            return (
                                <div
                                    key={alert.id}
                                    className={`flex items-start gap-3 p-3 rounded-xl ${acfg.bg} border ${acfg.border} cursor-pointer hover:shadow-sm transition-shadow`}
                                    onClick={() => navigate('/parent/recommendations')}
                                >
                                    <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${acfg.iconColor}`} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-gray-700">{alert.message}</p>
                                        <p className="text-xs text-gray-400 mt-0.5">{alert.time}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Today's timeline */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-teal-500" />
                            Today's Timeline
                        </h2>
                        <span className="text-xs text-gray-400">March 4, 2026</span>
                    </div>
                    <div className="relative space-y-4">
                        {timeline.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                                <div className="flex flex-col items-center">
                                    <div className={`w-3 h-3 rounded-full ${timelineConfig[item.type as keyof typeof timelineConfig]} shadow-sm flex-shrink-0 mt-1`} />
                                    {idx < timeline.length - 1 && <div className="w-0.5 h-8 bg-gray-200 mt-1" />}
                                </div>
                                <div className="pb-2">
                                    <p className="text-xs text-gray-400 font-medium">{item.time}</p>
                                    <p className="text-sm text-gray-700">{item.event}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Family overview stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Screenings', value: screenings?.length?.toString() || '0', icon: ClipboardList, color: 'text-teal-600 bg-teal-50' },
                    { label: 'Urgent Actions', value: alerts.length.toString(), icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
                    { label: 'Children Enrolled', value: children?.length?.toString() || '0', icon: User, color: 'text-purple-600 bg-purple-50' },
                    { label: 'Last Test Date', value: screenings?.[0] ? format(new Date(screenings[0].created_at), 'MMM d') : 'None', icon: Activity, color: 'text-blue-600 bg-blue-50' },
                ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                        <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center mb-3`}>
                            <Icon className="w-5 h-5" />
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{value}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                    </div>
                ))}
            </div>

            {parentId && (
                <LinkStudentModal
                    isOpen={isLinkModalOpen}
                    onClose={() => setIsLinkModalOpen(false)}
                    parentId={parentId}
                />
            )}
        </div>
    );
}

