import { Bell, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../../../hooks/educator/useNotifications';
import { useAuth } from '../../../contexts/AuthContext';
import { useState } from 'react';

export function EducatorHeader() {
    const { profile } = useAuth();
    const { unreadCount, notifications, markAllRead } = useNotifications(profile?.id);
    const [showDropdown, setShowDropdown] = useState(false);

    return (
        <header className="bg-white border-b border-gray-200 z-10">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                <button type="button" className="-m-2.5 p-2.5 text-gray-700 lg:hidden">
                    <span className="sr-only">Open sidebar</span>
                    <Menu className="h-6 w-6" aria-hidden="true" />
                </button>

                <div className="hidden lg:flex items-center">
                    <h2 className="text-sm text-gray-500">
                        Welcome back, <span className="font-semibold text-gray-800">{profile?.full_name?.split(' ')[0] || 'Educator'}</span>
                    </h2>
                </div>

                <div className="flex flex-1 justify-end gap-x-4 self-stretch lg:gap-x-6">
                    <div className="flex items-center gap-x-4 lg:gap-x-6">
                        {/* Notification Bell */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowDropdown(!showDropdown);
                                    if (!showDropdown && unreadCount > 0) markAllRead();
                                }}
                                className="-m-2.5 p-2.5 text-gray-400 hover:text-gray-500 relative"
                            >
                                <span className="sr-only">View notifications</span>
                                <Bell className="h-6 w-6" aria-hidden="true" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white ring-2 ring-white">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {showDropdown && (
                                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white shadow-lg border border-gray-200 z-50 overflow-hidden">
                                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                                        <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                                        <button
                                            onClick={() => setShowDropdown(false)}
                                            className="text-xs text-gray-400 hover:text-gray-600"
                                        >
                                            Close
                                        </button>
                                    </div>
                                    <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                                        {notifications.length === 0 ? (
                                            <p className="px-4 py-6 text-center text-sm text-gray-400">No new notifications</p>
                                        ) : (
                                            notifications.slice(0, 8).map((n) => (
                                                <div key={n.id} className={`px-4 py-3 hover:bg-gray-50 transition-colors ${!n.read ? 'bg-emerald-50/50' : ''}`}>
                                                    <p className="text-sm text-gray-700">{n.message}</p>
                                                    <p className="text-xs text-gray-400 mt-0.5">
                                                        {new Date(n.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                    <div className="px-4 py-3 border-t border-gray-100">
                                        <Link
                                            to="/educator/settings"
                                            className="text-xs text-emerald-600 font-medium hover:text-emerald-700"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            Manage notification settings →
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Avatar */}
                        <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold uppercase text-sm">
                            {profile?.full_name ? profile.full_name.substring(0, 2) : 'ED'}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
