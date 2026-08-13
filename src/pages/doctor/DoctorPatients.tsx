import { useState, useMemo } from 'react';
import {
    Search,
    Filter,
    ChevronDown,
    Eye,
    Activity,
    MessageSquare,
    Calendar,
    FileText,
    AlertTriangle,
    Clock,
    Users,
    MapPin,
    Phone,
    Mail,
    X,
    TrendingDown,
    TrendingUp,
    FileSearch,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { useDoctorProfile } from '../../hooks/doctor/useDoctorProfile';
import { useDoctorReferrals } from '../../hooks/doctor/useDoctorReferrals';

const statusConfig = {
    critical: { bg: 'bg-red-50', border: 'border-red-300', badge: 'bg-red-100 text-red-700', label: 'Critical' },
    urgent: { bg: 'bg-amber-50', border: 'border-amber-300', badge: 'bg-amber-100 text-amber-700', label: 'Urgent' },
    warning: { bg: 'bg-orange-50', border: 'border-orange-200', badge: 'bg-orange-100 text-orange-700', label: 'Monitor' },
    good: { bg: 'bg-emerald-50', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700', label: 'Good' },
};

const classifications = [
    { range: '0–25 dB', label: 'Normal Hearing', status: 'good', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    { range: '26–40 dB', label: 'Mild HL', status: 'warning', color: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
    { range: '41–55 dB', label: 'Moderate HL', status: 'warning', color: 'bg-amber-100 text-amber-800 border-amber-300' },
    { range: '56–70 dB', label: 'Moderate-Severe HL', status: 'urgent', color: 'bg-orange-100 text-orange-800 border-orange-300' },
    { range: '71–90 dB', label: 'Severe HL', status: 'critical', color: 'bg-rose-100 text-rose-800 border-rose-300' },
    { range: '>90 dB', label: 'Profound HL', status: 'critical', color: 'bg-red-100 text-red-800 border-red-300' },
];

function calcPTA(earResults: any) {
    if (!earResults || !earResults.frequencies) return null;
    const freqs = ['500', '1k', '2k', '4k'];
    const vals = Object.entries(earResults.frequencies)
        .filter(([f]) => freqs.includes(f))
        .map(([_, v]) => v as number)
        .filter(v => v !== null && typeof v === 'number');
    
    if (vals.length === 0) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

function classifyHL(dB: number | null) {
    if (dB === null) return { label: null, status: 'good', color: statusConfig.good.badge };
    if (dB <= 25) return { label: classifications[0].label, status: classifications[0].status, color: statusConfig.good.badge };
    if (dB <= 40) return { label: classifications[1].label, status: classifications[1].status, color: statusConfig.warning.badge };
    if (dB <= 55) return { label: classifications[2].label, status: classifications[2].status, color: statusConfig.warning.badge };
    if (dB <= 70) return { label: classifications[3].label, status: classifications[3].status, color: statusConfig.urgent.badge };
    if (dB <= 90) return { label: classifications[4].label, status: classifications[4].status, color: statusConfig.critical.badge };
    return { label: classifications[5].label, status: classifications[5].status, color: statusConfig.critical.badge };
}

const resultBadge: Record<string, string> = {
    Pass: 'bg-emerald-100 text-emerald-700',
    Refer: 'bg-red-100 text-red-700',
    Monitor: 'bg-amber-100 text-amber-700',
};

export default function DoctorPatients() {
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
    const [profileTab, setProfileTab] = useState<'overview' | 'screenings' | 'history'>('overview');
    const navigate = useNavigate();

    const { data: doctor } = useDoctorProfile();
    const { data: referrals } = useDoctorReferrals((doctor as any)?.id as string);

    const patients = useMemo(() => {
        if (!referrals) return [];
        return (referrals as any[]).map(r => {
            // Priority 1: Use the specific screening linked to the referral
            // Priority 2: Use the latest screening for the student if referral is not linked
            const studentScreenings = r.students?.screenings || [];
            const latestStudentScreening = studentScreenings.length > 0 
                ? [...studentScreenings].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
                : null;
            
            const activeScreening = r.screenings || latestStudentScreening;

            const leftPTA = calcPTA(activeScreening?.left_ear_results);
            const rightPTA = calcPTA(activeScreening?.right_ear_results);
            const worsePTA = (leftPTA === null && rightPTA === null) ? null : Math.max(leftPTA || 0, rightPTA || 0);
            const classification = classifyHL(worsePTA);

            // Refined status logic: 
            // 1. If screening_status is 'refer', it's at least 'urgent'
            // 2. EXCEPT if PTA is normal (good status) OR missing (null), then use health_score fallback
            // 3. High health_score (>= 80) with good/missing PTA -> 'warning' (Monitor)
            // 4. Low health_score (< 80) or confirmed HL -> 'urgent' or 'critical'
            let status = classification.status;
            if (activeScreening?.screening_status === 'refer') {
                if (classification.status === 'good') {
                    const score = activeScreening?.health_score ?? 0;
                    status = (score >= 80) ? 'warning' : 'urgent';
                }
            }

            const priorityMap = { critical: 1, urgent: 2, warning: 3, good: 4 };

            const leftEarLabel = leftPTA !== null ? `${leftPTA} dB` : 'N/A';
            const rightEarLabel = rightPTA !== null ? `${rightPTA} dB` : 'N/A';

            return {
                id: r.student_id,
                name: r.students ? `${r.students.first_name} ${r.students.last_name}` : 'Unknown Patient',
                age: r.students?.age,
                class: r.students?.class,
                school: r.students?.schools?.name || 'Unknown School',
                status: status,
                statusLabel: classification.label,
                priority: priorityMap[status as keyof typeof priorityMap] || 4,
                lastScreening: activeScreening?.created_at ? new Date(activeScreening.created_at).toLocaleDateString() : (r.screening_id ? 'N/A' : 'No Screening'),
                nextReview: 'TBD',
                leftEar: leftEarLabel,
                rightEar: rightEarLabel,
                overallScore: activeScreening?.health_score ?? (r.screening_id ? 'N/A' : 'N/A'),
                diagnosis: activeScreening?.notes || (activeScreening ? 'No notes provided' : 'Referral without screening history'),
                phone: 'N/A',
                email: 'N/A',
                address: 'N/A',
                history: activeScreening ? [
                    { month: 'Last', score: activeScreening?.health_score || 0 },
                ] : [],
                screenings: activeScreening ? [
                    { 
                        date: new Date(activeScreening.created_at).toLocaleDateString(), 
                        result: activeScreening.screening_status === 'refer' ? 'Refer' : activeScreening.screening_status === 'monitor' ? 'Monitor' : 'Pass', 
                        score: activeScreening.health_score || 0, 
                        clinician: 'Health Worker', 
                        type: 'Audiometry' 
                    },
                ] : [],
                medHistory: 'No medical history recorded in database.',
                avatar: r.students?.first_name?.[0] || '?',
                avatarColor: 'from-blue-400 to-indigo-500',
            };
        });
    }, [referrals]);

    const [selectedPatient, setSelectedPatient] = useState<typeof patients[0] | null>(null);

    const filtered = patients
        .filter(p => {
            const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                p.school.toLowerCase().includes(search.toLowerCase()) ||
                p.diagnosis.toLowerCase().includes(search.toLowerCase());
            const matchStatus = filterStatus === 'All' || p.status === filterStatus.toLowerCase();
            return matchSearch && matchStatus;
        })
        .sort((a, b) => a.priority - b.priority);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Patient Management</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{patients.length} patients assigned · {patients.filter(p => p.status === 'critical' || p.status === 'urgent').length} require action</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setViewMode('table')}
                        className={`p-2 rounded-lg border text-sm font-medium transition ${viewMode === 'table' ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                    >
                        <Users className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => setViewMode('card')}
                        className={`p-2 rounded-lg border text-sm font-medium transition ${viewMode === 'card' ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                    >
                        <Filter className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-4">
                {(['critical', 'urgent', 'warning', 'good'] as const).map((s) => {
                    const count = patients.filter(p => p.status === s).length;
                    const cfg = statusConfig[s];
                    return (
                        <button
                            key={s}
                            onClick={() => setFilterStatus(filterStatus === s ? 'All' : s)}
                            className={`${cfg.bg} border ${cfg.border} rounded-xl p-3 text-center transition hover:shadow-sm ${filterStatus === s ? 'ring-2 ring-blue-400' : ''}`}
                        >
                            <p className={`text-2xl font-bold ${cfg.badge.split(' ')[1]}`}>{count}</p>
                            <p className="text-xs font-medium text-gray-600">{cfg.label}</p>
                        </button>
                    );
                })}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search patients, schools, diagnoses..."
                        className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                    />
                </div>
                <div className="relative">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="pl-9 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 appearance-none"
                    >
                        <option>All</option>
                        <option value="critical">Critical</option>
                        <option value="urgent">Urgent</option>
                        <option value="warning">Monitor</option>
                        <option value="good">Good</option>
                    </select>
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* Table / Card View */}
            {viewMode === 'table' ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Patient</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Score</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Last Screening</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Diagnosis</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.map((p, idx) => {
                                    const cfg = statusConfig[p.status as keyof typeof statusConfig];
                                    return (
                                        <motion.tr
                                            key={p.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: idx * 0.04 }}
                                            className="hover:bg-gray-50 transition cursor-pointer"
                                            onClick={() => setSelectedPatient(p)}
                                        >
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${p.avatarColor} text-white font-bold flex items-center justify-center text-sm flex-shrink-0`}>
                                                        {p.avatar}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{p.name}</p>
                                                        <p className="text-xs text-gray-400">{p.class} · {p.school}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3">
                                                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${cfg.badge}`}>
                                                    {p.statusLabel || cfg.label}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3">
                                                <div>
                                                    <p className="font-bold text-gray-800">{p.overallScore}{typeof p.overallScore === 'number' ? '/100' : ''}</p>
                                                    <p className="text-xs text-gray-400">L:{p.leftEar} R:{p.rightEar}</p>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3 text-gray-600">{p.lastScreening}</td>
                                            <td className="px-5 py-3 max-w-xs">
                                                <p className="text-gray-700 text-xs truncate">{p.diagnosis}</p>
                                            </td>
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-1">
                                                    <button onClick={(e) => { e.stopPropagation(); setSelectedPatient(p); }} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition" title="View Profile"><Eye className="w-4 h-4" /></button>
                                                    <button onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-lg hover:bg-purple-50 text-purple-600 transition" title="Audiogram"><Activity className="w-4 h-4" /></button>
                                                    <button onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-lg hover:bg-teal-50 text-teal-600 transition" title="Message"><MessageSquare className="w-4 h-4" /></button>
                                                    <button onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-lg hover:bg-green-50 text-green-600 transition" title="Schedule"><Calendar className="w-4 h-4" /></button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-4">
                    {filtered.map((p, idx) => {
                        const cfg = statusConfig[p.status as keyof typeof statusConfig];
                        return (
                            <motion.div
                                key={p.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.08 }}
                                className={`${cfg.bg} border ${cfg.border} rounded-2xl p-5 cursor-pointer hover:shadow-md transition-shadow`}
                                onClick={() => setSelectedPatient(p)}
                            >
                                <div className="flex items-start gap-3">
                                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${p.avatarColor} text-white font-bold text-lg flex items-center justify-center flex-shrink-0 shadow`}>{p.avatar}</div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="font-bold text-gray-900">{p.name}</h3>
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${cfg.badge}`}>
                                                {p.statusLabel || cfg.label}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500">{p.class} · {p.school}</p>
                                        <div className="flex gap-4 mt-2 text-sm">
                                            <div><p className="text-xs text-gray-400">Overall</p><p className="font-bold text-gray-800">{p.overallScore}{typeof p.overallScore === 'number' ? '/100' : ''}</p></div>
                                             <div><p className="text-xs text-gray-400">Left</p><p className="font-bold text-gray-700">{p.leftEar}</p></div>
                                            <div><p className="text-xs text-gray-400">Right</p><p className="font-bold text-gray-700">{p.rightEar}</p></div>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1 truncate">{p.diagnosis}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/60 flex-wrap">
                                    <div className="flex items-center gap-1 text-xs text-gray-400"><Clock className="w-3 h-3" />{p.lastScreening}</div>
                                    <div className="ml-auto flex gap-1">
                                        <button onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-blue-600 transition"><Eye className="w-3.5 h-3.5" /></button>
                                        <button onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-purple-600 transition"><Activity className="w-3.5 h-3.5" /></button>
                                        <button onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-teal-600 transition"><MessageSquare className="w-3.5 h-3.5" /></button>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Patient Profile Drawer */}
            <AnimatePresence>
                {selectedPatient && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 flex items-center justify-end"
                        onClick={() => setSelectedPatient(null)}
                    >
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25 }}
                            className="bg-gray-50 w-full max-w-2xl h-full overflow-y-auto shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Drawer header */}
                            <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-start gap-4 sticky top-0 z-10">
                                <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${selectedPatient.avatarColor} text-white font-bold text-2xl flex items-center justify-center flex-shrink-0 shadow`}>
                                    {selectedPatient.avatar}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h2 className="font-bold text-gray-900 text-lg">{selectedPatient.name}</h2>
                                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${statusConfig[selectedPatient.status as keyof typeof statusConfig].badge}`}>
                                            {statusConfig[selectedPatient.status as keyof typeof statusConfig].label}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500">Age {selectedPatient.age} · {selectedPatient.class} · {selectedPatient.school}</p>
                                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                                        <a href={`tel:${selectedPatient.phone}`} className="text-xs text-blue-600 flex items-center gap-1"><Phone className="w-3 h-3" />{selectedPatient.phone}</a>
                                        <a href={`mailto:${selectedPatient.email}`} className="text-xs text-blue-600 flex items-center gap-1"><Mail className="w-3 h-3" />{selectedPatient.email}</a>
                                        <span className="text-xs text-gray-400 flex items-center gap-1"><MapPin className="w-3 h-3" />{selectedPatient.address}</span>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedPatient(null)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 flex-shrink-0">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Quick actions */}
                            <div className="bg-white border-b border-gray-100 px-6 py-3 flex gap-2 flex-wrap">
                                {[
                                    { label: 'View Audiogram', icon: Activity, color: 'bg-blue-600', onClick: () => navigate(`/doctor/audiogram/${selectedPatient.id}`) },
                                    { label: 'Write SOAP Note', icon: FileText, color: 'bg-emerald-600' },
                                    { label: 'Schedule', icon: Calendar, color: 'bg-purple-600' },
                                    { label: 'Message Parent', icon: MessageSquare, color: 'bg-amber-600' },
                                ].map(({ label, icon: Icon, color, onClick }) => (
                                    <button 
                                        key={label} 
                                        onClick={onClick}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 ${color} text-white text-xs font-semibold rounded-lg hover:opacity-90 transition`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        {label}
                                    </button>
                                ))}
                            </div>

                            {/* Tabs */}
                            <div className="flex border-b border-gray-200 bg-white px-6">
                                {(['overview', 'screenings', 'history'] as const).map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setProfileTab(tab)}
                                        className={`py-3 px-4 text-sm font-medium border-b-2 transition capitalize ${profileTab === tab ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>

                            <div className="p-6 space-y-6">
                                {profileTab === 'overview' && (
                                    <>
                                        {/* Scores */}
                                        <div className="grid grid-cols-3 gap-4">
                                            {[
                                                { label: 'Overall Score', value: typeof selectedPatient.overallScore === 'number' ? `${selectedPatient.overallScore}/100` : selectedPatient.overallScore, color: 'text-blue-600', bg: 'bg-blue-50' },
                                                { label: 'Left Ear', value: selectedPatient.leftEar, color: 'text-purple-600', bg: 'bg-purple-50' },
                                                { label: 'Right Ear', value: selectedPatient.rightEar, color: 'text-teal-600', bg: 'bg-teal-50' },
                                            ].map(({ label, value, color, bg }) => (
                                                <div key={label} className={`${bg} rounded-xl p-4 text-center`}>
                                                    <p className={`text-2xl font-bold ${color}`}>{value}</p>
                                                    <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Trend chart */}
                                        <div className="bg-white rounded-2xl border border-gray-100 p-4 min-h-[150px] flex flex-col items-center justify-center">
                                            <h3 className="w-full font-semibold text-gray-700 mb-3 flex items-center gap-2 text-sm">
                                                {(typeof selectedPatient.overallScore !== 'number' || selectedPatient.overallScore >= 75) ? <TrendingUp className="w-4 h-4 text-emerald-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
                                                6-Month Score Trend
                                            </h3>
                                            {selectedPatient.history.length > 0 ? (
                                                <ResponsiveContainer width="100%" height={150}>
                                                    <LineChart data={selectedPatient.history}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                                        <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} />
                                                        <Tooltip />
                                                        <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Score" />
                                                    </LineChart>
                                                </ResponsiveContainer>
                                            ) : (
                                                <div className="flex flex-col items-center py-6 text-gray-400">
                                                    <TrendingUp className="w-8 h-8 opacity-20 mb-2" />
                                                    <p className="text-xs italic">Insufficient data for trend analysis</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Medical history */}
                                        <div className="bg-white rounded-2xl border border-gray-100 p-4">
                                            <h3 className="font-semibold text-gray-700 mb-2 text-sm flex items-center gap-2">
                                                <FileText className="w-4 h-4 text-blue-500" />
                                                Medical History
                                            </h3>
                                            <p className="text-sm text-gray-600">{selectedPatient.medHistory}</p>
                                        </div>

                                        {/* Diagnosis */}
                                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                                            <p className="text-sm font-semibold text-amber-800 flex items-center gap-2">
                                                <AlertTriangle className="w-4 h-4" /> Current Assessment
                                            </p>
                                            <p className="text-sm text-amber-700 mt-1">{selectedPatient.diagnosis}</p>
                                            <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> Next review: {selectedPatient.nextReview}
                                            </p>
                                        </div>
                                    </>
                                )}

                                {profileTab === 'screenings' && (
                                    <div className="space-y-3">
                                        {selectedPatient.screenings.length > 0 ? selectedPatient.screenings.map((s, i) => (
                                            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-semibold text-gray-800 text-sm">{s.date}</p>
                                                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${resultBadge[s.result]}`}>{s.result}</span>
                                                        </div>
                                                        <p className="text-xs text-gray-400 mt-0.5">{s.type} · {s.clinician}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-bold text-gray-800">{s.score}/100</p>
                                                        <button onClick={() => navigate(`/doctor/audiogram/${selectedPatient.id}`)} className="text-xs text-blue-600 hover:underline">View Report</button>
                                                    </div>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center">
                                                <FileSearch className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                                                <p className="text-gray-500 font-medium">No screening reports found</p>
                                                <p className="text-xs text-gray-400 mt-1">This patient does not have any recorded screening sessions yet.</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {profileTab === 'history' && (
                                    <div className="bg-white rounded-2xl border border-gray-100 p-4">
                                        <h3 className="font-semibold text-gray-700 mb-4 text-sm">Score History — 6 Months</h3>
                                        {selectedPatient.history.length > 0 ? (
                                            <>
                                                <ResponsiveContainer width="100%" height={200}>
                                                    <LineChart data={selectedPatient.history}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                                        <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} />
                                                        <Tooltip />
                                                        <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 5 }} name="Hearing Score" />
                                                    </LineChart>
                                                </ResponsiveContainer>

                                                <div className="mt-4 space-y-2">
                                                    {selectedPatient.history.slice().reverse().map((h, i) => (
                                                        <div key={i} className="flex items-center gap-3 text-sm">
                                                            <span className="w-8 text-gray-400 text-xs">{h.month}</span>
                                                            <div className="flex-1 bg-gray-100 rounded-full h-2">
                                                                <div
                                                                    className="h-2 rounded-full bg-blue-500 transition-all duration-500"
                                                                    style={{ width: `${h.score}%` }}
                                                                />
                                                            </div>
                                                            <span className="w-10 text-right font-semibold text-gray-700">{h.score}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </>
                                        ) : (
                                            <div className="text-center py-12">
                                                <Activity className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                                                <p className="text-gray-500 font-medium">No history recorded</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
