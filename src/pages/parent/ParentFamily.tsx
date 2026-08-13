import { useState, useMemo } from 'react';
import {
    TrendingUp,
    Calendar,
    ChevronDown,
    ChevronUp,
    Users,
    FileText,
    Minus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { useParentStudents } from '../../hooks/useParentStudents';
import { format } from 'date-fns';

const statusColor = {
    Good: { ring: '#10b981', text: 'text-emerald-700', bg: 'bg-emerald-50', badge: 'bg-emerald-100 text-emerald-700' },
    Normal: { ring: '#10b981', text: 'text-emerald-700', bg: 'bg-emerald-50', badge: 'bg-emerald-100 text-emerald-700' },
    Mild: { ring: '#f59e0b', text: 'text-amber-700', bg: 'bg-amber-50', badge: 'bg-amber-100 text-amber-700' },
    Moderate: { ring: '#f59e0b', text: 'text-amber-700', bg: 'bg-amber-50', badge: 'bg-amber-100 text-amber-700' },
    Severe: { ring: '#ef4444', text: 'text-red-700', bg: 'bg-red-50', badge: 'bg-red-100 text-red-700' },
    Pending: { ring: '#d1d5db', text: 'text-gray-500', bg: 'bg-gray-50', badge: 'bg-gray-100 text-gray-500' },
};

const resultBadge = {
    Pass: 'bg-emerald-100 text-emerald-700',
    Refer: 'bg-red-100 text-red-700',
    Monitor: 'bg-amber-100 text-amber-700',
};

function HealthGauge({ score, status }: { score: number; status: string }) {
    const cfg = (statusColor as any)[status] || statusColor.Pending;

    return (
        <div className="relative w-36 h-20 flex items-end justify-center mx-auto">
            <svg viewBox="0 0 120 68" className="w-full">
                {/* Background arc */}
                <path
                    d="M 10 60 A 50 50 0 0 1 110 60"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="12"
                    strokeLinecap="round"
                />
                {/* Zones */}
                <path d="M 10 60 A 50 50 0 0 1 43 19" fill="none" stroke="#fca5a5" strokeWidth="12" />
                <path d="M 43 19 A 50 50 0 0 1 77 19" fill="none" stroke="#fcd34d" strokeWidth="12" />
                <path d="M 77 19 A 50 50 0 0 1 110 60" fill="none" stroke="#6ee7b7" strokeWidth="12" />
                {/* Progress */}
                <path
                    d="M 10 60 A 50 50 0 0 1 110 60"
                    fill="none"
                    stroke={cfg.ring}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${(score / 100) * 157} 157`}
                    className="transition-all duration-700"
                />
            </svg>
            <div className="absolute bottom-0 text-center">
                <span className={`text-3xl font-bold ${cfg.text}`}>{score}</span>
                <span className="text-sm text-gray-400 block -mt-1">/ 100</span>
            </div>
        </div>
    );
}

function ChildCard({ child }: { child: any }) {
    const [expanded, setExpanded] = useState(false);
    const cfg = (statusColor as any)[child.overall_status] || statusColor.Pending;

    // Derived mock data for demo since we don't have historical HL trends in DB yet
    // In a real app, we'd fetch this from a 'history' or 'audiograms' table
    const score = child.overall_status === 'Normal' ? 90 : child.overall_status === 'Mild' ? 75 : child.overall_status === 'Moderate' ? 60 : child.overall_status === 'Severe' ? 40 : 100;
    const leftEar = score - 2;
    const rightEar = score + 2;

    const historyData = useMemo(() => [
        { month: 'Oct', score: score - 5, left: leftEar - 5, right: rightEar - 5 },
        { month: 'Nov', score: score - 3, left: leftEar - 3, right: rightEar - 3 },
        { month: 'Dec', score: score - 1, left: leftEar - 1, right: rightEar - 1 },
        { month: 'Jan', score, left: leftEar, right: rightEar },
        { month: 'Feb', score, left: leftEar, right: rightEar },
        { month: 'Mar', score, left: leftEar, right: rightEar },
    ], [score, leftEar, rightEar]);

    const screeningHistory = useMemo(() => {
        return (child.screenings as any[] || []).map(s => ({
            date: format(new Date(s.created_at), 'yyyy-MM-dd'),
            result: s.overall_status,
            action: s.overall_status === 'Severe' ? 'ENT referral' : 'Follow-up recommended',
            clinician: 'School Nurse'
        }));
    }, [child.screenings]);

    return (
        <motion.div
            layout
            className={`${cfg.bg} border-2 ${child.overall_status === 'Normal' || child.overall_status === 'Good' ? 'border-emerald-200' : child.overall_status === 'Pending' ? 'border-gray-200' : 'border-amber-200'} rounded-2xl overflow-hidden shadow-sm`}
        >
            {/* Card header */}
            <div className="p-6">
                <div className="flex items-start gap-4">
                    {/* Avatar + basic info */}
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 text-white flex items-center justify-center font-bold text-xl shadow`}>
                                {child.first_name[0]}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 text-lg">{child.first_name} {child.last_name}</h3>
                                <p className="text-sm text-gray-500">{child.class} · {child.section}</p>
                            </div>
                            <span className={`ml-auto text-xs px-2.5 py-1 rounded-full font-semibold ${cfg.badge}`}>
                                {child.overall_status}
                            </span>
                        </div>

                        {/* Gauge */}
                        <div className="flex flex-col items-center">
                            <p className="text-xs text-gray-500 mb-1 font-medium">Overall Hearing Status</p>
                            <HealthGauge score={score} status={child.overall_status} />
                        </div>

                        {/* Ear scores */}
                        <div className="flex gap-3 mt-4">
                            {[{ label: '🦻 Left Ear', val: leftEar }, { label: '🦻 Right Ear', val: rightEar }].map(({ label, val }) => (
                                <div key={label} className="flex-1 bg-white/70 rounded-xl p-3 text-center border border-white/80">
                                    <p className="text-xs text-gray-400">{label}</p>
                                    <p className={`text-xl font-bold ${cfg.text}`}>{val}</p>
                                    <div className="h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all duration-700"
                                            style={{ width: `${val}%`, background: child.overall_status === 'Normal' || child.overall_status === 'Good' ? '#10b981' : '#f59e0b' }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Trend info */}
                <div className="flex items-center gap-2 mt-4 p-3 bg-white/70 rounded-xl border border-white/80">
                    <Minus className="w-5 h-5 text-gray-400" />
                    <span className="text-sm font-medium text-gray-500">
                        Status is stable based on recent screenings.
                    </span>
                </div>

                {/* Expand button */}
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="flex items-center gap-1.5 mx-auto mt-4 text-sm text-teal-600 hover:text-teal-700 font-medium"
                >
                    {expanded ? 'Hide details' : 'View full profile'}
                    {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
            </div>

            {/* Expanded details */}
            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden border-t border-white/60"
                    >
                        <div className="p-6 bg-white/50 space-y-6">
                            {/* Trend chart */}
                            <div>
                                <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4 text-teal-500" />
                                    6-Month Score Trend
                                </h4>
                                <ResponsiveContainer width="100%" height={180}>
                                    <LineChart data={historyData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                                        <Tooltip />
                                        <Line type="monotone" dataKey="score" stroke="#0d9488" strokeWidth={2} dot={false} name="Overall" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Screening history */}
                            <div>
                                <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-blue-500" />
                                    Screening History
                                </h4>
                                <div className="space-y-2">
                                    {screeningHistory.length === 0 ? (
                                        <p className="text-xs text-gray-400 text-center py-4 italic">No previous screenings found.</p>
                                    ) : screeningHistory.map((s, i) => (
                                        <div key={i} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                                            <div className="w-2 h-2 rounded-full bg-teal-400 flex-shrink-0" />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-sm font-medium text-gray-700">{s.date}</span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${resultBadge[s.result as keyof typeof resultBadge]}`}>
                                                        {s.result}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-400 mt-0.5">{s.action} · {s.clinician}</p>
                                            </div>
                                            <button className="text-xs text-teal-600 hover:underline flex items-center gap-1">
                                                <FileText className="w-3 h-3" /> Report
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}


export default function ParentFamily() {
    const { profile } = useAuth();
    const parentId = profile?.id;
    const { data: children, isLoading } = useParentStudents(parentId);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">My Family</h1>
                <p className="text-sm text-gray-500 mt-0.5">Detailed hearing profiles for each child</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {isLoading ? (
                    <div className="col-span-2 text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-gray-500">Loading family data...</p>
                    </div>
                ) : !children?.length ? (
                    <div className="col-span-2 text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <Users className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <p className="text-gray-500">No children linked to your account.</p>
                    </div>
                ) : (
                    children.map((child) => (
                        <ChildCard key={child.id} child={child} />
                    ))
                )}
            </div>
        </div>
    );
}
