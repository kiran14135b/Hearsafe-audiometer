import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Stethoscope, BarChart3, Settings, LogOut } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../../../contexts/AuthContext';
const navigation = [
    { name: 'Dashboard', href: '/educator/dashboard', icon: LayoutDashboard },
    { name: 'My Students', href: '/educator/students', icon: Users },
    { name: 'Screenings', href: '/educator/screenings', icon: Stethoscope },
    { name: 'Reports', href: '/educator/reports', icon: BarChart3 },
    { name: 'Settings', href: '/educator/settings', icon: Settings },
];

export function EducatorSidebar() {
    const location = useLocation();
    const { profile, signOut } = useAuth();

    const isActive = (href: string) =>
        location.pathname === href || location.pathname.startsWith(href + '/');

    return (
        <div className="flex h-full w-64 flex-col bg-white border-r border-gray-200">
            <div className="p-4 border-b border-gray-100 mb-2">
                <div className="flex flex-col leading-none">
                    <span className="font-black text-2xl tracking-tighter text-emerald-600">
                        HearSafe
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-[0.1em] mt-1 text-gray-500">
                        Early Detection Saves Futures
                    </span>
                </div>
            </div>

            <nav className="flex flex-1 flex-col px-4 py-4 space-y-1">
                {navigation.map((item) => (
                    <Link
                        key={item.name}
                        to={item.href}
                        className={clsx(
                            isActive(item.href)
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'text-gray-700 hover:text-emerald-700 hover:bg-gray-50',
                            'group flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors'
                        )}
                    >
                        <item.icon
                            className={clsx(
                                isActive(item.href) ? 'text-emerald-600' : 'text-gray-400 group-hover:text-emerald-600',
                                'mr-3 h-5 w-5 flex-shrink-0 transition-colors'
                            )}
                            aria-hidden="true"
                        />
                        {item.name}
                    </Link>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold uppercase text-sm">
                            {profile?.full_name ? profile.full_name.substring(0, 2) : 'ED'}
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-700 truncate w-32">{profile?.full_name || 'Educator'}</p>
                            <p className="text-xs text-gray-500 capitalize">Educator</p>
                        </div>
                    </div>
                    <button
                        onClick={signOut}
                        title="Sign Out"
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
