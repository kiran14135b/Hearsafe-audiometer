import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Heart, BookOpen, Trophy, Gamepad2, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
const navigation = [
    { name: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
    { name: 'My Health', href: '/student/health', icon: Heart },
    { name: 'Learning', href: '/student/learning', icon: BookOpen },
    { name: 'Achievements', href: '/student/achievements', icon: Trophy },
    { name: 'Games', href: '/student/games', icon: Gamepad2 },
    { name: 'Settings', href: '/student/settings', icon: Settings },
];

export function StudentSidebar() {
    const location = useLocation();
    const { profile, signOut } = useAuth();

    const isActive = (href: string) =>
        location.pathname === href || location.pathname.startsWith(href + '/');

    const nameInitial = profile?.full_name ? profile.full_name[0].toUpperCase() : 'S';

    return (
        <div className="flex h-full w-64 flex-col bg-gradient-to-br from-indigo-700 via-indigo-800 to-indigo-900 shadow-2xl">

            {/* Brand */}
            <div className="p-5 border-b border-white/10 text-white">
                <div className="flex flex-col leading-none">
                    <span className="font-black text-2xl tracking-tighter">
                        HearSafe
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-[0.1em] mt-1 text-indigo-200/70">
                        Early Detection Saves Futures
                    </span>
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
                                    ? 'bg-white text-indigo-700 shadow-xl shadow-indigo-900/30'
                                    : 'text-indigo-100 hover:bg-white/10 hover:text-white'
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
            <div className="mx-3 mb-4 p-3 bg-white/10 rounded-2xl border border-white/10">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-300 to-purple-400 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                        {nameInitial}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-semibold truncate">{profile?.full_name || 'Student'}</p>
                        <p className="text-indigo-300 text-xs capitalize truncate">Student</p>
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
