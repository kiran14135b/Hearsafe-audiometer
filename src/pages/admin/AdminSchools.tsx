import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, Filter, ChevronDown, CheckCircle, Clock, XCircle,
    AlertTriangle, X, BarChart3, MapPin, Users, Phone, Mail,
    Download, MessageSquare, Plus, GraduationCap
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

import { useAdminSchools, useAdminSchoolMutation, type AdminSchool } from '../../hooks/admin/useAdminSchools';
import { toast } from 'react-hot-toast';
import RegisterSchoolModal from '../../components/admin/RegisterSchoolModal';

const statusConfig = {
    active: { badge: 'bg-emerald-100 text-emerald-700', label: 'Active', icon: CheckCircle },
    pending: { badge: 'bg-amber-100 text-amber-700', label: 'Pending', icon: Clock },
    suspended: { badge: 'bg-red-100 text-red-700', label: 'Suspended', icon: XCircle },
};

export default function AdminSchools() {
    const { data: schools = [], isLoading, error } = useAdminSchools();
    const schoolMutation = useAdminSchoolMutation();
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [selectedSchool, setSelectedSchool] = useState<AdminSchool | null>(null);
    const [batchSelected, setBatchSelected] = useState<string[]>([]);
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

    const filtered = schools.filter(s => {
        const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.city?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === 'All' || s.status === filterStatus.toLowerCase();
        return matchSearch && matchStatus;
    });

    const pendingSchools = schools.filter(s => s.status === 'pending');
    
    const handleUpdateStatus = (schoolId: string, isActive: boolean) => {
        schoolMutation.mutate({ schoolId, isActive }, {
            onSuccess: () => {
                toast.success(`School ${isActive ? 'activated' : 'suspended'} successfully`);
                if (selectedSchool?.id === schoolId) {
                    setSelectedSchool(prev => prev ? { ...prev, status: isActive ? 'active' : 'suspended' } : null);
                }
            },
            onError: (err: any) => {
                toast.error(`Error: ${err.message}`);
            }
        });
    };

    const toggleBatch = (id: string) =>
        setBatchSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

    if (error) return <div className="p-8 text-center text-red-500">Failed to load schools: {(error as any).message}</div>;

    return (
        <div className="space-y-6 p-6 bg-gray-50/30 min-h-screen">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">School Management</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{schools.filter(s => s.status === 'active').length} active · {pendingSchools.length} pending approval</p>
                </div>
                <button 
                    onClick={() => setIsRegisterModalOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm active:scale-95"
                >
                    <Plus className="w-4 h-4" />Register School
                </button>
            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-gray-500 font-medium">Fetching school data...</p>
                </div>
            ) : (
                <>
                    {/* Approval Queue (Real-time!) */}
                    {pendingSchools.length > 0 && (
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <AlertTriangle className="w-5 h-5 text-amber-600" />
                                <h2 className="text-sm font-bold text-amber-900 uppercase tracking-wider">Registration Approval Queue — {pendingSchools.length} pending</h2>
                            </div>
                            <div className="grid gap-3">
                                {pendingSchools.map(s => (
                                    <motion.div layout key={s.id} className="flex items-center gap-4 bg-white rounded-xl px-4 py-3 border border-amber-100 shadow-sm">
                                        <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 font-bold flex items-center justify-center">
                                            <GraduationCap className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-gray-800 text-sm">{s.name}</p>
                                            <p className="text-xs text-gray-500 truncate">{s.city} · {s.students} students · {s.contactEmail}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => handleUpdateStatus(s.id, true)}
                                                disabled={schoolMutation.isPending}
                                                className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition disabled:opacity-50">
                                                Approve
                                            </button>
                                            <button 
                                                onClick={() => handleUpdateStatus(s.id, false)}
                                                disabled={schoolMutation.isPending}
                                                className="px-3 py-1.5 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition disabled:opacity-50">
                                                Reject
                                            </button>
                                            <button onClick={() => setSelectedSchool(s)} className="px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-50 transition">Review</button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { label: 'Total Schools', value: schools.length, color: 'text-indigo-700 bg-indigo-50 border-indigo-100' },
                            { label: 'Active', value: schools.filter(s => s.status === 'active').length, color: 'text-emerald-700 bg-emerald-50 border-emerald-100' },
                            { label: 'Pending', value: schools.filter(s => s.status === 'pending').length, color: 'text-amber-700 bg-amber-50 border-amber-100' },
                            { label: 'Suspended', value: schools.filter(s => s.status === 'suspended').length, color: 'text-red-700 bg-red-50 border-red-100' },
                        ].map(({ label, value, color }) => (
                            <div key={label} className={`${color} border rounded-2xl p-4 shadow-sm`}>
                                <p className="text-2xl font-bold tracking-tight">{value}</p>
                                <p className="text-xs font-bold mt-0.5 opacity-80 uppercase tracking-widest">{label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Filters + Batch */}
                    <div className="flex flex-wrap gap-3 items-center">
                        <div className="relative flex-1 min-w-[240px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or city..."
                                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white shadow-sm transition-all" />
                        </div>
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                                className="pl-9 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm cursor-pointer">
                                <option>All</option>
                                <option value="active">Active</option>
                                <option value="pending">Pending</option>
                                <option value="suspended">Suspended</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                        {batchSelected.length > 0 && (
                            <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 px-4 py-2 rounded-xl shadow-sm animate-in fade-in slide-in-from-top-1">
                                <span className="text-sm text-indigo-700 font-bold">{batchSelected.length} selected</span>
                                <button className="px-2.5 py-1 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm hover:bg-indigo-700 transition">Message</button>
                                <button onClick={() => setBatchSelected([])} className="ml-1 text-gray-400 hover:text-gray-600 transition-colors"><X className="w-4 h-4" /></button>
                            </div>
                        )}
                        <button className="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-50 transition shadow-sm ml-auto">
                            <Download className="w-4 h-4" />Export
                        </button>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50/80 border-b border-gray-100">
                                    <th className="px-5 py-4 text-left w-8">
                                        <input type="checkbox" className="rounded-md border-gray-300 text-indigo-600 focus:ring-indigo-500" onChange={e => setBatchSelected(e.target.checked ? filtered.map(s => s.id) : [])} />
                                    </th>
                                    {['School', 'Status', 'Students', 'Pass Rate', 'Compliance', 'Last Screening', 'Actions'].map(h => (
                                        <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.length > 0 ? filtered.map((s, idx) => {
                                    const scfg = statusConfig[s.status as keyof typeof statusConfig] || statusConfig.suspended;
                                    const StatusIcon = scfg.icon;
                                    return (
                                        <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                                            className="hover:bg-gray-50/80 cursor-pointer transition group" onClick={() => setSelectedSchool(s)}>
                                            <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                                                <input type="checkbox" className="rounded-md border-gray-300 text-indigo-600 focus:ring-indigo-500" checked={batchSelected.includes(s.id)} onChange={() => toggleBatch(s.id)} />
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="font-bold text-gray-900">{s.name}</p>
                                                <p className="text-[11px] text-gray-400 font-medium flex items-center gap-1"><MapPin className="w-3 h-3" />{s.city}</p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 w-fit uppercase tracking-tighter ${scfg.badge}`}>
                                                    <StatusIcon className="w-3 h-3" />{scfg.label}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 font-bold text-gray-700">{s.students}</td>
                                            <td className="px-5 py-4">
                                                <span className={`font-bold text-sm ${s.passRate >= 90 ? 'text-emerald-600' : s.passRate >= 80 ? 'text-amber-600' : 'text-gray-400'}`}>
                                                    {s.passRate > 0 ? `${s.passRate}%` : '—'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 bg-gray-100 rounded-full h-2 w-16 overflow-hidden">
                                                        <motion.div 
                                                            initial={{ width: 0 }} 
                                                            animate={{ width: `${s.compliance}%` }} 
                                                            className="h-full bg-indigo-500 rounded-full" 
                                                        />
                                                    </div>
                                                    <span className="text-[11px] font-bold text-gray-600">{s.compliance > 0 ? `${s.compliance}%` : '—'}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-gray-500 text-xs font-medium">{s.lastScreening}</td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={e => { e.stopPropagation(); setSelectedSchool(s); }} className="p-2 rounded-lg hover:bg-indigo-50 text-indigo-600 transition"><BarChart3 className="w-4 h-4" /></button>
                                                    <button onClick={e => e.stopPropagation()} className="p-2 rounded-lg hover:bg-purple-50 text-purple-600 transition"><MessageSquare className="w-4 h-4" /></button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan={8} className="px-5 py-10 text-center text-gray-400 italic font-medium">No schools found matching your current filters.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* School Detail Drawer */}
                    <AnimatePresence>
                        {selectedSchool && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-end" onClick={() => setSelectedSchool(null)}>
                                <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                    className="bg-gray-50 w-full max-w-xl h-full overflow-y-auto shadow-2xl relative" onClick={e => e.stopPropagation()}>
                                    <div className="bg-white border-b border-gray-100 px-6 py-5 flex items-start gap-4 sticky top-0 z-10 shadow-sm">
                                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center shadow-lg transform -rotate-3">
                                            <GraduationCap className="w-8 h-8" />
                                        </div>
                                        <div className="flex-1">
                                            <h2 className="font-bold text-gray-900 text-xl tracking-tight">{selectedSchool.name}</h2>
                                            <p className="text-sm text-gray-500 font-medium flex items-center gap-1.5 mt-0.5"><MapPin className="w-3.5 h-3.5" />{selectedSchool.city}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest ${statusConfig[selectedSchool.status as keyof typeof statusConfig]?.badge}`}>
                                                {statusConfig[selectedSchool.status as keyof typeof statusConfig]?.label}
                                            </span>
                                            <button onClick={() => setSelectedSchool(null)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"><X className="w-5 h-5" /></button>
                                        </div>
                                    </div>

                                    <div className="p-6 space-y-6">
                                        {/* Metrics */}
                                        <div className="grid grid-cols-3 gap-3">
                                            {[
                                                { label: 'Total Students', value: selectedSchool.students, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
                                                { label: 'Pass Rate', value: selectedSchool.passRate > 0 ? `${selectedSchool.passRate}%` : '—', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
                                                { label: 'Compliance', value: selectedSchool.compliance > 0 ? `${selectedSchool.compliance}%` : '—', color: 'text-purple-600 bg-purple-50 border-purple-100' },
                                            ].map(({ label, value, color }) => (
                                                <div key={label} className={`${color} rounded-2xl p-4 text-center border shadow-sm`}>
                                                    <p className="text-2xl font-bold">{value}</p>
                                                    <p className="text-[10px] mt-0.5 uppercase font-bold tracking-wider opacity-70 leading-none">{label}</p>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Contact */}
                                        <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3 shadow-sm">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Administrative Contact</p>
                                            <div className="grid gap-3">
                                                <p className="font-bold text-gray-800 text-sm flex items-center gap-3"><Users className="w-4 h-4 text-indigo-400" />{selectedSchool.contactName}</p>
                                                <a href={`tel:${selectedSchool.contactPhone}`} className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-3 font-semibold transition-colors"><Phone className="w-4 h-4" />{selectedSchool.contactPhone}</a>
                                                <a href={`mailto:${selectedSchool.contactEmail}`} className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-3 font-semibold transition-colors"><Mail className="w-4 h-4" />{selectedSchool.contactEmail}</a>
                                            </div>
                                        </div>

                                        {/* History Chart */}
                                        {selectedSchool.history.length > 0 && (
                                            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                                                <p className="text-sm font-bold text-gray-700 mb-4">Screening History (Last 6 Months)</p>
                                                <ResponsiveContainer width="100%" height={160}>
                                                    <BarChart data={selectedSchool.history}>
                                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                                        <Tooltip 
                                                            cursor={{ fill: '#f8fafc' }}
                                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                                        />
                                                        <Bar dataKey="screenings" fill="url(#colorBarSchool)" radius={[6, 6, 0, 0]} />
                                                        <defs>
                                                            <linearGradient id="colorBarSchool" x1="0" y1="0" x2="0" y2="1">
                                                                <stop offset="0%" stopColor="#6366f1" />
                                                                <stop offset="100%" stopColor="#4f46e5" />
                                                            </linearGradient>
                                                        </defs>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        )}

                                        {/* Primary Actions */}
                                        <div className="flex gap-3 sticky bottom-0 bg-gray-50 pt-2 pb-4">
                                            {selectedSchool.status === 'pending' && (
                                                <button 
                                                    onClick={() => handleUpdateStatus(selectedSchool.id, true)}
                                                    disabled={schoolMutation.isPending}
                                                    className="flex-1 py-3 bg-emerald-600 text-white font-bold text-sm rounded-xl hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 active:scale-95 disabled:opacity-50">
                                                    Approve Registration
                                                </button>
                                            )}
                                            {selectedSchool.status === 'active' && (
                                                <button 
                                                    onClick={() => handleUpdateStatus(selectedSchool.id, false)}
                                                    disabled={schoolMutation.isPending}
                                                    className="flex-1 py-3 bg-red-50 text-red-700 font-bold text-sm rounded-xl hover:bg-red-100 transition border border-red-200 active:scale-95 disabled:opacity-50">
                                                    Suspend School
                                                </button>
                                            )}
                                            {selectedSchool.status === 'suspended' && (
                                                <button 
                                                    onClick={() => handleUpdateStatus(selectedSchool.id, true)}
                                                    disabled={schoolMutation.isPending}
                                                    className="flex-1 py-3 bg-emerald-50 text-emerald-700 font-bold text-sm rounded-xl hover:bg-emerald-100 transition border border-emerald-200 active:scale-95 disabled:opacity-50">
                                                    Reactivate School
                                                </button>
                                            )}
                                            <button className="flex-1 py-3 bg-white border border-gray-200 text-gray-700 font-bold text-sm rounded-xl hover:bg-gray-50 transition shadow-sm active:scale-95">Message Principal</button>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            )}

            <RegisterSchoolModal 
                isOpen={isRegisterModalOpen} 
                onClose={() => setIsRegisterModalOpen(false)} 
            />
        </div>
    );
}
