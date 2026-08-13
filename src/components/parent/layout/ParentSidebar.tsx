import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Stethoscope,
    MapPin,
    ClipboardList,
    MessageSquare,
    Settings,
    LogOut,
    ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import Logo from '../../common/Logo';

const navItems = [
    { to: '/parent/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/parent/family', icon: Users, label: 'My Family' },
    { to: '/parent/recommendations', icon: Stethoscope, label: 'Doctor Recommendations' },
    { to: '/parent/clinics', icon: MapPin, label: 'Clinic Finder' },
    { to: '/parent/screenings', icon: ClipboardList, label: 'Screenings & Reports' },
    { to: '/parent/messages', icon: MessageSquare, label: 'Messages', badge: 3 },
    { to: '/parent/settings', icon: Settings, label: 'Settings' },
];

export function ParentSidebar() {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/login');
    };

    return (
        <div className="flex flex-col w-64 h-full bg-gradient-to-b from-teal-900 via-teal-800 to-emerald-900 text-white shadow-2xl">
            {/* Logo */}
            <div className="p-5 border-b border-teal-700/50">
                <Logo showText={true} dark={true} />
            </div>

            {/* Parent info */}
            <div className="px-4 py-4 border-b border-teal-700/30">
                <div className="flex items-center gap-3 bg-teal-700/40 rounded-xl px-3 py-2.5">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-300 to-teal-400 flex items-center justify-center text-teal-900 font-bold text-sm flex-shrink-0">
                        {profile?.full_name?.charAt(0) ?? 'P'}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{profile?.full_name ?? 'Parent'}</p>
                        <p className="text-xs text-teal-300">Guardian</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {navItems.map(({ to, icon: Icon, label, badge }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 shadow-md'
                                : 'text-teal-200 hover:bg-teal-700/40 hover:text-white'
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-emerald-300' : 'text-teal-400 group-hover:text-white'}`} />
                                <span className="flex-1 truncate">{label}</span>
                                {badge != null && (
                                    <span className="flex-shrink-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                        {badge}
                                    </span>
                                )}
                                {isActive && <ChevronRight className="w-4 h-4 text-emerald-300 flex-shrink-0" />}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Sign out */}
            <div className="px-3 pb-4 border-t border-teal-700/30 pt-3">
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
