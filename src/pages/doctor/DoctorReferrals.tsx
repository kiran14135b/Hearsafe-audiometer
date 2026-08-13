import { useState, useMemo } from 'react';
import {
    Clock,
    CheckCircle,
    XCircle,
    MessageSquare,
    Paperclip,
    ChevronDown,
    Filter,
    User,
    Calendar,
    FileText,
    Send,
    MoreVertical,
    Download,
    Info,
    CheckSquare,
    Square,
    BarChart2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDoctorProfile } from '../../hooks/doctor/useDoctorProfile';
import { useDoctorReferrals, useUpdateReferral } from '../../hooks/doctor/useDoctorReferrals';
import { useSendMessage } from '../../hooks/useMessages';

const priorityCfg = {
    critical: { bg: 'bg-red-50', border: 'border-red-300', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
    urgent: { bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    high: { bg: 'bg-orange-50', border: 'border-orange-200', badge: 'bg-orange-100 text-orange-700', dot: 'bg-orange-400' },
    routine: { bg: 'bg-blue-50', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-700', dot: 'bg-blue-400' },
};

const statusCfg = {
    pending: { icon: Clock, label: 'Pending', color: 'text-amber-600' },
    accepted: { icon: CheckCircle, label: 'Accepted', color: 'text-emerald-600' },
    completed: { icon: CheckCircle, label: 'Completed', color: 'text-gray-500' },
    rejected: { icon: XCircle, label: 'Rejected', color: 'text-red-600' },
};

export default function DoctorReferrals() {
    const [filterPriority, setFilterPriority] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [batchSelected, setBatchSelected] = useState<string[]>([]);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const { data: doctor } = useDoctorProfile();
    const { data: dReferrals } = useDoctorReferrals((doctor as any)?.id);
    const updateReferral = useUpdateReferral();
    const sendMessage = useSendMessage();

    // Diagnostics
    if (dReferrals) {
        console.log('DoctorReferrals: Raw Data', dReferrals);
    }

    const referrals = useMemo(() => {
        if (!dReferrals) return [];
        return (dReferrals as any[]).map(r => ({
            id: r.id,
            studentId: r.student_id,
            patient: r.students ? `${r.students.first_name} ${r.students.last_name}` : 'Unknown Patient',
            age: r.students?.age,
            school: r.students?.schools?.name || 'Unknown School',
            referredBy: 'Nurse/Health Worker',
            priority: r.screenings?.screening_status === 'refer' ? 'critical' : (r.status?.toLowerCase() === 'pending' ? 'urgent' : 'routine'),
            status: r.status?.toLowerCase() || 'pending',
            type: 'Clinical Evaluation',
            date: new Date(r.created_at).toLocaleDateString(),
            score: r.screenings?.health_score || (r.screening_id ? 0 : 'Manual'),
            reason: r.screenings?.notes || `Clinical review request${r.screening_id ? '' : ' (Manual Referral)'}`,
            attachments: [],
            history: r.screenings ? `Previous overall status: ${r.screenings.overall_status || 'Unknown'}. Screening result: ${r.screenings.screening_status || 'N/A'}.` : 'Manually created referral. No screening record associated.',
            healthWorkerId: r.health_worker_id || r.screenings?.health_worker_id,
        }));
    }, [dReferrals]);

    const [selectedReferral, setSelectedReferral] = useState<typeof referrals[0] | null>(null);

    const filtered = referrals.filter(r => {
        const pMatch = filterPriority === 'All' || r.priority === filterPriority.toLowerCase();
        const sMatch = filterStatus === 'All' || r.status === filterStatus.toLowerCase();
        return pMatch && sMatch;
    });

    const toggleBatch = (id: string) => {
        setBatchSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleAction = async (id: string, action: string) => {
        await updateReferral.mutateAsync({ id, status: action as any });
        setSelectedReferral(null);
    };

    const handleSendMessage = async () => {
        if (!selectedReferral || !message.trim()) return;
        
        const receiverId = selectedReferral.healthWorkerId;
        if (!receiverId) {
            alert('Cannot send message: No health worker associated with this referral.');
            return;
        }

        try {
            await sendMessage.mutateAsync({
                senderId: (doctor as any).id,
                receiverId,
                content: message
            });
            setMessage('');
            alert('Message sent successfully!');
        } catch (err) {
            console.error('Failed to send message:', err);
            alert('Failed to send message. Please try again.');
        }
    };

    const pendingCount = referrals.filter(r => r.status === 'pending').length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Referral Management</h1>
                    <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-2">
                        <span>{pendingCount} referrals pending · Sorted by priority</span>
                        <span className="text-gray-300">|</span>
                        <span className="text-[10px] font-mono text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100 flex gap-2">
                            <span>Dr ID: {(doctor as any)?.id?.split('-')[0]}…</span>
                            <span className="text-gray-200">|</span>
                            <span>Raw Cnt: {dReferrals?.length || 0}</span>
                        </span>
                    </p>
                </div>
                {batchSelected.length > 0 && (
                    <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl">
                        <span className="text-sm text-blue-700 font-medium">{batchSelected.length} selected</span>
                        <button onClick={() => { batchSelected.forEach(id => handleAction(id, 'accepted')); setBatchSelected([]); }} className="px-3 py-1 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition">Accept All</button>
                        <button onClick={() => setBatchSelected([])} className="px-3 py-1 bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-300 transition">Clear</button>
                    </div>
                )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
                {[
                    { label: 'Pending', value: referrals.filter(r => r.status === 'pending').length, color: 'text-amber-700 bg-amber-50 border-amber-200' },
                    { label: 'Critical', value: referrals.filter(r => r.priority === 'critical').length, color: 'text-red-700 bg-red-50 border-red-200' },
                    { label: 'Accepted', value: referrals.filter(r => r.status === 'accepted').length, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
                    { label: 'Completed', value: referrals.filter(r => r.status === 'completed').length, color: 'text-gray-700 bg-gray-50 border-gray-200' },
                ].map(({ label, value, color }) => (
                    <div key={label} className={`${color} border rounded-xl p-3 text-center`}>
                        <p className="text-2xl font-bold">{value}</p>
                        <p className="text-xs font-medium mt-0.5">{label}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="relative">
                    <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}
                        className="pl-8 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 appearance-none">
                        <option>All</option>
                        <option value="critical">Critical</option>
                        <option value="urgent">Urgent</option>
                        <option value="high">High</option>
                        <option value="routine">Routine</option>
                    </select>
                    <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                </div>
                <div className="relative">
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                        className="pl-8 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 appearance-none">
                        <option>All</option>
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="completed">Completed</option>
                    </select>
                    <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* Referral Queue */}
            <div className="space-y-3">
                {filtered.map((r, idx) => {
                    const pcfg = priorityCfg[r.priority as keyof typeof priorityCfg];
                    const scfg = statusCfg[r.status as keyof typeof statusCfg];
                    const StatusIcon = scfg.icon;
                    const isBatchSel = batchSelected.includes(r.id);

                    return (
                        <motion.div
                            key={r.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className={`${pcfg.bg} border ${pcfg.border} rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow`}
                        >
                            <div className="flex items-start gap-4">
                                {/* Batch checkbox */}
                                <button onClick={() => toggleBatch(r.id)} className="mt-1 flex-shrink-0">
                                    {isBatchSel ? <CheckSquare className="w-5 h-5 text-blue-500" /> : <Square className="w-5 h-5 text-gray-300" />}
                                </button>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center flex-wrap gap-2">
                                        <div className={`w-2.5 h-2.5 rounded-full ${pcfg.dot} flex-shrink-0`} />
                                        <h3 className="font-bold text-gray-900">{r.patient}</h3>
                                        <span className="text-xs text-gray-400">Age {r.age} · {r.school}</span>
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${pcfg.badge}`}>{r.priority.toUpperCase()}</span>
                                        <div className={`ml-auto flex items-center gap-1 text-xs ${scfg.color}`}>
                                            <StatusIcon className="w-3.5 h-3.5" />
                                            {scfg.label}
                                        </div>
                                    </div>
                                    <p className="text-sm font-semibold text-gray-700 mt-1">{r.type}</p>
                                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{r.reason}</p>
                                    <div className="flex items-center gap-3 mt-2 flex-wrap text-xs text-gray-400">
                                        <span className="flex items-center gap-1"><User className="w-3 h-3" />{r.referredBy}</span>
                                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{r.date}</span>
                                        <span className="flex items-center gap-1"><Paperclip className="w-3 h-3" />{r.attachments.length} attachment{r.attachments.length > 1 ? 's' : ''}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            {r.status === 'pending' && (
                                <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-white/50">
                                    <button onClick={() => handleAction(r.id, 'accepted')} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition">
                                        <CheckCircle className="w-3.5 h-3.5" />Accept
                                    </button>
                                    <button onClick={() => handleAction(r.id, 'rejected')} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-700 text-xs font-semibold rounded-lg hover:bg-red-200 transition">
                                        <XCircle className="w-3.5 h-3.5" />Decline
                                    </button>
                                    <button onClick={() => setSelectedReferral(r)} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 transition">
                                        <Info className="w-3.5 h-3.5 text-blue-500" />Request Info
                                    </button>
                                    <button onClick={() => setSelectedReferral(r)} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 transition">
                                        <MessageSquare className="w-3.5 h-3.5 text-purple-500" />Message Provider
                                    </button>
                                    <button onClick={(e) => { e.stopPropagation(); navigate(`/doctor/audiogram/${r.studentId}`); }} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 transition">
                                        <BarChart2 className="w-3.5 h-3.5 text-blue-500" />Audiogram
                                    </button>
                                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 transition">
                                        <Download className="w-3.5 h-3.5 text-amber-500" />Download
                                    </button>
                                    <button onClick={() => setSelectedReferral(r)} className="ml-auto flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50">
                                        <MoreVertical className="w-3.5 h-3.5" />Details
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    );
                })}
            </div>

            {/* Referral Detail Modal */}
            <AnimatePresence>
                {selectedReferral && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                        onClick={() => setSelectedReferral(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-6 border-b border-gray-100">
                                <h2 className="font-bold text-gray-900 text-lg">Referral Details</h2>
                                <p className="text-sm text-gray-500">{selectedReferral.patient} · {selectedReferral.type}</p>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700">
                                    <p className="font-semibold text-gray-800 mb-2 flex items-center gap-2"><FileText className="w-4 h-4 text-blue-500" />Referral Reason</p>
                                    <p>{selectedReferral.reason}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700">
                                    <p className="font-semibold text-gray-800 mb-2">Clinical History</p>
                                    <p>{selectedReferral.history}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><Paperclip className="w-4 h-4 text-gray-400" />Attachments</p>
                                    {selectedReferral.attachments.map(a => (
                                        <button key={a} className="flex items-center gap-2 text-xs text-blue-600 hover:underline mb-1">
                                            <Download className="w-3 h-3" />{a}
                                        </button>
                                    ))}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><MessageSquare className="w-4 h-4 text-purple-500" />Message Referring Provider</p>
                                    <textarea
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        rows={3}
                                        placeholder="Type a message to the referring provider..."
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                                    />
                                    <button 
                                        onClick={handleSendMessage}
                                        disabled={sendMessage.isPending || !message.trim()}
                                        className="mt-2 flex items-center gap-1.5 px-4 py-2 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 transition disabled:opacity-50"
                                    >
                                        <Send className="w-4 h-4" />
                                        {sendMessage.isPending ? 'Sending...' : 'Send Message'}
                                    </button>
                                </div>
                            </div>
                            <div className="px-6 py-4 border-t border-gray-100 flex gap-2">
                                <button onClick={() => handleAction(selectedReferral.id, 'accepted')} className="flex-1 py-2 bg-emerald-600 text-white font-semibold text-sm rounded-xl hover:bg-emerald-700 transition">Accept Referral</button>
                                <button onClick={() => handleAction(selectedReferral.id, 'rejected')} className="flex-1 py-2 bg-red-100 text-red-700 font-semibold text-sm rounded-xl hover:bg-red-200 transition">Decline</button>
                                <button onClick={() => setSelectedReferral(null)} className="px-4 py-2 border border-gray-200 text-gray-600 text-sm rounded-xl hover:bg-gray-50">Close</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
