import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    School,
    UserCheck,
    Users,
    BarChart3,
    Settings,
    Shield,
    Activity,
    FileSearch,
    LogOut,
    FileText,
} from 'lucide-react';
const navItems = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/schools', icon: School, label: 'Schools', badge: 3 },
    { to: '/admin/workers', icon: UserCheck, label: 'Health Workers', badge: 2 },
    { to: '/admin/students', icon: Users, label: 'Students' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics & Reports' },
    { to: '/admin/config', icon: Settings, label: 'Configuration' },
    { to: '/admin/users', icon: Shield, label: 'User Management' },
    { to: '/admin/monitoring', icon: Activity, label: 'Monitoring' },
    { to: '/admin/audit', icon: FileSearch, label: 'Audit & Compliance' },
    { to: '/admin/school-summary', icon: FileText, label: 'School Summary' },
];

export default function AdminSidebar() {
    const navigate = useNavigate();

    return (
        <div className="w-64 flex-shrink-0 bg-[#1e1b4b] flex flex-col h-full shadow-xl">
            {/* Brand */}
            <div className="p-5 border-b border-white/10">
                <div className="flex flex-col leading-none">
                    <span className="font-black text-2xl tracking-tighter text-white">
                        HearSafe
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-[0.1em] mt-1 text-indigo-300/70">
                        Early Detection Saves Futures
                    </span>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
                {navItems.map(({ to, icon: Icon, label, badge }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                                ? 'bg-[#6366f1] text-white shadow-md shadow-indigo-900/40'
                                : 'text-indigo-200 hover:bg-white/10 hover:text-white'
                            }`
                        }
                    >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="flex-1 truncate">{label}</span>
                        {badge && (
                            <span className="w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                                {badge}
                            </span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Profile */}
            <div className="p-4 border-t border-slate-700/50">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow">
                        SA
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">Super Admin</p>
                        <p className="text-xs text-slate-400 truncate">admin@hearsafe.app</p>
                    </div>
                    <button
                        onClick={() => navigate('/login')}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
                    >
                        <LogOut className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
