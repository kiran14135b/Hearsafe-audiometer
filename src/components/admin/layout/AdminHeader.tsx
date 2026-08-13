import { useState } from 'react';
import { Bell, Search, CheckCircle, AlertTriangle, XCircle, RefreshCw } from 'lucide-react';

const systemAlerts = [
    { id: 1, type: 'critical', msg: 'Database storage at 87% capacity — action required', time: '5m ago' },
    { id: 2, type: 'warning', msg: 'School registration pending approval: Greenfield Academy', time: '20m ago' },
    { id: 3, type: 'info', msg: 'Scheduled backup completed successfully', time: '1h ago' },
];

export default function AdminHeader() {
    const [alertsOpen, setAlertsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(systemAlerts.filter(a => a.type === 'critical' || a.type === 'warning').length);

    const toggleAlerts = () => {
        if (!alertsOpen) {
            setUnreadCount(0);
        }
        setAlertsOpen(!alertsOpen);
    };

    return (
        <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center gap-4 z-30 shadow-sm">
            {/* Search */}
            <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                    placeholder="Search schools, users, reports..."
                    className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
            </div>

            <div className="ml-auto flex items-center gap-3">
                {/* System status dots */}
                <div className="hidden sm:flex items-center gap-3 text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-emerald-600">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />API Healthy
                    </span>
                    <span className="flex items-center gap-1.5 text-emerald-600">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />DB Online
                    </span>
                </div>

                {/* Alerts */}
                <div className="relative">
                    <button
                        onClick={toggleAlerts}
                        className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition"
                    >
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                                {unreadCount}
                            </span>
                        )}
                    </button>
                    {alertsOpen && (
                        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                                <p className="font-semibold text-gray-800 text-sm">System Alerts</p>
                                <button onClick={() => setAlertsOpen(false)}><XCircle className="w-4 h-4 text-gray-400" /></button>
                            </div>
                            <div className="divide-y divide-gray-50">
                                {systemAlerts.map(a => (
                                    <div key={a.id} className="flex items-start gap-3 px-4 py-3">
                                        {a.type === 'critical' ? <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" /> :
                                            a.type === 'warning' ? <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" /> :
                                                <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-gray-700">{a.msg}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">{a.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition">
                    <RefreshCw className="w-4 h-4" />
                </button>

                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow cursor-pointer">
                    SA
                </div>
            </div>
        </header>
    );
}
