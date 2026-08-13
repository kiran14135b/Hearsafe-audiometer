import { motion } from 'framer-motion';
import { Clock, ShieldCheck, Mail, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function PendingApproval() {
    const { profile, signOut } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8 text-center relative overflow-hidden">
                {/* Decorative background elements */}
                <div className="absolute top-0 left-0 w-full h-2 bg-indigo-500" />
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-50 rounded-full blur-3xl opacity-50" />
                <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-emerald-50 rounded-full blur-3xl opacity-50" />

                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-indigo-100 shadow-inner"
                >
                    <Clock className="w-10 h-10 text-indigo-600" />
                </motion.div>

                <motion.h1 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-2xl font-bold text-slate-900 mb-2"
                >
                    Account Verification Pending
                </motion.h1>

                <motion.p 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-slate-500 mb-8"
                >
                    Hi <span className="font-semibold text-slate-800">{profile?.full_name || 'there'}</span>, your account has been created successfully. 
                    However, for security reasons, all new accounts require administrative approval before you can access the portal.
                </motion.p>

                <div className="space-y-4 mb-8">
                    {[
                        { icon: ShieldCheck, text: "Verification usually takes 24-48 hours", color: "text-emerald-500 bg-emerald-50" },
                        { icon: Mail, text: "You'll receive an email once approved", color: "text-blue-500 bg-blue-50" }
                    ].map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.4 + (i * 0.1) }}
                            className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-left"
                        >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.color}`}>
                                <item.icon className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-medium text-slate-700">{item.text}</span>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-3">
                    <button 
                        onClick={() => window.location.reload()}
                        className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
                    >
                        Check Status Again
                    </button>
                    <button 
                        onClick={() => signOut()}
                        className="w-full py-3 bg-white text-slate-600 font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 transition flex items-center justify-center gap-2"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>

                <p className="mt-8 text-xs text-slate-400">
                    If you believe this is an error, please contact support@hearsafe.app
                </p>
            </div>
        </div>
    );
}
