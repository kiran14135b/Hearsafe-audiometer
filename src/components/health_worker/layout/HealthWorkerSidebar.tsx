import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Stethoscope, BarChart3, Settings, ClipboardList, LogOut, Zap } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
const navigation = [
    { name: 'Dashboard', href: '/health-worker', icon: LayoutDashboard },
    { name: 'Students', href: '/health-worker/students', icon: Users },
    { name: 'Screenings', href: '/health-worker/screenings', icon: Stethoscope },
    { name: 'Referrals', href: '/health-worker/referrals', icon: ClipboardList },
    { name: 'Reports', href: '/health-worker/reports', icon: BarChart3 },
    { name: 'Settings', href: '/health-worker/settings', icon: Settings },
];

export function HealthWorkerSidebar() {
    const location = useLocation();
    const { profile, signOut } = useAuth();

    const isActive = (href: string) =>
        href === '/health-worker'
            ? location.pathname === href
            : location.pathname.startsWith(href);

    return (
        <div className="flex h-full w-64 flex-col bg-[#0f172a]">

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

            {/* Live Badge */}
            <div className="mx-4 mt-4">
                <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                    <span className="text-xs text-indigo-200 font-medium">Live updates active</span>
                    <Zap className="w-3 h-3 text-amber-400 ml-auto" />
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex flex-1 flex-col px-3 py-4 space-y-0.5 overflow-y-auto">
                <p className="px-3 pt-2 pb-1 text-xs font-semibold text-indigo-400 uppercase tracking-widest">Menu</p>
                {navigation.map((item) => {
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.name}
                            to={item.href}
                            className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${active
                                    ? 'bg-[#4f46e5] text-white shadow-lg'
                                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                }`}
                        >
                            <item.icon className={`w-4 h-4 flex-shrink-0 transition-colors ${active ? 'text-indigo-600' : 'text-indigo-300 group-hover:text-white'}`} />
                            {item.name}
                            {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                        </Link>
                    );
                })}
            </nav>

            {/* User Profile */}
            <div className="mx-3 mb-4 p-3 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-300 to-purple-400 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                        {profile?.full_name ? profile.full_name.substring(0, 2).toUpperCase() : 'HW'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-semibold truncate">{profile?.full_name || 'Health Worker'}</p>
                        <p className="text-indigo-300 text-xs capitalize truncate">{profile?.role?.replace('_', ' ') || 'Health Worker'}</p>
                    </div>
                    <button
                        onClick={signOut}
                        title="Sign Out"
                        className="p-1.5 rounded-lg text-indigo-300 hover:text-red-400 hover:bg-white/10 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
