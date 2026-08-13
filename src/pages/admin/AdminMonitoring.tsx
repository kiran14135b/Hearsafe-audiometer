import { useState } from 'react';
import {
    Server, Database, HardDrive, Wifi, AlertTriangle, CheckCircle,
    Bell, Plus, Activity, Cpu, MemoryStick,
} from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area,
} from 'recharts';

const healthMetrics = [
    { label: 'API Latency', value: '42ms', status: 'good', icon: Wifi, max: '200ms', pct: 21 },
    { label: 'CPU Usage', value: '34%', status: 'good', icon: Cpu, max: '100%', pct: 34 },
    { label: 'Memory', value: '58%', status: 'warning', icon: MemoryStick, max: '100%', pct: 58 },
    { label: 'Storage', value: '87%', status: 'critical', icon: HardDrive, max: '100%', pct: 87 },
    { label: 'DB Latency', value: '8ms', status: 'good', icon: Database, max: '100ms', pct: 8 },
    { label: 'Active WS Connections', value: '284', status: 'good', icon: Server, max: '1000', pct: 28 },
];

const latencyHistory = [
    { time: '9:00', api: 38, db: 6 }, { time: '9:10', api: 42, db: 8 }, { time: '9:20', api: 45, db: 7 },
    { time: '9:30', api: 39, db: 6 }, { time: '9:40', api: 55, db: 12 }, { time: '9:50', api: 42, db: 8 },
    { time: '10:00', api: 40, db: 7 }, { time: '10:10', api: 44, db: 9 }, { time: '10:20', api: 42, db: 8 },
];

const errorHistory = [
    { time: '9:00', rate: 0.2 }, { time: '9:10', rate: 0.1 }, { time: '9:20', rate: 0.4 },
    { time: '9:30', rate: 0.3 }, { time: '9:40', rate: 1.2 }, { time: '9:50', rate: 0.5 },
    { time: '10:00', rate: 0.2 }, { time: '10:10', rate: 0.1 }, { time: '10:20', rate: 0.3 },
];

const alertRules = [
    { id: 1, name: 'High CPU Alert', condition: 'CPU > 80%', channel: 'Email + Slack', enabled: true, triggered: '3d ago' },
    { id: 2, name: 'Storage Warning', condition: 'Storage > 85%', channel: 'Email', enabled: true, triggered: '2h ago' },
    { id: 3, name: 'Error Rate Spike', condition: 'Error rate > 2%', channel: 'Slack', enabled: true, triggered: 'Never' },
    { id: 4, name: 'Database Latency', condition: 'DB latency > 50ms', channel: 'Email', enabled: false, triggered: '7d ago' },
];

const pushLogs = [
    { type: 'warning', msg: 'Storage usage hit 87%', time: '2h ago' },
    { type: 'info', msg: 'Scheduled backup completed', time: '6h ago' },
    { type: 'critical', msg: 'Error rate spike to 1.2% — auto-resolved', time: '9h ago' },
    { type: 'info', msg: 'System health check passed all thresholds', time: '12h ago' },
];

const statusColors = { good: 'text-emerald-600 bg-emerald-50', warning: 'text-amber-600 bg-amber-50', critical: 'text-red-600 bg-red-50' };
const barColors = { good: 'bg-emerald-400', warning: 'bg-amber-400', critical: 'bg-red-500' };

export default function AdminMonitoring() {
    const [alertRulesList, setAlertRulesList] = useState(alertRules);

    const toggleRule = (id: number) =>
        setAlertRulesList(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Real-Time Monitoring</h1>
                <p className="text-sm text-gray-500 mt-0.5">Live system performance, connection tracking, and alert management</p>
            </div>

            {/* System Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {healthMetrics.map(({ label, value, status, icon: Icon, max, pct }) => (
                    <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2.5">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${statusColors[status as keyof typeof statusColors]}`}>
                                    <Icon className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-500">{label}</p>
                                    <p className="text-xl font-bold text-gray-800">{value}</p>
                                </div>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full font-semibold ${statusColors[status as keyof typeof statusColors]}`}>
                                {status}
                            </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                            <div className={`h-2 rounded-full transition-all ${barColors[status as keyof typeof barColors]}`} style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Max: {max}</p>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Latency */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4 text-sm">
                        <Activity className="w-4 h-4 text-indigo-500" />API & DB Latency (ms)
                    </h2>
                    <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={latencyHistory}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} />
                            <Tooltip />
                            <Line type="monotone" dataKey="api" stroke="#6366f1" strokeWidth={2} dot={false} name="API (ms)" />
                            <Line type="monotone" dataKey="db" stroke="#10b981" strokeWidth={2} dot={false} name="DB (ms)" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Error Rate */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4 text-sm">
                        <AlertTriangle className="w-4 h-4 text-amber-500" />Error Rate (%)
                    </h2>
                    <ResponsiveContainer width="100%" height={180}>
                        <AreaChart data={errorHistory}>
                            <defs>
                                <linearGradient id="err" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} domain={[0, 2]} />
                            <Tooltip />
                            <Area type="monotone" dataKey="rate" stroke="#ef4444" strokeWidth={2} fill="url(#err)" name="Error %" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Alert Rules */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
                        <Bell className="w-4 h-4 text-indigo-500" />Alert Rules
                    </h2>
                    <button className="flex items-center gap-1.5 text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg font-semibold hover:bg-indigo-100 transition">
                        <Plus className="w-3 h-3" />New Rule
                    </button>
                </div>
                <div className="space-y-3">
                    {alertRulesList.map(rule => (
                        <div key={rule.id} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition">
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-800 text-sm">{rule.name}</p>
                                <p className="text-xs text-gray-400 mt-0.5">{rule.condition} · via {rule.channel} · last triggered: {rule.triggered}</p>
                            </div>
                            <button onClick={() => toggleRule(rule.id)}
                                className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${rule.enabled ? 'bg-indigo-500' : 'bg-gray-200'}`}>
                                <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${rule.enabled ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Push Notification Log */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="font-semibold text-gray-800 text-sm mb-4">Push Notification Log</h2>
                <div className="space-y-3">
                    {pushLogs.map((log, i) => (
                        <div key={i} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                            {log.type === 'critical' ? <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                                : log.type === 'warning' ? <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                                    : <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />}
                            <div className="flex-1">
                                <p className="text-sm text-gray-700">{log.msg}</p>
                                <p className="text-xs text-gray-400 mt-0.5">{log.time}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
