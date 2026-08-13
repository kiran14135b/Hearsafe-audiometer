import { useState, useMemo } from 'react';
import { Filter, AlertTriangle, CheckCircle, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useEducatorScreenings } from '../../hooks/educator/useEducatorScreenings';
import { StatusBadge } from '../../components/educator/StatusBadge';
import { HealthScoreGauge } from '../../components/educator/HealthScoreGauge';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns';
import clsx from 'clsx';

const CLASS_OPTIONS = ['4A', '4B', '5A', '5B'];
const STATUS_OPTIONS = ['Normal', 'Mild', 'Moderate', 'Severe'];

const FOLLOW_UP_REASONS: Record<string, string> = {
    refer: 'Clinical referral required',
    monitor: 'Monitor — re-screen in 4 weeks',
};

export default function EducatorScreenings() {
    const { profile } = useAuth();
    const [filterClass, setFilterClass] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [currentMonth, setCurrentMonth] = useState(new Date(2026, 1, 1)); // Feb 2026
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const { data: screenings = [], isLoading } = useEducatorScreenings(profile?.school_id ?? null, {
        class: filterClass || undefined,
        status: filterStatus || undefined,
    });

    const followUps = useMemo(() => screenings.filter(s => s.followUpNeeded), [screenings]);

    const classSummary = useMemo(() => {
        const classes = [...new Set(screenings.map(s => s.class))]
            .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
        return classes.map(cls => {
            const classScreenings = screenings.filter(s => s.class === cls);
            return {
                class: cls,
                total: classScreenings.length,
                normal: classScreenings.filter(s => s.overall_status === 'Normal').length,
                mild: classScreenings.filter(s => s.overall_status === 'Mild').length,
                moderate: classScreenings.filter(s => s.overall_status === 'Moderate').length,
                severe: classScreenings.filter(s => s.overall_status === 'Severe' || s.overall_status === 'Profound').length,
            };
        });
    }, [screenings]);

    // Calendar
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startDow = getDay(monthStart);

    const screeningsByDay = useMemo(() => {
        const map = new Map<string, typeof screenings>();
        screenings.forEach(s => {
            const dateKey = s.created_at.split('T')[0];
            if (!map.has(dateKey)) map.set(dateKey, []);
            map.get(dateKey)!.push(s);
        });
        return map;
    }, [screenings]);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">Screenings</h1>
                <p className="mt-1 text-sm text-gray-500">Track scheduled and completed hearing screenings for your classes.</p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                <Filter className="h-4 w-4 text-gray-400" />
                <select value={filterClass} onChange={e => setFilterClass(e.target.value)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="">All Classes</option>
                    {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="">All Statuses</option>
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {(filterClass || filterStatus) && (
                    <button onClick={() => { setFilterClass(''); setFilterStatus(''); }}
                        className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
                        <X className="h-3.5 w-3.5" /> Clear filters
                    </button>
                )}
            </div>

            {/* Calendar + Summary Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Calendar */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-semibold text-gray-900">
                            {format(currentMonth, 'MMMM yyyy')}
                        </h2>
                        <div className="flex gap-1">
                            <button onClick={() => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() - 1))}
                                className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500">
                                <ChevronDown className="h-4 w-4 rotate-90" />
                            </button>
                            <button onClick={() => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() + 1))}
                                className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500">
                                <ChevronDown className="h-4 w-4 -rotate-90" />
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-400 mb-2">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: startDow }).map((_, i) => <div key={`empty-${i}`} />)}
                        {days.map(day => {
                            const dateKey = format(day, 'yyyy-MM-dd');
                            const dayScreenings = screeningsByDay.get(dateKey) ?? [];
                            const hasSevere = dayScreenings.some(s => s.overall_status === 'Severe' || s.overall_status === 'Profound');
                            const hasModerate = dayScreenings.some(s => s.overall_status === 'Moderate');

                            return (
                                <div key={dateKey}
                                    className={clsx(
                                        'aspect-square rounded-lg flex flex-col items-center justify-center text-sm transition-all cursor-pointer relative',
                                        dayScreenings.length > 0 ? 'hover:opacity-80' : 'hover:bg-gray-50',
                                        hasSevere ? 'bg-red-100 text-red-700 font-bold' :
                                            hasModerate ? 'bg-orange-100 text-orange-700 font-bold' :
                                                dayScreenings.length > 0 ? 'bg-emerald-100 text-emerald-700 font-semibold' : 'text-gray-600'
                                    )}>
                                    <span>{format(day, 'd')}</span>
                                    {dayScreenings.length > 0 && (
                                        <span className="text-[9px] font-bold opacity-70">{dayScreenings.length}</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    {/* Legend */}
                    <div className="mt-4 flex flex-wrap gap-3 text-xs text-gray-500">
                        {[
                            { label: 'Normal/Mild', color: 'bg-emerald-200' },
                            { label: 'Moderate', color: 'bg-orange-200' },
                            { label: 'Severe', color: 'bg-red-200' },
                        ].map(l => (
                            <span key={l.label} className="flex items-center gap-1.5">
                                <span className={`h-2.5 w-2.5 rounded ${l.color}`} />
                                {l.label}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Class Summary */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                    <h2 className="text-base font-semibold text-gray-900 mb-4">Results by Class</h2>
                    <div className="space-y-4">
                        {classSummary.map(cls => (
                            <div key={cls.class}>
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-sm font-semibold text-gray-700">{cls.class}</span>
                                    <span className="text-xs text-gray-400">{cls.total} screened</span>
                                </div>
                                <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
                                    {cls.total === 0 ? <div className="w-full bg-gray-100 rounded-full" /> : <>
                                        {cls.normal > 0 && <div className="bg-emerald-500 rounded-full" style={{ width: `${(cls.normal / cls.total) * 100}%` }} />}
                                        {cls.mild > 0 && <div className="bg-yellow-400 rounded-full" style={{ width: `${(cls.mild / cls.total) * 100}%` }} />}
                                        {cls.moderate > 0 && <div className="bg-orange-500 rounded-full" style={{ width: `${(cls.moderate / cls.total) * 100}%` }} />}
                                        {cls.severe > 0 && <div className="bg-red-500 rounded-full" style={{ width: `${(cls.severe / cls.total) * 100}%` }} />}
                                    </>}
                                </div>
                                <div className="mt-1 flex flex-wrap gap-x-2 text-xs text-gray-400">
                                    <span>✅ {cls.normal}</span><span>🟡 {cls.mild}</span>
                                    <span>🟠 {cls.moderate}</span><span>🔴 {cls.severe}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Individual Screening Results */}
            <div>
                <h2 className="text-base font-semibold text-gray-900 mb-4">All Screening Results</h2>
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    {isLoading ? (
                        <div className="p-8 text-center text-sm text-gray-400">Loading screenings...</div>
                    ) : screenings.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-400">No screening data available.</div>
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {screenings.map(sc => (
                                <div key={sc.id}>
                                    <div
                                        className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors cursor-pointer"
                                        onClick={() => setExpandedId(expandedId === sc.id ? null : sc.id)}
                                    >
                                        <div className="h-9 w-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 text-xs font-bold flex-shrink-0">
                                            {sc.studentName.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-900">{sc.studentName}</p>
                                            <p className="text-xs text-gray-400">Class {sc.class} · {format(new Date(sc.created_at), 'MMM d, yyyy')}</p>
                                        </div>
                                        <StatusBadge status={sc.overall_status} />
                                        <span className={clsx('text-sm font-bold',
                                            (sc.health_score ?? 0) >= 80 ? 'text-emerald-600' :
                                                (sc.health_score ?? 0) >= 60 ? 'text-amber-600' : 'text-red-600'
                                        )}>
                                            {sc.health_score ?? '—'}
                                        </span>
                                        {expandedId === sc.id
                                            ? <ChevronUp className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                            : <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                        }
                                    </div>

                                    {expandedId === sc.id && (
                                        <div className="px-6 pb-5 bg-gray-50/60 border-t border-gray-100">
                                            <div className="flex items-center gap-8 pt-4">
                                                <HealthScoreGauge score={sc.health_score} size="md" />
                                                <div className="flex-1 space-y-2">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-gray-500 w-28">Screening Status</span>
                                                        <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full',
                                                            sc.screening_status === 'pass' ? 'bg-emerald-50 text-emerald-700' :
                                                                sc.screening_status === 'refer' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                                                        )}>
                                                            {sc.screening_status?.toUpperCase() ?? '—'}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-start gap-2">
                                                        <span className="text-xs text-gray-500 w-28">Notes</span>
                                                        <span className="text-xs text-gray-700">{sc.notes ?? 'No notes recorded.'}</span>
                                                    </div>
                                                    {sc.followUpNeeded && (
                                                        <div className="flex items-center gap-2 mt-2 p-2 bg-amber-50 rounded-lg border border-amber-100">
                                                            <AlertTriangle className="h-3.5 w-3.5 text-amber-600 flex-shrink-0" />
                                                            <span className="text-xs text-amber-700">{FOLLOW_UP_REASONS[sc.screening_status ?? ''] ?? 'Follow-up required'}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Follow-up Tracking */}
            <div>
                <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Follow-up Required ({followUps.length})
                </h2>
                {followUps.length === 0 ? (
                    <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-sm text-emerald-700">
                        <CheckCircle className="h-5 w-5" />
                        All students are up to date — no follow-ups needed!
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-amber-100 shadow-sm overflow-hidden">
                        <div className="divide-y divide-gray-50">
                            {followUps.map(sc => (
                                <div key={sc.id} className="flex items-center gap-4 px-6 py-4">
                                    <div className={clsx('h-2 w-2 rounded-full flex-shrink-0',
                                        sc.overall_status === 'Severe' || sc.overall_status === 'Profound' ? 'bg-red-500' :
                                            sc.overall_status === 'Moderate' ? 'bg-orange-500' : 'bg-yellow-400'
                                    )} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-gray-800">{sc.studentName}</p>
                                        <p className="text-xs text-gray-400">Class {sc.class} · {FOLLOW_UP_REASONS[sc.screening_status ?? ''] ?? 'Follow-up needed'}</p>
                                    </div>
                                    <StatusBadge status={sc.overall_status} />
                                    <button className="text-xs font-medium text-emerald-600 hover:text-emerald-700 px-2 py-1 rounded-md hover:bg-emerald-50 transition-colors">
                                        Schedule
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
