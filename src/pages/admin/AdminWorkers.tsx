import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, CheckCircle, Clock, XCircle, X,
    Star, Award, Phone, Mail, MapPin, Calendar, Activity, Plus, ShieldCheck
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

import { useAdminWorkers, useAdminWorkerMutation, type AdminWorker } from '../../hooks/admin/useAdminWorkers';
import { toast } from 'react-hot-toast';
import { AddWorkerModal } from '../../components/admin/AddWorkerModal';

const statusConfig = {
    active: { badge: 'bg-emerald-100 text-emerald-700', icon: CheckCircle, label: 'Active' },
    pending: { badge: 'bg-amber-100 text-amber-700', icon: Clock, label: 'Pending' },
    inactive: { badge: 'bg-gray-100 text-gray-600', icon: XCircle, label: 'Inactive' },
};

export default function AdminWorkers() {
    const { data: workers = [], isLoading, error } = useAdminWorkers();
    const workerMutation = useAdminWorkerMutation();
    const [search, setSearch] = useState('');
    const [selectedWorker, setSelectedWorker] = useState<AdminWorker | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const filtered = (workers as AdminWorker[]).filter(w =>
        w.name.toLowerCase().includes(search.toLowerCase()) ||
        w.school.toLowerCase().includes(search.toLowerCase()) ||
        w.role.toLowerCase().includes(search.toLowerCase())
    );

    const handleUpdateStatus = (w: AdminWorker, status: 'active' | 'inactive') => {
        workerMutation.mutate({ hwId: w.id, profileId: w.profileId, status }, {
            onSuccess: () => {
                toast.success(`Worker ${status === 'active' ? 'approved' : 'rejected'} successfully`);
            },
            onError: (err: any) => {
                toast.error(`Error updating worker: ${err.message}`);
            }
        });
    };

    const pendingWorkers = workers.filter(w => w.status === 'pending');

    if (error) return <div className="p-8 text-center text-red-500">Failed to load workers: {(error as any).message}</div>;

    return (
        <div className="space-y-6 p-6 bg-gray-50/30 min-h-screen">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Health Worker Management</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{workers.filter(w => w.status === 'active').length} active · {pendingWorkers.length} pending verification</p>
                </div>
                <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm active:scale-95"
                >
                    <Plus className="w-4 h-4" />Add Worker
                </button>
            </div>

            <AddWorkerModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />

            {/* Verification Queue (Real-time!) */}
            {pendingWorkers.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <ShieldCheck className="w-5 h-5 text-amber-600" />
                        <h2 className="text-sm font-bold text-amber-900">Onboarding Verification Queue — {pendingWorkers.length} pending</h2>
                    </div>
                    <div className="grid gap-3">
                        {pendingWorkers.map(w => (
                            <motion.div layout key={w.id} className="flex items-center gap-4 bg-white rounded-xl px-4 py-3 border border-amber-100 shadow-sm">
                                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center justify-center">
                                    {w.name.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-gray-800 text-sm">{w.name}</p>
                                    <p className="text-xs text-gray-500 truncate">{w.role} · {w.email} · {w.certifications.join(', ')}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => handleUpdateStatus(w, 'active')}
                                        disabled={workerMutation.isPending}
                                        className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 transition disabled:opacity-50">
                                        Verify & Approve
                                    </button>
                                    <button 
                                        onClick={() => handleUpdateStatus(w, 'inactive')}
                                        disabled={workerMutation.isPending}
                                        className="px-3 py-1.5 bg-red-50 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-100 transition disabled:opacity-50">
                                        Reject
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-gray-500 font-medium">Fetching health worker data...</p>
                </div>
            ) : (
                <>
                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { label: 'Total Workers', value: workers.length, color: 'text-indigo-700 bg-indigo-50 border-indigo-100' },
                            { label: 'Active', value: workers.filter(w => w.status === 'active').length, color: 'text-emerald-700 bg-emerald-50 border-emerald-100' },
                            { label: 'Avg Accuracy', value: '94.7%', color: 'text-purple-700 bg-purple-50 border-purple-100' },
                            { label: 'Avg Rating', value: '4.7 ★', color: 'text-amber-700 bg-amber-50 border-amber-100' },
                        ].map(({ label, value, color }) => (
                            <div key={label} className={`${color} border rounded-xl p-4 shadow-sm`}>
                                <p className="text-2xl font-bold tracking-tight">{value}</p>
                                <p className="text-xs font-medium mt-0.5 opacity-80 uppercase tracking-wider">{label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="relative max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, school, or role..."
                            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white shadow-sm transition-all" />
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50/80 border-b border-gray-100">
                                    {['Worker', 'Status', 'School', 'Screenings/Mo', 'Accuracy', 'Rating', 'Actions'].map(h => (
                                        <th key={h} className="px-5 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.length > 0 ? filtered.map((w, idx) => {
                                    const scfg = statusConfig[w.status as keyof typeof statusConfig] || statusConfig.inactive;
                                    const StatusIcon = scfg.icon;
                                    return (
                                        <motion.tr key={w.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                                            className="hover:bg-gray-50/80 cursor-pointer transition group" onClick={() => setSelectedWorker(w)}>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                                                        {w.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-800">{w.name}</p>
                                                        <p className="text-xs text-gray-400 truncate max-w-[120px]">{w.role}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 w-fit ${scfg.badge}`}>
                                                    <StatusIcon className="w-3 h-3" />{scfg.label}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-gray-600 text-sm font-medium">{w.school}</td>
                                            <td className="px-5 py-4 font-bold text-gray-700">{w.screeningsThisMonth > 0 ? w.screeningsThisMonth : '—'}</td>
                                            <td className="px-5 py-4">
                                                <span className={`font-bold text-sm ${w.passRateAccuracy >= 95 ? 'text-emerald-600' : w.passRateAccuracy >= 90 ? 'text-amber-600' : 'text-gray-400'}`}>
                                                    {w.passRateAccuracy > 0 ? `${w.passRateAccuracy}%` : '—'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                {w.rating > 0 ? (
                                                    <span className="flex items-center gap-1 text-sm font-bold text-amber-600">
                                                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />{w.rating}
                                                    </span>
                                                ) : <span className="text-gray-400 text-xs">—</span>}
                                            </td>
                                            <td className="px-5 py-4">
                                                <button onClick={e => { e.stopPropagation(); setSelectedWorker(w); }}
                                                    className="p-2 rounded-lg hover:bg-indigo-50 text-indigo-600 transition opacity-0 group-hover:opacity-100">
                                                    <Activity className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </motion.tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan={7} className="px-5 py-10 text-center text-gray-400 italic">No workers found matching your search.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Worker Detail Drawer */}
                    <AnimatePresence>
                        {selectedWorker && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-end" onClick={() => setSelectedWorker(null)}>
                                <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                    className="bg-gray-50 w-full max-w-xl h-full overflow-y-auto shadow-2xl relative" onClick={e => e.stopPropagation()}>
                                    <div className="bg-white border-b border-gray-100 px-6 py-5 flex items-start gap-4 sticky top-0 z-10 shadow-sm">
                                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold text-2xl flex items-center justify-center shadow-lg transform -rotate-3">
                                            {selectedWorker.name.charAt(0)}
                                        </div>
                                        <div className="flex-1">
                                            <h2 className="font-bold text-gray-900 text-xl tracking-tight">{selectedWorker.name}</h2>
                                            <p className="text-sm text-gray-500 font-medium">{selectedWorker.role} · {selectedWorker.school}</p>
                                        </div>
                                        <button onClick={() => setSelectedWorker(null)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"><X className="w-5 h-5" /></button>
                                    </div>

                                    <div className="p-6 space-y-6">
                                        <div className="grid grid-cols-3 gap-3">
                                            {[
                                                { label: 'Screenings', value: selectedWorker.completedScreenings.toLocaleString(), color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
                                                { label: 'Accuracy', value: selectedWorker.passRateAccuracy > 0 ? `${selectedWorker.passRateAccuracy}%` : '—', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
                                                { label: 'Rating', value: selectedWorker.rating > 0 ? `${selectedWorker.rating} ★` : '—', color: 'text-amber-600 bg-amber-50 border-amber-100' },
                                            ].map(({ label, value, color }) => (
                                                <div key={label} className={`${color} rounded-2xl p-4 text-center border shadow-sm`}>
                                                    <p className="text-2xl font-bold">{value}</p>
                                                    <p className="text-[10px] mt-0.5 uppercase font-bold tracking-wider opacity-70">{label}</p>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3 shadow-sm">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Connect</p>
                                            <a href={`tel:${selectedWorker.phone}`} className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-3 font-medium transition-colors"><Phone className="w-4 h-4" />{selectedWorker.phone}</a>
                                            <a href={`mailto:${selectedWorker.email}`} className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-3 font-medium transition-colors"><Mail className="w-4 h-4" />{selectedWorker.email}</a>
                                            <p className="text-sm text-gray-600 flex items-center gap-3"><MapPin className="w-4 h-4 text-gray-400" />{selectedWorker.city}</p>
                                        </div>

                                        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Professional Credentials</p>
                                            <div className="space-y-2">
                                                {(selectedWorker.certifications as string[]).map((c: string) => (
                                                    <div key={c} className="text-sm text-gray-700 flex items-center gap-2 bg-indigo-50/50 px-3 py-2 rounded-lg border border-indigo-100/50">
                                                        <Award className="w-4 h-4 text-indigo-500" />
                                                        <span className="font-medium">{c}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <p className="text-xs text-gray-400 mt-4 flex items-center gap-2 px-1"><Calendar className="w-3.5 h-3.5" />Certification valid until: <span className="font-bold text-gray-600">{selectedWorker.certExpiry}</span></p>
                                        </div>

                                        {selectedWorker.history.length > 0 && (
                                            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                                                <p className="text-sm font-bold text-gray-700 mb-4">Activity Insights (Past 6 Months)</p>
                                                <ResponsiveContainer width="100%" height={160}>
                                                    <BarChart data={selectedWorker.history}>
                                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                                        <Tooltip 
                                                            cursor={{ fill: '#f8fafc' }}
                                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                                        />
                                                        <Bar dataKey="screenings" fill="url(#colorBar)" radius={[6, 6, 0, 0]} />
                                                        <defs>
                                                            <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                                                                <stop offset="0%" stopColor="#6366f1" />
                                                                <stop offset="100%" stopColor="#8b5cf6" />
                                                            </linearGradient>
                                                        </defs>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        )}

                                        <div className="flex gap-3 sticky bottom-0 bg-gray-50 pt-2 pb-4">
                                            <button className="flex-1 py-3 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 active:scale-95">Send Secure Message</button>
                                            {selectedWorker.status === 'pending' && (
                                                <button 
                                                    onClick={() => handleUpdateStatus(selectedWorker, 'active')}
                                                    className="flex-1 py-3 bg-emerald-600 text-white font-bold text-sm rounded-xl hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 active:scale-95">
                                                    Fast-track Approval
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            )}
        </div>
    );
}
