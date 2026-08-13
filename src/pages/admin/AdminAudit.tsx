import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Search, Filter, ChevronDown, Shield, CheckCircle, AlertTriangle,
    Download, FileSearch, Calendar, Trash2,
} from 'lucide-react';

const auditLogs = [
    { id: 1, actor: 'admin@hearsafe.app', action: 'USER_LOGIN', resource: 'Auth', ip: '203.0.113.1', time: '2026-03-05T09:45:00', risk: 'low' },
    { id: 2, actor: 'admin@hearsafe.app', action: 'SCHOOL_APPROVED', resource: 'Sunridge Primary', ip: '203.0.113.1', time: '2026-03-05T09:30:00', risk: 'medium' },
    { id: 3, actor: 'priya@sunridge.edu', action: 'SCREENING_SUBMITTED', resource: 'Student: Liam Johnson', ip: '203.0.113.45', time: '2026-03-05T09:15:00', risk: 'low' },
    { id: 4, actor: 'admin@hearsafe.app', action: 'CONFIG_CHANGED', resource: 'Feature Flags', ip: '203.0.113.1', time: '2026-03-05T09:00:00', risk: 'high' },
    { id: 5, actor: 'anita@greenfield.edu', action: 'USER_LOGIN', resource: 'Auth', ip: '203.0.113.78', time: '2026-03-05T08:55:00', risk: 'low' },
    { id: 6, actor: 'admin@hearsafe.app', action: 'API_KEY_ROTATED', resource: 'SendGrid', ip: '203.0.113.1', time: '2026-03-05T08:30:00', risk: 'high' },
    { id: 7, actor: 'priya@sunridge.edu', action: 'REFERRAL_CREATED', resource: 'Student: Meera Nair', ip: '203.0.113.45', time: '2026-03-05T08:20:00', risk: 'low' },
    { id: 8, actor: 'dr.patel@hearsafe.app', action: 'CLINICAL_NOTE_CREATED', resource: 'Patient: Liam Johnson', ip: '203.0.113.99', time: '2026-03-05T08:10:00', risk: 'medium' },
];

const riskColors = {
    low: 'bg-emerald-100 text-emerald-700',
    medium: 'bg-amber-100 text-amber-700',
    high: 'bg-red-100 text-red-700',
};

const complianceItems = [
    {
        framework: 'HIPAA', score: 94, icon: Shield,
        checks: [
            { item: 'Audit logs enabled and complete', pass: true },
            { item: 'PHI access logged and controlled', pass: true },
            { item: 'Data encryption at rest', pass: true },
            { item: 'Breach notification procedures documented', pass: true },
            { item: 'Staff training records current', pass: false },
        ],
    },
    {
        framework: 'FERPA', score: 97, icon: Shield,
        checks: [
            { item: 'Student data access controls active', pass: true },
            { item: 'Parental consent records maintained', pass: true },
            { item: 'Data sharing agreements signed', pass: true },
            { item: 'Student record access log', pass: true },
            { item: 'Annual compliance review completed', pass: false },
        ],
    },
    {
        framework: 'GDPR', score: 88, icon: Shield,
        checks: [
            { item: 'Privacy policy up to date', pass: true },
            { item: 'Data deletion workflow active', pass: true },
            { item: 'Cookie consent implemented', pass: false },
            { item: 'DPA with all processors signed', pass: true },
            { item: 'Data breach response plan', pass: true },
        ],
    },
];

const retentionPolicies = [
    { type: 'Screening Records', retention: '7 years', count: '12,627 records', action: 'Auto-archive' },
    { type: 'Audit Logs', retention: '3 years', count: '84,200 events', action: 'Auto-delete' },
    { type: 'User Data', retention: 'Until deletion request', count: '1,284 users', action: 'Manual' },
    { type: 'Medical Reports', retention: '10 years', count: '2,847 reports', action: 'Auto-archive' },
];

export default function AdminAudit() {
    const [search, setSearch] = useState('');
    const [filterRisk, setFilterRisk] = useState('All');
    const [filterAction, setFilterAction] = useState('');

    const filtered = auditLogs.filter(log => {
        const matchSearch = log.actor.toLowerCase().includes(search.toLowerCase()) ||
            log.action.toLowerCase().includes(search.toLowerCase()) ||
            log.resource.toLowerCase().includes(search.toLowerCase());
        const matchRisk = filterRisk === 'All' || log.risk === filterRisk.toLowerCase();
        const matchAction = !filterAction || log.action.includes(filterAction.toUpperCase());
        return matchSearch && matchRisk && matchAction;
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Audit & Compliance</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Complete audit trail, HIPAA/FERPA/GDPR dashboards, and data retention management</p>
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition">
                        <Download className="w-4 h-4" />Export Logs (CSV)
                    </button>
                    <button className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition">
                        <FileSearch className="w-4 h-4" />Compliance Report
                    </button>
                </div>
            </div>

            {/* Compliance Cards */}
            <div className="grid lg:grid-cols-3 gap-6">
                {complianceItems.map(({ framework, score, icon: Icon, checks }) => (
                    <div key={framework} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center"><Icon className="w-4 h-4 text-indigo-600" /></div>
                                <p className="font-bold text-gray-800">{framework}</p>
                            </div>
                            <span className={`text-sm font-bold ${score >= 95 ? 'text-emerald-600' : score >= 85 ? 'text-amber-600' : 'text-red-600'}`}>{score}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 mb-4">
                            <div className={`h-2 rounded-full ${score >= 95 ? 'bg-emerald-500' : score >= 85 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${score}%` }} />
                        </div>
                        <div className="space-y-1.5">
                            {checks.map(({ item, pass }) => (
                                <div key={item} className="flex items-start gap-2">
                                    {pass
                                        ? <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                                        : <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />}
                                    <p className={`text-xs ${pass ? 'text-gray-600' : 'text-amber-700 font-medium'}`}>{item}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Audit Log */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                <div className="px-6 py-4 border-b border-gray-100">
                    <h2 className="font-semibold text-gray-800 mb-4">Audit Trail</h2>
                    <div className="flex flex-wrap gap-3">
                        <div className="relative flex-1 min-w-48">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search logs..."
                                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                        </div>
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select value={filterRisk} onChange={e => setFilterRisk(e.target.value)}
                                className="pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-xl bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-400">
                                <option>All</option>
                                <option value="low">Low Risk</option>
                                <option value="medium">Medium Risk</option>
                                <option value="high">High Risk</option>
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                        <div className="relative">
                            <input value={filterAction} onChange={e => setFilterAction(e.target.value)} placeholder="Filter by action..."
                                className="px-4 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                {['Actor', 'Action', 'Resource', 'IP Address', 'Timestamp', 'Risk'].map(h => (
                                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filtered.map((log, idx) => (
                                <motion.tr key={log.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                                    className="hover:bg-gray-50 transition">
                                    <td className="px-5 py-3 font-medium text-gray-700 text-xs">{log.actor}</td>
                                    <td className="px-5 py-3">
                                        <code className="text-xs bg-gray-100 px-2 py-0.5 rounded font-mono">{log.action}</code>
                                    </td>
                                    <td className="px-5 py-3 text-gray-600 text-xs">{log.resource}</td>
                                    <td className="px-5 py-3 text-gray-400 text-xs font-mono">{log.ip}</td>
                                    <td className="px-5 py-3 text-gray-400 text-xs">{new Date(log.time).toLocaleString()}</td>
                                    <td className="px-5 py-3">
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${riskColors[log.risk as keyof typeof riskColors]}`}>{log.risk}</span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Data Retention */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="font-semibold text-gray-800 text-sm mb-4 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-500" />Data Retention Policies
                </h2>
                <div className="space-y-3">
                    {retentionPolicies.map((p, i) => (
                        <div key={i} className="flex items-center gap-5 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition">
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-800 text-sm">{p.type}</p>
                                <p className="text-xs text-gray-400 mt-0.5">{p.count}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xs text-gray-400">Retention</p>
                                <p className="text-sm font-semibold text-indigo-600">{p.retention}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xs text-gray-400">Policy</p>
                                <p className="text-sm font-semibold text-gray-700">{p.action}</p>
                            </div>
                            <div className="flex gap-2">
                                <button className="px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition">Edit</button>
                                <button className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
