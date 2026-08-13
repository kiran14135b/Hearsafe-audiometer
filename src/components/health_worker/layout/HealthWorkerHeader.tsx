import { useState } from 'react';
import { Bell, Search, Calendar } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

export function HealthWorkerHeader() {
    const { profile } = useAuth();
    const [unreadCount, setUnreadCount] = useState(1);

    const today = new Date().toLocaleDateString('en-IN', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });

    return (
        <header className="bg-white border-b border-gray-100 shadow-sm">
            <div className="flex h-16 items-center justify-between px-6 gap-4">

                {/* Date + Greeting */}
                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4 text-indigo-400" />
                        <span>{today}</span>
                    </div>
                </div>

                {/* Search */}
                <div className="flex-1 max-w-sm hidden md:block">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search students, screenings..."
                            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
                        />
                    </div>
                </div>

                {/* Right side */}
                <div className="flex items-center gap-3">
                    {/* Notification bell */}
                    <button 
                        onClick={() => setUnreadCount(0)}
                        className="relative p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                    >
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                        )}
                    </button>

                    {/* Divider */}
                    <div className="w-px h-8 bg-gray-100" />

                    {/* User avatar */}
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center">
                            {profile?.full_name ? profile.full_name.substring(0, 2).toUpperCase() : 'HW'}
                        </div>
                        <div className="hidden sm:block">
                            <p className="text-sm font-semibold text-gray-800 leading-none">{profile?.full_name || 'Health Worker'}</p>
                            <p className="text-xs text-gray-400 leading-none mt-0.5">Online</p>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
