import { useState } from 'react';
import { Plus, Search, Clock, CheckCircle2, XCircle, Stethoscope, FileText } from 'lucide-react';
import { useReferrals, useAddReferral } from '../../hooks/useReferrals';
import { AddReferralModal } from '../../components/AddReferralModal';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import clsx from 'clsx';

const STATUS_CONFIG = {
    pending: { badge: 'bg-amber-50 text-amber-700 ring-amber-200', icon: Clock, label: 'Pending', dot: 'bg-amber-400' },
    accepted: { badge: 'bg-blue-50 text-blue-700 ring-blue-200', icon: Stethoscope, label: 'Accepted', dot: 'bg-blue-400' },
    completed: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', icon: CheckCircle2, label: 'Completed', dot: 'bg-emerald-400' },
    cancelled: { badge: 'bg-red-50 text-red-700 ring-red-200', icon: XCircle, label: 'Cancelled', dot: 'bg-red-400' },
};

type StatusKey = keyof typeof STATUS_CONFIG;

export default function HealthWorkerReferrals() {
    const { profile } = useAuth();
    const workerId = profile?.id || null;
    const schoolId = profile?.school_id || null;

    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | StatusKey>('all');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data: referrals, isLoading } = useReferrals({ healthWorkerId: workerId ?? '' });
    const { mutateAsync: addReferral } = useAddReferral();

    const filteredReferrals = referrals?.filter((r) => {
        const studentName = `${r.students?.first_name || ''} ${r.students?.last_name || ''}`.toLowerCase();
        const matchSearch = studentName.includes(searchQuery.toLowerCase()) || r.id.toLowerCase().includes(searchQuery.toLowerCase());
        const matchStatus = filterStatus === 'all' || r.status === filterStatus;
        return matchSearch && matchStatus;
    }) || [];

    const counts = {
        pending: referrals?.filter(r => r.status === 'pending').length ?? 0,
        accepted: referrals?.filter(r => r.status === 'accepted').length ?? 0,
        completed: referrals?.filter(r => r.status === 'completed').length ?? 0,
        cancelled: referrals?.filter(r => r.status === 'cancelled').length ?? 0,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Specialist HealthWorkerReferrals</h1>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm text-gray-500 text-left">Track student referrals to ENT specialists and clinics</p>

                    </div>
                </div>
                <button onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-200 transition">
                    <Plus className="w-4 h-4" />Create Referral
                </button>
            </div>

            {/* Status Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {(Object.entries(counts) as [StatusKey, number][]).map(([status, count]) => {
                    const cfg = STATUS_CONFIG[status];
                    const Icon = cfg.icon;
                    return (
                        <button key={status} onClick={() => setFilterStatus(filterStatus === status ? 'all' : status)}
                            className={clsx(
                                'flex items-center gap-3 p-4 rounded-2xl border text-left transition-all',
                                filterStatus === status
                                    ? `${cfg.badge} ring-1 shadow-sm`
                                    : 'bg-white border-gray-100 hover:border-gray-200 hover:shadow-sm'
                            )}>
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${filterStatus === status ? 'bg-white/60' : 'bg-gray-50'}`}>
                                <Icon className={`w-4 h-4 ${filterStatus === status ? '' : 'text-gray-400'}`} />
                            </div>
                            <div>
                                <p className="text-xl font-bold text-gray-800">{count}</p>
                                <p className="text-xs font-medium text-gray-500 capitalize">{cfg.label}</p>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Search */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by student or referral ID..."
                            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50" />
                    </div>
                    {filterStatus !== 'all' && (
                        <span className={clsx('flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ring-1', STATUS_CONFIG[filterStatus].badge)}>
                            <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[filterStatus].dot}`} />
                            {STATUS_CONFIG[filterStatus].label} only
                            <button onClick={() => setFilterStatus('all')} className="ml-1 opacity-60 hover:opacity-100">✕</button>
                        </span>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                {['Referral ID', 'Student', 'Date Created', 'Assigned To', 'Status'].map(h => (
                                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <tr><td colSpan={5} className="py-12 text-center">
                                    <div className="w-7 h-7 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto" />
                                    <p className="text-sm text-gray-400 mt-3">Loading referrals...</p>
                                </td></tr>
                            ) : filteredReferrals.length === 0 ? (
                                <tr><td colSpan={5} className="py-12 text-center">
                                    <FileText className="w-10 h-10 text-gray-200 mx-auto" />
                                    <p className="text-sm text-gray-400 mt-3">No referrals found.</p>
                                </td></tr>
                            ) : (
                                filteredReferrals.map((ref, idx) => {
                                    const status = (ref.status || 'pending') as StatusKey;
                                    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
                                    const Icon = cfg.icon;
                                    return (
                                        <motion.tr key={ref.id}
                                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.04 }}
                                            className="hover:bg-gray-50/70 transition-colors cursor-pointer">
                                            <td className="px-5 py-3.5">
                                                <code className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono">
                                                    {ref.id.split('-')[0]}…
                                                </code>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                                                        {ref.students?.first_name?.charAt(0)}{ref.students?.last_name?.charAt(0)}
                                                    </div>
                                                    <span className="font-medium text-gray-900">
                                                        {ref.students?.first_name} {ref.students?.last_name}
                                                        <span className="text-gray-400 font-normal ml-1 text-xs">({ref.students?.class})</span>
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-gray-500 text-xs">
                                                {new Date(ref.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {ref.ent_doctors?.name
                                                    ? <span className="text-gray-700 font-medium">{ref.ent_doctors.name}</span>
                                                    : <span className="text-xs text-gray-400 italic">Unassigned</span>}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className={clsx('inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ring-1', cfg.badge)}>
                                                    <Icon className="w-3 h-3" />
                                                    {cfg.label}
                                                </span>
                                            </td>
                                        </motion.tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <AddReferralModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} schoolId={schoolId ?? ''}
                onAdd={async (newReferral) => {
                    try {
                        await addReferral({ 
                            ...newReferral, 
                            status: 'pending',
                            health_worker_id: workerId
                        });
                        toast.success('Referral created successfully');
                        setIsModalOpen(false);
                    } catch (error: any) {
                        console.error('CRITICAL: Referral creation failed:', error);
                        toast.error(`Failed to create referral: ${error.message || 'Unknown error'}`);
                    }
                }} />
        </div>
    );
}
