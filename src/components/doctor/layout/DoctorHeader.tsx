import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    Bell,
    Menu,
    X,
    LayoutDashboard,
    Users,
    Activity,
    ClipboardList,
    Calendar,
    FileText,
    MessageSquare,
    Settings,
    LogOut,
    Search,
    AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

const navItems = [
    { to: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/doctor/patients', icon: Users, label: 'Patients' },
    { to: '/doctor/audiogram', icon: Activity, label: 'Audiogram' },
    { to: '/doctor/referrals', icon: ClipboardList, label: 'Referrals', badge: 3 },
    { to: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
    { to: '/doctor/documentation', icon: FileText, label: 'Docs' },
    { to: '/doctor/messages', icon: MessageSquare, label: 'Messages', badge: 5 },
    { to: '/doctor/settings', icon: Settings, label: 'Settings' },
];

const alerts = [
    { id: 1, text: 'URGENT: Liam Johnson — profound hearing loss detected', time: '5m ago', priority: 'critical' },
    { id: 2, text: 'New referral from Nurse Patel — Emma Johnson', time: '23m ago', priority: 'high' },
    { id: 3, text: 'Appointment in 30 mins: Ravi Kumar 10:30 AM', time: '30m ago', priority: 'normal' },
];

export function DoctorHeader() {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(alerts.length);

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

    const priorityColor = {
        critical: 'border-l-red-500 bg-red-50',
        high: 'border-l-amber-500 bg-amber-50',
        normal: 'border-l-blue-500 bg-blue-50',
    };

    return (
        <>
            <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between z-20 shadow-sm">
                {/* Left */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setMenuOpen(true)}
                        className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800 text-sm hidden sm:block">ENT Doctor Portal</span>
                    </div>

                    {/* Global search */}
                    <div className="hidden md:flex items-center gap-2 ml-4 bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 w-56">
                        <Search className="w-4 h-4 text-gray-400" />
                        <input
                            placeholder="Search patients..."
                            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full"
                        />
                    </div>
                </div>

                {/* Right */}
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
                            <div className="absolute right-0 top-full mt-2 w-88 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50" style={{ width: 340 }}>
                                <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                                    <p className="font-semibold text-gray-800 text-sm">Clinical Alerts</p>
                                    <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                                        {alerts.filter(a => a.priority === 'critical').length} critical
                                    </span>
                                </div>
                                {alerts.map((a) => (
                                    <div
                                        key={a.id}
                                        className={`px-4 py-3 hover:bg-gray-50 cursor-pointer border-l-4 mx-2 my-1 rounded-r-lg ${priorityColor[a.priority as keyof typeof priorityColor]}`}
                                    >
                                        <div className="flex items-start gap-2">
                                            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-800">{a.text}</p>
                                                <p className="text-xs text-gray-400 mt-0.5">{a.time}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div className="px-4 py-2 border-t border-gray-100">
                                    <button className="text-xs text-blue-600 font-medium hover:underline">View all alerts</button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Avatar */}
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                            {profile?.full_name?.charAt(0) ?? 'D'}
                        </div>
                        <div className="hidden md:block">
                            <p className="text-xs font-semibold text-gray-700 leading-tight">{profile?.full_name ?? 'ENT Doctor'}</p>
                            <p className="text-xs text-gray-400">ENT Specialist</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile slide-over */}
            {menuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
                    <div className="absolute left-0 top-0 bottom-0 w-64 text-white flex flex-col shadow-2xl"
                        style={{ background: 'linear-gradient(180deg, #1e3a8a 0%, #1e40af 50%, #1e3a8a 100%)' }}>
                        <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
                            <span className="font-semibold text-white text-lg">ENT Doctor Portal</span>
                            <button onClick={() => setMenuOpen(false)} className="p-1 rounded-lg text-blue-100 hover:bg-white/10">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="px-4 py-3 border-b border-white/10">
                            <div className="flex items-center gap-3 bg-white/10 rounded-xl px-3 py-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-200 to-white flex items-center justify-center text-blue-900 font-bold text-sm">
                                    {profile?.full_name?.charAt(0) ?? 'D'}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-white">{profile?.full_name ?? 'ENT Doctor'}</p>
                                    <p className="text-xs text-blue-200">ENT Specialist</p>
                                </div>
                            </div>
                        </div>

                        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                            {navItems.map(({ to, icon: Icon, label, badge }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    onClick={() => setMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                                            ? 'bg-blue-400 text-white shadow-lg'
                                            : 'text-blue-100 hover:bg-white/10 hover:text-white'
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

                        <div className="px-3 pb-4 border-t border-white/10 pt-3">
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
