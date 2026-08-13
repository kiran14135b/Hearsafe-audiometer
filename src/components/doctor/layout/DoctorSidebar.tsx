import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Activity,
    ClipboardList,
    Calendar,
    FileText,
    MessageSquare,
    Settings,
    LogOut,
    ChevronRight,
    Bell,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

const navItems = [
    { to: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/doctor/patients', icon: Users, label: 'Patients' },
    { to: '/doctor/audiogram', icon: Activity, label: 'Audiogram Viewer' },
    { to: '/doctor/referrals', icon: ClipboardList, label: 'Referrals' },
    { to: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
    { to: '/doctor/documentation', icon: FileText, label: 'Documentation' },
    { to: '/doctor/messages', icon: MessageSquare, label: 'Messages' },
    { to: '/doctor/settings', icon: Settings, label: 'Settings' },
];

export function DoctorSidebar() {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();
    const [showBadge, setShowBadge] = useState(true);

    const handleSignOut = async () => {
        await signOut();
        navigate('/login');
    };

    return (
        <div className="flex flex-col w-64 h-full text-white shadow-2xl bg-gradient-to-b from-[#1e3a8a] via-[#1e40af] to-[#1e3a8a]">
            {/* Logo */}
            <div className="p-5 border-b border-white/10">
                <div className="flex flex-col leading-none">
                    <span className="font-black text-2xl tracking-tighter text-white">
                        HearSafe
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-[0.1em] mt-1 text-blue-200/70">
                        Early Detection Saves Futures
                    </span>
                </div>
            </div>

            {/* Doctor info */}
            <div className="px-4 py-4 border-b border-white/10">
                <div className="flex items-center gap-3 bg-white/10 rounded-xl px-3 py-2.5">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-300 to-indigo-400 flex items-center justify-center text-indigo-900 font-bold text-sm flex-shrink-0">
                        {profile?.full_name?.charAt(0) ?? 'D'}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{profile?.full_name ?? 'ENT Doctor'}</p>
                        <p className="text-xs text-blue-200">ENT Specialist</p>
                    </div>
                    <button 
                        onClick={() => setShowBadge(false)}
                        className="ml-auto p-1 rounded-lg hover:bg-white/10 text-blue-200 hover:text-white transition relative flex-shrink-0"
                    >
                        <Bell className="w-4 h-4" />
                        {showBadge && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full" />}
                    </button>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {navItems.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                ? 'bg-[#3b82f6] text-white shadow-md shadow-blue-900/40'
                                : 'text-blue-100 hover:bg-white/10 hover:text-white'
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-blue-300' : 'text-slate-400 group-hover:text-white'}`} />
                                <span className="flex-1 truncate">{label}</span>
                                {isActive && <ChevronRight className="w-4 h-4 text-blue-300 flex-shrink-0" />}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Sign out */}
            <div className="px-3 pb-4 border-t border-white/10 pt-3">
                <button
                    onClick={handleSignOut}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all duration-200"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );
}
