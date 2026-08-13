import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, Filter, ChevronDown, Shield, CheckCircle,
    Users, Lock, MoreVertical, Loader2, AlertCircle,
    Check, X, UserX
} from 'lucide-react';

import { ALL_ROLES, ROLE_COLORS, ROLE_LABELS, type Role } from '../../config/permissions';
import RolePermissionMatrix from '../../components/admin/RolePermissionMatrix';
import { useAdminUsers, useUpdateUserStatusMutation } from '../../hooks/admin/useAdminUsers';
import { toast } from 'react-hot-toast';
import InviteUserModal from '../../components/admin/InviteUserModal';

export default function AdminUsers() {
    const { data: users = [], isLoading, isError } = useAdminUsers();
    const { mutate: updateStatus } = useUpdateUserStatusMutation();

    const [search, setSearch] = useState('');
    const [filterRole, setFilterRole] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [batchSelected, setBatchSelected] = useState<string[]>([]);
    const [showPermissions, setShowPermissions] = useState(false);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

    const filtered = users.filter((u: any) => {
        const name = u.full_name?.toLowerCase() || '';
        const email = u.email?.toLowerCase() || '';
        const matchSearch = name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
        const matchRole = filterRole === 'All' || u.role === filterRole;
        const status = u.is_approved ? 'active' : 'pending';
        const matchStatus = filterStatus === 'All' || status === filterStatus;
        return matchSearch && matchRole && matchStatus;
    });

    const mfaCompliant = users.filter((u: any) => u.two_factor_enabled).length;
    const pendingApproval = users.filter((u: any) => !u.is_approved).length;

    const toggleBatch = (id: string) =>
        setBatchSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

    const handleApprove = (userId: string) => {
        updateStatus({ userId, isApproved: true });
    };

    const handleDeactivate = (userId: string) => {
        updateStatus({ userId, isApproved: false });
    };

    const handleApproveBatch = () => {
        batchSelected.forEach(id => updateStatus({ userId: id, isApproved: true }));
        setBatchSelected([]);
        toast.success(`Processing approval for ${batchSelected.length} users...`);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
                <p className="text-gray-500 font-medium">Loading user database...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4 text-center px-4">
                <div className="p-4 bg-red-50 rounded-2xl text-red-600 border border-red-100">
                    <AlertCircle className="w-12 h-12 mx-auto mb-2" />
                    <p className="font-bold">Database Connection Error</p>
                    <p className="text-sm opacity-90">Could not retrieve user profiles. Please try again.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{users.length} total profiles · {pendingApproval} awaiting approval</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setShowPermissions(!showPermissions)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition">
                        <Shield className="w-4 h-4" />Permission Matrix
                    </button>
                    <button 
                        onClick={() => setIsInviteModalOpen(true)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition"
                    >
                        <Users className="w-4 h-4" />Invite User
                    </button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { label: 'Total Users', value: users.length, color: 'text-indigo-700 bg-indigo-50 border-indigo-100', icon: Users },
                    { label: 'Pending Approval', value: pendingApproval, color: pendingApproval > 0 ? 'text-amber-700 bg-amber-50 border-amber-100' : 'text-emerald-700 bg-emerald-50 border-emerald-100', icon: Clock },
                    { label: 'MFA Enabled', value: mfaCompliant, color: 'text-emerald-700 bg-emerald-50 border-emerald-100', icon: Lock },
                ].map(({ label, value, color, icon: Icon }) => (
                    <div key={label} className={`${color} border rounded-2xl p-4 flex items-center justify-between shadow-sm`}>
                        <div>
                            <p className="text-2xl font-extrabold">{value}</p>
                            <p className="text-xs font-bold opacity-80 uppercase tracking-wider">{label}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/50 flex items-center justify-center">
                            <Icon className="w-5 h-5" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Permission Matrix */}
            <AnimatePresence>
                {showPermissions && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                        <RolePermissionMatrix />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users by name or email..."
                        className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white shadow-sm" />
                </div>
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
                        className="pl-9 pr-8 py-2.5 text-sm border border-gray-100 rounded-xl bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-sm">
                        <option value="All">All Roles</option>
                        {ALL_ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                <div className="relative">
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                        className="px-4 pr-8 py-2.5 text-sm border border-gray-100 rounded-xl bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-sm">
                        <option value="All">All Status</option>
                        <option value="active">Active</option>
                        <option value="pending">Pending Approval</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>

                <AnimatePresence>
                    {batchSelected.length > 0 && (
                        <motion.div 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl shadow-sm"
                        >
                            <span className="text-sm text-indigo-700 font-bold">{batchSelected.length} selected</span>
                            <button 
                                onClick={handleApproveBatch}
                                className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm hover:bg-indigo-700 transition"
                            >
                                Approve All
                            </button>
                            <button onClick={() => setBatchSelected([])} className="text-gray-400 hover:text-gray-600 transition-colors p-1"><X className="w-4 h-4" /></button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="px-5 py-4 text-left w-8">
                                    <input 
                                        type="checkbox" 
                                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" 
                                        checked={filtered.length > 0 && batchSelected.length === filtered.length}
                                        onChange={e => setBatchSelected(e.target.checked ? filtered.map((u: any) => u.id) : [])} 
                                    />
                                </th>
                                {['User Profile', 'System Role', 'Verification', 'Security', 'Joined', 'Actions'].map(h => (
                                    <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-gray-400">
                                        No users matching your criteria.
                                    </td>
                                </tr>
                            ) : filtered.map((u: any, idx: number) => (
                                <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.02 }}
                                    className={`hover:bg-gray-50/50 transition ${!u.is_approved ? 'bg-amber-50/20' : ''}`}>
                                    <td className="px-5 py-4">
                                        <input type="checkbox" className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" checked={batchSelected.includes(u.id)} onChange={() => toggleBatch(u.id)} />
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm ${u.role === 'admin' ? 'bg-rose-500 shadow-rose-100' : 'bg-indigo-500 shadow-indigo-100'} shadow-lg`}>
                                                {u.full_name?.charAt(0) || 'U'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-800">{u.full_name}</p>
                                                <p className="text-xs text-gray-400">{u.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className={`text-[10px] px-2 py-0.5 rounded-lg font-extrabold uppercase tracking-tight border ${ROLE_COLORS[u.role as Role]}`}>
                                            {ROLE_LABELS[u.role as Role]}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        {u.is_approved ? (
                                            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                                                <CheckCircle className="w-3.5 h-3.5" /> Verified
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 text-xs text-amber-600 font-bold bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                                                <AlertCircle className="w-3.5 h-3.5" /> Pending
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex flex-col gap-1">
                                            {u.two_factor_enabled ? (
                                                <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold uppercase"><Check className="w-3 h-3" /> MFA Active</span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase"><X className="w-3 h-3" /> MFA Inactive</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-gray-400 text-xs font-medium">
                                        {new Date(u.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-5 py-4 relative">
                                        <div className="flex items-center gap-2">
                                            {!u.is_approved ? (
                                                <button 
                                                    onClick={() => handleApprove(u.id)}
                                                    className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl transition shadow-sm"
                                                    title="Approve User"
                                                >
                                                    <Check className="w-4 h-4" />
                                                </button>
                                            ) : (
                                                <button 
                                                    onClick={() => handleDeactivate(u.id)}
                                                    className="p-2 bg-gray-50 text-gray-400 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition shadow-sm"
                                                    title="Deactivate User"
                                                >
                                                    <UserX className="w-4 h-4" />
                                                </button>
                                            )}
                                            <button className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition"><MoreVertical className="w-4 h-4" /></button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <InviteUserModal 
                isOpen={isInviteModalOpen} 
                onClose={() => setIsInviteModalOpen(false)} 
            />
        </div>
    );
}

const Clock = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);
