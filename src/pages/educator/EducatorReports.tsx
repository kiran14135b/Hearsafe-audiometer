import { useState, useMemo } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, Printer, Calendar } from 'lucide-react';
import { subDays, format, isAfter, startOfDay, eachDayOfInterval, eachWeekOfInterval, endOfDay } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { useEducatorScreenings } from '../../hooks/educator/useEducatorScreenings';
import { useEducatorStudents } from '../../hooks/educator/useEducatorStudents';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const COLORS = {
    Normal: '#10b981',
    Mild: '#f59e0b',
    Moderate: '#f97316',
    Severe: '#ef4444',
    Profound: '#8b5cf6',
};

const TREND_DATA = [
    { week: 'Jan W1', normal: 12, mild: 3, moderate: 1, severe: 0, profound: 0 },
    { week: 'Jan W2', normal: 15, mild: 4, moderate: 2, severe: 1, profound: 0 },
    { week: 'Jan W3', normal: 18, mild: 3, moderate: 1, severe: 0, profound: 0 },
    { week: 'Jan W4', normal: 20, mild: 5, moderate: 2, severe: 1, profound: 0 },
    { week: 'Feb W1', normal: 22, mild: 4, moderate: 3, severe: 2, profound: 1 },
    { week: 'Feb W2', normal: 28, mild: 6, moderate: 2, severe: 1, profound: 0 },
    { week: 'Feb W3', normal: 32, mild: 5, moderate: 3, severe: 2, profound: 1 },
    { week: 'Feb W4', normal: 35, mild: 7, moderate: 4, severe: 2, profound: 1 },
];

export default function EducatorReports() {
    const { profile } = useAuth();
    const { data: screenings = [], isLoading } = useEducatorScreenings(profile?.school_id ?? null);
    const { data: students = [] } = useEducatorStudents(profile?.school_id ?? null);

    const [dateFrom, setDateFrom] = useState('2026-01-01');
    const [dateTo, setDateTo] = useState('2026-02-28');
    const [trendPeriod, setTrendPeriod] = useState<'7d' | '30d' | 'all'>('all');

    // Pie chart data
    const healthDistribution = useMemo(() => {
        const counts: Record<string, number> = { Normal: 0, Mild: 0, Moderate: 0, Severe: 0, Profound: 0 };
        screenings.forEach(s => {
            if (s.overall_status && counts[s.overall_status] !== undefined) counts[s.overall_status]++;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [screenings]);

    const activeHealthDistribution = useMemo(() => healthDistribution.filter(d => d.value > 0), [healthDistribution]);

    // Bar chart data (completion by class)
    const completionData = useMemo(() => {
        const classes = [...new Set(students.map(s => s.class))];
        return classes.map(cls => {
            const classStudents = students.filter(s => s.class === cls);
            const classStudentIds = classStudents.map(s => s.id);
            const classScreened = screenings.filter(s => classStudentIds.includes(s.student_id)).length;
            return {
                class: cls,
                students: classStudents.length,
                screened: classScreened,
                completion: classStudents.length > 0 ? Math.round((classScreened / classStudents.length) * 100) : 0,
            };
        });
    }, [students, screenings]);

    // Trend data based on selected filter
    const trendData = useMemo(() => {
        if (trendPeriod === 'all') return TREND_DATA;

        const days = trendPeriod === '7d' ? 7 : 30;
        const startDate = startOfDay(subDays(new Date(), days));
        const interval = trendPeriod === '7d' 
            ? eachDayOfInterval({ start: startDate, end: endOfDay(new Date()) })
            : eachWeekOfInterval({ start: startDate, end: endOfDay(new Date()) });

        return interval.map(date => {
            const periodScreenings = screenings.filter(s => {
                const screenDate = new Date(s.created_at);
                return trendPeriod === '7d' 
                    ? format(screenDate, 'MMM d') === format(date, 'MMM d')
                    : isAfter(screenDate, date) && isAfter(endOfDay(subDays(date, -7)), screenDate);
            });

            const counts = {
                Normal: 0, Mild: 0, Moderate: 0, Severe: 0, Profound: 0
            };
            periodScreenings.forEach(s => {
                if (s.overall_status && counts[s.overall_status as keyof typeof counts] !== undefined) {
                    counts[s.overall_status as keyof typeof counts]++;
                }
            });

            return {
                week: format(date, trendPeriod === '7d' ? 'EEE' : 'MMM d'),
                normal: counts.Normal,
                mild: counts.Mild,
                moderate: counts.Moderate,
                severe: counts.Severe,
                profound: counts.Profound
            };
        });
    }, [trendPeriod, screenings]);

    const exportCSV = () => {
        const headers = ['Student Name', 'Class', 'Status', 'Health Score', 'Screening Date', 'Notes'];
        const rows = screenings.map(s => [
            s.studentName, s.class, s.overall_status ?? 'Pending',
            s.health_score ?? '—',
            new Date(s.created_at).toLocaleDateString(),
            s.notes ?? ''
        ]);
        const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `hearsafe-report-${dateFrom}-to-${dateTo}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('CSV exported successfully!');
    };

    const printSummary = () => window.print();

    return (
        <div className="space-y-8 animate-in fade-in duration-500 print:bg-white">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Reports</h1>
                    <p className="mt-1 text-sm text-gray-500">Hearing health analysis and trends for your classes.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={exportCSV} className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-colors">
                        <Download className="h-4 w-4" /> Export CSV
                    </button>
                    <button onClick={printSummary} className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-colors">
                        <Printer className="h-4 w-4" /> Print Summary
                    </button>
                </div>
            </div>

            {/* Date Range */}
            <div className="flex flex-wrap items-center gap-3 print:hidden">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-600">Date Range:</span>
                <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white" />
                <span className="text-sm text-gray-400">to</span>
                <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white" />
            </div>

            {/* Printable Title */}
            <div className="hidden print:block text-center border-b pb-4 mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Class Hearing Health Summary</h1>
                <p className="text-gray-500 mt-1">HearSafe Educator Report · {dateFrom} to {dateTo}</p>
            </div>

            {/* Chart Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-base font-semibold text-gray-900 mb-6">Health Distribution</h2>
                    {isLoading ? (
                        <div className="h-64 animate-pulse bg-gray-100 rounded-lg" />
                    ) : healthDistribution.length === 0 ? (
                        <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No data available</div>
                    ) : (
                        <ResponsiveContainer width="100%" height={320}>
                            <PieChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }} style={{ outline: 'none' }}>
                                <Pie 
                                    data={activeHealthDistribution} 
                                    cx="50%" 
                                    cy="50%" 
                                    outerRadius={100} 
                                    innerRadius={50} 
                                    paddingAngle={5} 
                                    dataKey="value" 
                                    label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`} 
                                    labelLine={true}
                                >
                                    {activeHealthDistribution.map((entry) => (
                                        <Cell key={entry.name} fill={COLORS[entry.name as keyof typeof COLORS] ?? '#94a3b8'} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    formatter={(val) => [`${val} students`, '']} 
                                />
                                <Legend 
                                    verticalAlign="bottom" 
                                    height={50} 
                                    content={() => (
                                        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 pt-4">
                                            {healthDistribution.map((item) => (
                                                <div key={item.name} className="flex items-center gap-2">
                                                    <div 
                                                        className="h-2.5 w-2.5 rounded-full" 
                                                        style={{ backgroundColor: COLORS[item.name as keyof typeof COLORS] ?? '#94a3b8' }} 
                                                    />
                                                    <span className="text-[11px] font-semibold text-gray-600 uppercase tracking-tight">
                                                        {item.name} ({item.value})
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Bar Chart */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-base font-semibold text-gray-900 mb-6">Screening Completion by Class</h2>
                    {isLoading ? (
                        <div className="h-64 animate-pulse bg-gray-100 rounded-lg" />
                    ) : (
                        <ResponsiveContainer width="100%" height={320}>
                            <BarChart data={completionData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }} style={{ outline: 'none' }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                                <XAxis dataKey="class" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    cursor={{ fill: '#f9fafb' }}
                                    contentStyle={{ 
                                        borderRadius: '12px', 
                                        border: 'none', 
                                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                        backgroundColor: 'rgba(255, 255, 255, 0.95)'
                                    }}
                                    itemStyle={{ color: '#374151', fontSize: '13px' }}
                                />
                                <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px' }} />
                                <Bar dataKey="students" name="Total Students" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={32} />
                                <Bar dataKey="screened" name="Screened" fill="#10b981" radius={[4, 4, 0, 0]} barSize={32} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Line Chart */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <h2 className="text-base font-semibold text-gray-900">
                            {trendPeriod === '7d' ? 'Last 7 Days' : trendPeriod === '30d' ? 'Last 30 Days' : 'Monthly'} Hearing Trend
                        </h2>
                        <div className="flex rounded-lg bg-gray-50 p-1 ring-1 ring-gray-200">
                            {[
                                { id: '7d', label: 'Week' },
                                { id: '30d', label: 'Month' },
                                { id: 'all', label: 'Historical' }
                            ].map((period) => (
                                <button
                                    key={period.id}
                                    onClick={() => setTrendPeriod(period.id as any)}
                                    className={clsx(
                                        'px-3 py-1.5 text-xs font-semibold rounded-md transition-all',
                                        trendPeriod === period.id 
                                            ? 'bg-white text-emerald-600 shadow-sm ring-1 ring-gray-200' 
                                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                                    )}
                                >
                                    {period.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={320}>
                        <LineChart data={trendData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }} style={{ outline: 'none' }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                            <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Legend verticalAlign="top" align="right" iconType="circle" />
                            <Line type="monotone" dataKey="normal" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} name="Normal" />
                            <Line type="monotone" dataKey="mild" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} name="Mild" />
                            <Line type="monotone" dataKey="moderate" stroke="#f97316" strokeWidth={3} dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} name="Moderate" />
                            <Line type="monotone" dataKey="severe" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} name="Severe" />
                            <Line type="monotone" dataKey="profound" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} name="Profound" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Printable Summary Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                    <h2 className="text-base font-semibold text-gray-900">Class Health Summary</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Student</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Class</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Score</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase print:hidden">Notes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {screenings.map(s => (
                                <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-3 font-medium text-gray-900">{s.studentName}</td>
                                    <td className="px-4 py-3 text-gray-600">{s.class}</td>
                                    <td className="px-4 py-3">
                                        <span className="text-xs font-medium" style={{ color: COLORS[s.overall_status as keyof typeof COLORS] ?? '#6b7280' }}>
                                            {s.overall_status ?? 'Pending'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-gray-800">{s.health_score ?? '—'}</td>
                                    <td className="px-4 py-3 text-gray-500">{new Date(s.created_at).toLocaleDateString()}</td>
                                    <td className="px-4 py-3 text-gray-400 text-xs print:hidden">{s.notes ?? '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
