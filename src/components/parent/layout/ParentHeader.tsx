import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    Bell,
    Menu,
    X,
    LayoutDashboard,
    Users,
    Stethoscope,
    MapPin,
    ClipboardList,
    MessageSquare,
    Settings,
    LogOut,
} from 'lucide-react';
import Logo from '../../common/Logo';
import { useAuth } from '../../../contexts/AuthContext';

const navItems = [
    { to: '/parent/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/parent/family', icon: Users, label: 'My Family' },
    { to: '/parent/recommendations', icon: Stethoscope, label: 'Doctor Recs' },
    { to: '/parent/clinics', icon: MapPin, label: 'Clinic Finder' },
    { to: '/parent/screenings', icon: ClipboardList, label: 'Screenings' },
    { to: '/parent/messages', icon: MessageSquare, label: 'Messages', badge: 3 },
    { to: '/parent/settings', icon: Settings, label: 'Settings' },
];

const alerts = [
    { id: 1, text: "Emma's screening results are ready", time: '2m ago', unread: true },
    { id: 2, text: 'New referral from Dr. Patel for Liam', time: '1h ago', unread: true },
    { id: 3, text: 'Upcoming screening on Mar 10', time: '3h ago', unread: false },
];

export function ParentHeader() {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(alerts.filter((a) => a.unread).length);

    const toggleNotif = () => {
        if (!notifOpen) {
            setUnreadCount(0);
        }
        setNotifOpen(!notifOpen);
    };

    const handleSignOut = async () => {
        await signOut();
        navigate('/login');
    };

    return (
        <>
            <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between z-20 shadow-sm">
                {/* Left: mobile menu button + title */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setMenuOpen(true)}
                        className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <Logo showText={false} dark={false} className="h-7 w-7" />
                        <span className="font-semibold text-gray-800 text-sm hidden sm:block">Parent Portal</span>
                    </div>
                </div>

                {/* Right: notifications + avatar */}
                <div className="flex items-center gap-2">
                    {/* Notification bell */}
                    <div className="relative">
                        <button
                            onClick={toggleNotif}
                            className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition"
                        >
                            <Bell className="w-5 h-5" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs flex items-center justify-center font-bold">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {notifOpen && (
                            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50">
                                <div className="px-4 py-2 border-b border-gray-100">
                                    <p className="font-semibold text-gray-800 text-sm">Notifications</p>
                                </div>
                                {alerts.map((a) => (
                                    <div
                                        key={a.id}
                                        className={`px-4 py-3 hover:bg-gray-50 cursor-pointer ${a.unread ? 'bg-teal-50/40' : ''}`}
                                    >
                                        <p className={`text-sm ${a.unread ? 'text-gray-800 font-medium' : 'text-gray-600'}`}>{a.text}</p>
                                        <p className="text-xs text-gray-400 mt-0.5">{a.time}</p>
                                    </div>
                                ))}
                                <div className="px-4 py-2 border-t border-gray-100">
                                    <button className="text-xs text-teal-600 font-medium hover:underline">View all</button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Avatar */}
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-300 to-teal-400 flex items-center justify-center text-teal-900 font-bold text-sm">
                            {profile?.full_name?.charAt(0) ?? 'P'}
                        </div>
                        <div className="hidden md:block">
                            <p className="text-xs font-semibold text-gray-700 leading-tight">{profile?.full_name ?? 'Parent'}</p>
                            <p className="text-xs text-gray-400">Guardian</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile slide-over menu */}
            {menuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
                    <div className="absolute left-0 top-0 bottom-0 w-64 bg-gradient-to-b from-teal-900 via-teal-800 to-emerald-900 text-white flex flex-col shadow-2xl">
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-4 border-b border-teal-700/50">
                            <Logo showText={true} dark={true} className="h-8" />
                            <button onClick={() => setMenuOpen(false)} className="p-1 rounded-lg text-teal-300 hover:bg-teal-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Parent info */}
                        <div className="px-4 py-3 border-b border-teal-700/30">
                            <div className="flex items-center gap-3 bg-teal-700/40 rounded-xl px-3 py-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-300 to-teal-400 flex items-center justify-center text-teal-900 font-bold text-sm">
                                    {profile?.full_name?.charAt(0) ?? 'P'}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-white">{profile?.full_name ?? 'Parent'}</p>
                                    <p className="text-xs text-teal-300">Guardian</p>
                                </div>
                            </div>
                        </div>

                        {/* Nav */}
                        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                            {navItems.map(({ to, icon: Icon, label, badge }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    onClick={() => setMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                                            ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30'
                                            : 'text-teal-200 hover:bg-teal-700/40 hover:text-white'
                                        }`
                                    }
                                >
                                    <Icon className="w-5 h-5 flex-shrink-0" />
                                    <span className="flex-1">{label}</span>
                                    {badge != null && (
                                        <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                            {badge}
                                        </span>
                                    )}
                                </NavLink>
                            ))}
                        </nav>

                        {/* Sign out */}
                        <div className="px-3 pb-4 border-t border-teal-700/30 pt-3">
                            <button
                                onClick={handleSignOut}
                                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/20 transition"
                            >
                                <LogOut className="w-5 h-5" />
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
