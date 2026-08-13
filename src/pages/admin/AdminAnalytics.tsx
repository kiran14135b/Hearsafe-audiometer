import { useState } from 'react';
import {
    Download, Calendar, TrendingUp, TrendingDown,
    DollarSign, FileText, Loader2, AlertCircle
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, Legend,
} from 'recharts';
import { useAdminAnalytics } from '../../hooks/admin/useAdminAnalytics';
import toast from 'react-hot-toast';

const tabs = ['Overview', 'Compliance', 'Financial', 'Reports', 'Scheduled'];
const reportTypes = ['Monthly Screening Summary', 'Compliance Report', 'Referral Analysis', 'Financial Summary', 'At-Risk Students', 'School Performance'];

export default function AdminAnalytics() {
    const [activeTab, setActiveTab] = useState('Overview');
    const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['screenings', 'referrals']);
    const [selectedReportType, setSelectedReportType] = useState(reportTypes[0]);
    const [isGenerating, setIsGenerating] = useState(false);
    
    const { kpis, trends, compliance, financials, isLoading, isError } = useAdminAnalytics();

    const toggleMetric = (m: string) =>
        setSelectedMetrics(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]);

    const downloadCSV = (data: any[], filename: string) => {
        if (data.length === 0) return;
        const headers = Object.keys(data[0]);
        const csvRows = [];
        csvRows.push(headers.join(','));

        for (const row of data) {
            const values = headers.map(header => {
                const val = row[header];
                return `"${String(val).replace(/"/g, '""')}"`;
            });
            csvRows.push(values.join(','));
        }

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', filename);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handleGenerateReport = async () => {
        setIsGenerating(true);
        const t = toast.loading(`Generating ${selectedReportType}...`);
        
        try {
            // Simulate API call for report generation
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            let dataToDownload: any[] = [];
            if (activeTab === 'Compliance') dataToDownload = compliance;
            else if (activeTab === 'Financial') dataToDownload = financials;
            else dataToDownload = trends;

            downloadCSV(dataToDownload, `${selectedReportType.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
            
            toast.success('Report generated and downloaded!', { id: t });
        } catch (err) {
            toast.error('Failed to generate report', { id: t });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDownloadSample = () => {
        const sampleData = [
            { Date: '2026-03-01', School: 'Sample School A', StudentID: 'STU001', Status: 'Pass' },
            { Date: '2026-03-01', School: 'Sample School B', StudentID: 'STU002', Status: 'Refer' },
            { Date: '2026-03-02', School: 'Sample School A', StudentID: 'STU003', Status: 'Pass' },
        ];
        downloadCSV(sampleData, 'sample_report_template.csv');
        toast.success('Sample template downloaded');
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
                <p className="text-gray-500 font-medium">Loading system analytics...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4 text-center px-4">
                <div className="p-4 bg-red-50 rounded-2xl text-red-600">
                    <AlertCircle className="w-12 h-12 mx-auto mb-2" />
                    <p className="font-bold">Failed to load analytics</p>
                    <p className="text-sm opacity-90">There was an error connecting to the database.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
                    <p className="text-sm text-gray-500 mt-0.5">System-wide performance insights and reporting</p>
                </div>
                <button 
                    onClick={() => downloadCSV(trends, 'all_analytics_data.csv')}
                    className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition"
                >
                    <Download className="w-4 h-4" />Export All
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
                {tabs.map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 text-sm font-medium rounded-lg transition ${activeTab === tab ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}>
                        {tab}
                    </button>
                ))}
            </div>

            {activeTab === 'Overview' && (
                <div className="space-y-6">
                    {/* KPIs */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {kpis.map(({ label, value, delta, up, color, bg }) => (
                            <div key={label} className={`${bg} rounded-2xl p-5 border border-white/80 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]`}>
                                {up ? <TrendingUp className="w-4 h-4 text-emerald-500 mb-2" /> : <TrendingDown className="w-4 h-4 text-red-400 mb-2" />}
                                <p className={`text-3xl font-bold ${color}`}>{value}</p>
                                <p className="text-sm font-medium text-gray-700 mt-0.5">{label}</p>
                                <p className="text-xs text-gray-400 mt-1">{delta}</p>
                            </div>
                        ))}
                    </div>

                    {/* Metric selector */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="space-y-1">
                                <h2 className="font-semibold text-gray-800 text-lg">Growth & Trends</h2>
                                <p className="text-xs text-gray-400">Monthly breakdown of key operational metrics</p>
                            </div>
                            <div className="flex gap-2">
                                {['screenings', 'referrals', 'revenue'].map(m => (
                                    <button key={m} onClick={() => toggleMetric(m)}
                                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition ${selectedMetrics.includes(m) ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}>
                                        {m}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={trends}>
                                <defs>
                                    <linearGradient id="colorScreenings" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorReferrals" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Legend verticalAlign="top" height={36}/>
                                {selectedMetrics.includes('screenings') && <Area type="monotone" dataKey="screenings" stroke="#6366f1" fillOpacity={1} fill="url(#colorScreenings)" strokeWidth={3} name="Screenings" />}
                                {selectedMetrics.includes('referrals') && <Area type="monotone" dataKey="referrals" stroke="#ef4444" fillOpacity={1} fill="url(#colorReferrals)" strokeWidth={3} name="Referrals" />}
                                {selectedMetrics.includes('revenue') && <Area type="monotone" dataKey="revenue" stroke="#10b981" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={3} name="Revenue (₹)" />}
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {activeTab === 'Compliance' && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold text-gray-800 text-lg">School Compliance Rankings</h2>
                                <p className="text-xs text-gray-400">Based on screening coverage and follow-up rates</p>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50/50 border-b border-gray-100">
                                        {['Rank', 'School', 'Overall Score', 'Screening Rate', 'Doc Rate', 'Trend'].map(h => (
                                            <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {compliance.map(r => (
                                        <tr key={r.school} className="hover:bg-gray-50/80 transition group">
                                            <td className="px-6 py-4">
                                                <span className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center transition-colors ${r.rank === 1 ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-50' : r.rank === 2 ? 'bg-slate-100 text-slate-700' : 'bg-gray-50 text-gray-400 group-hover:bg-white'}`}>{r.rank}</span>
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-gray-700">{r.school}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex-1 bg-gray-100 rounded-full h-1.5 w-32 overflow-hidden">
                                                        <div className={`h-full rounded-full transition-all duration-500 ${r.score >= 90 ? 'bg-emerald-500' : r.score >= 75 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${r.score}%` }} />
                                                    </div>
                                                    <span className={`text-sm font-bold w-10 ${r.score >= 90 ? 'text-emerald-600' : r.score >= 75 ? 'text-amber-600' : 'text-rose-600'}`}>{r.score}%</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4"><span className={`font-bold px-2 py-1 rounded-lg text-xs ${r.screeningRate >= 85 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{r.screeningRate > 0 ? `${r.screeningRate}%` : 'N/A'}</span></td>
                                            <td className="px-6 py-4 font-bold text-gray-600">{r.docRate}%</td>
                                            <td className="px-6 py-4">
                                                {r.trend === 'up' ? <TrendingUp className="w-5 h-5 text-emerald-500" /> : r.trend === 'down' ? <TrendingDown className="w-5 h-5 text-rose-400" /> : <div className="h-1 w-4 bg-gray-200 rounded-full" />}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'Financial' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                            { label: 'Estimated Revenue', value: `₹${financials.reduce((acc, f) => acc + f.revenue, 0).toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50', delta: '+12% vs last month' },
                            { label: 'Operational Costs', value: `₹${financials.reduce((acc, f) => acc + f.expenses, 0).toLocaleString()}`, icon: TrendingDown, color: 'text-rose-600 bg-rose-50', delta: '45% of revenue' },
                            { label: 'Net Efficiency', value: '78%', icon: TrendingUp, color: 'text-indigo-600 bg-indigo-50', delta: 'Above industry avg' },
                        ].map(({ label, value, icon: Icon, color, delta }) => (
                            <div key={label} className={`${color} border border-white/80 rounded-2xl p-6 shadow-sm`}>
                                <div className="p-2 bg-white/50 rounded-lg w-fit mb-4">
                                    <Icon className="w-5 h-5" />
                                </div>
                                <p className="text-3xl font-bold">{value}</p>
                                <p className="text-sm font-bold opacity-80 mt-1">{label}</p>
                                <p className="text-xs opacity-60 mt-2">{delta}</p>
                            </div>
                        ))}
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <div className="mb-6">
                            <h2 className="font-semibold text-gray-800 text-lg">Revenue vs Expenses</h2>
                            <p className="text-xs text-gray-400">Projected financial performance based on operational volume</p>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={financials}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    cursor={{fill: '#f9fafb'}}
                                    formatter={(v: number | undefined) => v != null ? `₹${v.toLocaleString()}` : ''} 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Legend verticalAlign="top" height={36}/>
                                <Bar dataKey="revenue" fill="#10b981" name="Revenue" radius={[6, 6, 0, 0]} barSize={32} />
                                <Bar dataKey="expenses" fill="#f43f5e" name="Expenses" radius={[6, 6, 0, 0]} barSize={32} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {activeTab === 'Reports' && (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 space-y-8">
                    <div>
                        <h2 className="font-bold text-gray-800 text-xl">Custom Report Builder</h2>
                        <p className="text-sm text-gray-400 mt-1">Configure and generate detailed system reports</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest px-1">Report Type</label>
                            <select value={selectedReportType} onChange={e => setSelectedReportType(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all">
                                {reportTypes.map(r => <option key={r}>{r}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest px-1">School Filter</label>
                            <select className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all">
                                <option>All Schools</option>
                                {compliance.map(c => <option key={c.school}>{c.school}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest px-1">Date Range</label>
                            <input type="month" defaultValue="2026-03" className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest px-1">Export Format</label>
                            <select className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all">
                                <option>PDF Document</option><option>Excel Spreadsheet</option><option>CSV Data</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-50">
                        <button 
                            disabled={isGenerating}
                            onClick={handleGenerateReport}
                            className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                            {isGenerating ? 'Generating...' : 'Generate Report'}
                        </button>
                        <button 
                            onClick={handleDownloadSample}
                            className="px-8 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-2xl hover:bg-gray-50 transition active:scale-95 flex items-center gap-2"
                        >
                            <Download className="w-5 h-5" />Download Sample
                        </button>
                    </div>
                </div>
            )}

            {activeTab === 'Scheduled' && (
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-gray-800 text-xl">Scheduled Reports</h2>
                            <p className="text-sm text-gray-400 mt-1">Automated reporting configurations</p>
                        </div>
                        <button className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition shadow-md active:scale-95">+ New Schedule</button>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                        {[
                            { name: 'Monthly Compliance Summary', freq: 'Monthly — 1st', format: 'PDF', recipients: 3, next: '2026-04-01' },
                            { name: 'Weekly Screening Report', freq: 'Weekly — Monday', format: 'Excel', recipients: 5, next: '2026-03-30' },
                            { name: 'Quarterly Financial Report', freq: 'Quarterly', format: 'PDF', recipients: 2, next: '2026-04-01' },
                        ].map((r, i) => (
                            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-6 group hover:border-indigo-100 transition-colors">
                                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 flex-shrink-0 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                                    <Calendar className="w-6 h-6" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-gray-800 text-lg">{r.name}</p>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-xs font-semibold text-gray-400 bg-gray-50 px-2 py-0.5 rounded-lg">{r.freq}</span>
                                        <span className="text-xs font-semibold text-gray-400 bg-gray-50 px-2 py-0.5 rounded-lg">{r.format}</span>
                                        <span className="text-xs font-semibold text-gray-400">{r.recipients} recipients</span>
                                    </div>
                                </div>
                                <div className="text-right flex-shrink-0 px-6 border-r border-gray-100 hidden md:block">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Next run</p>
                                    <p className="text-sm font-bold text-indigo-600 mt-1">{r.next}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors">
                                        <FileText className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors">
                                        <AlertCircle className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
