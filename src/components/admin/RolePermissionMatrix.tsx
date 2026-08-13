import { motion } from 'framer-motion';
import { Shield, Check } from 'lucide-react';
import { ALL_ROLES, ROLE_LABELS, ROLE_COLORS, PERMISSIONS } from '../../config/permissions';

export default function RolePermissionMatrix() {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                    <h2 className="font-bold text-gray-900 text-lg">Role-Based Permission Matrix</h2>
                    <p className="text-sm text-gray-500">System-wide access control and role capabilities</p>
                </div>
            </div>

            <div className="space-y-4">
                {ALL_ROLES.map((role, idx) => (
                    <motion.div
                        key={role}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="group flex flex-col md:flex-row md:items-center gap-4 p-3 rounded-2xl hover:bg-gray-50/80 transition-all border border-transparent hover:border-gray-100"
                    >
                        <div className="flex-shrink-0 w-40 text-center">
                             <span className={`inline-flex items-center justify-center px-4 py-1.5 rounded-full font-bold text-sm border shadow-sm ${ROLE_COLORS[role]}`}>
                                {ROLE_LABELS[role]}
                            </span>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 flex-1">
                            {PERMISSIONS[role].map((permission, pIdx) => (
                                <motion.span
                                    key={permission}
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: (idx * 0.1) + (pIdx * 0.05) }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100/70 text-gray-600 text-xs font-semibold rounded-lg border border-gray-200/50 group-hover:bg-white group-hover:shadow-sm group-hover:border-gray-200 transition-all"
                                >
                                    <Check className="w-3 h-3 text-indigo-500" />
                                    {permission}
                                </motion.span>
                            ))}
                        </div>
                    </motion.div>
                ))}
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                <p>Permissions are strictly enforced by the platform's security middleware.</p>
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-400" /> Automated</span>
                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-indigo-400" /> Audited</span>
                </div>
            </div>
        </div>
    );
}
