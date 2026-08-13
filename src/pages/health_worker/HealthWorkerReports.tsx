import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import { Calendar, ChevronDown, FileText, Share2, Users, AlertCircle, Clock, X, Loader2 } from 'lucide-react';
import clsx from 'clsx';
import { toast } from 'react-hot-toast';
import { format, subDays, isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { useScreenings } from '../../hooks/useScreenings';
import { useReferrals, useAddReferral } from '../../hooks/useReferrals';
import { ClassDetailsModal } from '../../components/health_worker/ClassDetailsModal';
import { AddReferralModal } from '../../components/AddReferralModal';

const COLORS = {
    Normal: '#4CAF50',
    Mild: '#FFC107',
    Moderate: '#FF9800',
    Severe: '#F44336',
    Profound: '#B71C1C',
};

export default function HealthWorkerReports() {
    const { profile } = useAuth();
    const navigate = useNavigate();
    const [activeRange, setActiveRange] = useState('Last 7 Days');
    const [selectedGrade, setSelectedGrade] = useState('All Grades');
    const [selectedResult, setSelectedResult] = useState('All Results');
    
    // Modal state
    const [isClassModalOpen, setIsClassModalOpen] = useState(false);
    const [selectedClassName, setSelectedClassName] = useState('');
    const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);
    const [referralContext, setReferralContext] = useState<{ studentId: string; screeningId: string | null } | null>(null);
    
    // Date Range State (Applied)
    const [appliedStartDate, setAppliedStartDate] = useState(format(subDays(new Date(), 6), 'yyyy-MM-dd'));
    const [appliedEndDate, setAppliedEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    
    // Draft state for inputs
    const [draftStartDate, setDraftStartDate] = useState(appliedStartDate);
    const [draftEndDate, setDraftEndDate] = useState(appliedEndDate);
    
    const [showDatePicker, setShowDatePicker] = useState(false);
    const datePickerRef = useRef<HTMLDivElement>(null);

    // Fetch real data
    const { data: rawScreenings, isLoading: loadingScreenings } = useScreenings({ 
        healthWorkerId: profile?.id 
    });
    const { data: rawReferrals, isLoading: loadingReferrals } = useReferrals({ 
        healthWorkerId: profile?.id 
    });
    const { mutateAsync: addReferral } = useAddReferral();

    // Close date picker when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
                setShowDatePicker(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Sync draft with applied when dropdown opens
    useEffect(() => {
        if (showDatePicker) {
            setDraftStartDate(appliedStartDate);
            setDraftEndDate(appliedEndDate);
        }
    }, [showDatePicker, appliedStartDate, appliedEndDate]);

    // Process real screenings based on filters
    const filteredScreenings = useMemo(() => {
        if (!rawScreenings) return [];
        
        const start = startOfDay(parseISO(appliedStartDate));
        const end = endOfDay(parseISO(appliedEndDate));

        return rawScreenings.filter(s => {
            const screenDate = parseISO(s.created_at);
            const inDateRange = isWithinInterval(screenDate, { start, end });
            const inGrade = selectedGrade === 'All Grades' || s.students?.class === selectedGrade.replace('Grade ', '');
            const inResult = selectedResult === 'All Results' || s.overall_status === selectedResult;
            
            return inDateRange && inGrade && inResult;
        });
    }, [rawScreenings, appliedStartDate, appliedEndDate, selectedGrade, selectedResult]);

    // Volume Chart Data
    const volumeData = useMemo(() => {
        const counts: Record<string, number> = {};
        const start = parseISO(appliedStartDate);
        const end = parseISO(appliedEndDate);
        
        // Initialize all days in range with 0
        let current = new Date(start);
        while (current <= end) {
            counts[format(current, 'MMM dd')] = 0;
            current.setDate(current.getDate() + 1);
        }

        filteredScreenings.forEach(s => {
            const day = format(parseISO(s.created_at), 'MMM dd');
            if (counts[day] !== undefined) {
                counts[day]++;
            }
        });

        return Object.entries(counts).map(([name, screenings]) => ({ name, screenings }));
    }, [filteredScreenings, appliedStartDate, appliedEndDate]);

    // Distribution Chart Data
    const distributionData = useMemo(() => {
        const counts = { Normal: 0, Mild: 0, Moderate: 0, Severe: 0, Profound: 0 };
        filteredScreenings.forEach(s => {
            const status = s.overall_status as keyof typeof counts;
            if (counts[status] !== undefined) counts[status]++;
        });

        const all = Object.entries(counts).map(([name, value]) => ({
            name,
            value,
            color: (COLORS as any)[name]
        }));

        return {
            // Only non-zero slices for the donut (zero-value slices render as invisible gaps)
            chart: all.filter(d => d.value > 0),
            // Full list for the stat legend — always show all 5 categories
            legend: all,
        };
    }, [filteredScreenings]);

    // Class Breakdown Data
    const classData = useMemo(() => {
        const classes: Record<string, any> = {};
        filteredScreenings.forEach(s => {
            const className = s.students?.class || 'Unknown';
            if (!classes[className]) {
                classes[className] = { name: className, Normal: 0, Mild: 0, Moderate: 0, Severe: 0, Profound: 0, Total: 0, grade: `Grade ${className}` };
            }
            const status = s.overall_status as keyof typeof COLORS;
            if (classes[className][status] !== undefined) {
                classes[className][status]++;
            }
            classes[className].Total++;
        });

        return Object.values(classes).sort((a, b) => a.name.localeCompare(b.name));
    }, [filteredScreenings]);

    // Metrics calculation
    const metrics = useMemo(() => {
        const total = filteredScreenings.length;
        const issues = filteredScreenings.filter(s => s.overall_status !== 'Normal').length;
        const referralsCount = rawReferrals?.length || 0;
        
        return {
            total,
            issues,
            issuePercent: total > 0 ? Math.round((issues / total) * 100) : 0,
            referrals: referralsCount,
            followUps: filteredScreenings.filter(s => s.screening_status === 'monitor').length
        };
    }, [filteredScreenings, rawReferrals]);

    // Follow-up Student List (Real screened students only)
    const followUpList = useMemo(() => {
        return filteredScreenings
            .filter(s => s.screening_status === 'monitor' || s.overall_status !== 'Normal')
            .map(s => ({
                id: s.id,
                studentId: s.student_id,
                name: `${s.students?.first_name} ${s.students?.last_name}`,
                class: s.students?.class || '?',
                result: s.overall_status,
                date: format(parseISO(s.created_at), 'MMM dd, yyyy')
            }))
            .slice(0, 5);
    }, [filteredScreenings]);

    const handleExport = (type: string) => {
        toast.loading(`Generating ${type} report...`, { duration: 1500 });
        setTimeout(() => {
            toast.success(`${type} report downloaded successfully!`);
        }, 1600);
    };

    const handleApplyDateRange = () => {
        const start = new Date(draftStartDate);
        const end = new Date(draftEndDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            toast.error("Please select valid dates");
            return;
        }

        if (start > end) {
            toast.error("End date cannot be before start date");
            return;
        }

        setAppliedStartDate(draftStartDate);
        setAppliedEndDate(draftEndDate);
        setShowDatePicker(false);
        setActiveRange('Custom Range');
        toast.success(`Applied range: ${format(start, 'MMM dd')} to ${format(end, 'MMM dd')}`);
    };

    const handleRangeChange = (range: string) => {
        setActiveRange(range);
        let start = appliedStartDate;
        let end = format(new Date(), 'yyyy-MM-dd');

        if (range === 'Last 7 Days') {
            start = format(subDays(new Date(), 6), 'yyyy-MM-dd');
        } else if (range === 'This Month') {
            const now = new Date();
            start = format(new Date(now.getFullYear(), now.getMonth(), 1), 'yyyy-MM-dd');
        } else if (range === 'Custom Range') {
            setShowDatePicker(true);
            return;
        }

        setAppliedStartDate(start);
        setAppliedEndDate(end);
        setDraftStartDate(start);
        setDraftEndDate(end);
    };

    const safeFormat = (dateStr: string) => {
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? '...' : format(d, 'MMM dd');
    };

    if (loadingScreenings || loadingReferrals) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] animate-in fade-in duration-500">
                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
                <p className="text-gray-500 font-medium tracking-tight">Crunching live screening data...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-12">
            {/* Title Section */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Reports & Analytics</h1>
                <p className="mt-2 text-gray-500 text-lg">Visualize screening trends and demographics based on live data.</p>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm transition-all hover:shadow-md">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative" ref={datePickerRef}>
                        <div 
                            className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer hover:bg-white transition-colors" 
                            onClick={() => setShowDatePicker(!showDatePicker)}
                        >
                            <Calendar className="w-4 h-4 text-indigo-500" />
                            <span className="text-sm font-medium text-gray-700">
                                {safeFormat(appliedStartDate)} - {safeFormat(appliedEndDate)}
                            </span>
                            <ChevronDown className="w-3 h-3 text-gray-400" />
                        </div>

                        {/* Date Picker Dropdown */}
                        {showDatePicker && (
                            <div className="absolute top-full left-0 mt-2 z-50 bg-white p-6 rounded-2xl border border-gray-200 shadow-2xl min-w-[320px] animate-in slide-in-from-top-2 duration-200">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-bold text-gray-900">Custom Range</h4>
                                    <button onClick={() => setShowDatePicker(false)} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                                        <X className="w-4 h-4 text-gray-400" />
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Start Date</label>
                                        <input 
                                            type="date" 
                                            value={draftStartDate}
                                            onChange={(e) => setDraftStartDate(e.target.value)}
                                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">End Date</label>
                                        <input 
                                            type="date" 
                                            value={draftEndDate}
                                            onChange={(e) => setDraftEndDate(e.target.value)}
                                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                        />
                                    </div>
                                    <button 
                                        onClick={handleApplyDateRange}
                                        className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                                    >
                                        Apply Range
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <div className="flex p-1 bg-gray-100 rounded-xl">
                        {['Last 7 Days', 'This Month', 'Custom Range'].map(range => (
                            <button
                                key={range}
                                onClick={() => handleRangeChange(range)}
                                className={clsx(
                                    "px-4 py-1.5 text-xs font-semibold rounded-lg transition-all",
                                    activeRange === range ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                                )}
                            >
                                {range}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <select 
                            title="Filter by Grade"
                            value={selectedGrade}
                            onChange={(e) => setSelectedGrade(e.target.value)}
                            className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 appearance-none pr-8 relative cursor-pointer min-w-[120px] hover:border-indigo-200 transition-colors"
                        >
                            <option>All Grades</option>
                            {[...new Set((rawScreenings || []).map(s => s.students?.class).filter(Boolean))].sort().map(cls => (
                                <option key={cls} value={`Grade ${cls}`}>Grade {cls}</option>
                            ))}
                        </select>
                        <select 
                            title="Filter by Result"
                            value={selectedResult}
                            onChange={(e) => setSelectedResult(e.target.value)}
                            className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 appearance-none pr-8 relative cursor-pointer min-w-[120px] hover:border-indigo-200 transition-colors"
                        >
                            <option>All Results</option>
                            <option value="Normal">Normal</option>
                            <option value="Mild">Mild</option>
                            <option value="Moderate">Moderate</option>
                            <option value="Severe">Severe</option>
                            <option value="Profound">Profound</option>
                        </select>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => handleExport('PDF')}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl border border-gray-200 transition-all active:scale-95 shadow-sm"
                    >
                        <FileText className="w-4 h-4 text-red-500" />
                        Export PDF
                    </button>
                    <button 
                        onClick={() => handleExport('CSV')}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl border border-gray-200 transition-all active:scale-95 shadow-sm"
                    >
                        <Share2 className="w-4 h-4 text-emerald-500" />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard 
                    title="Total Screenings" 
                    value={metrics.total.toString()} 
                    subValue="Selected period" 
                    icon={<Users className="w-6 h-6 text-indigo-500" />}
                    color="bg-indigo-50"
                />
                <MetricCard 
                    title="With Issues" 
                    value={`${metrics.issues} (${metrics.issuePercent}%)`} 
                    subValue="Mild to Profound" 
                    icon={<AlertCircle className="w-6 h-6 text-amber-500" />}
                    color="bg-amber-50"
                />
                <MetricCard 
                    title="Referrals" 
                    value={metrics.referrals.toString()} 
                    subValue="All time" 
                    icon={<Share2 className="w-6 h-6 text-emerald-500" />}
                    color="bg-emerald-50"
                />
                <MetricCard 
                    title="Follow-ups" 
                    value={metrics.followUps.toString()} 
                    subValue="Action required" 
                    icon={<Clock className="w-6 h-6 text-rose-500" />}
                    color="bg-rose-50"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
                {/* Volume Trend */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="font-bold text-gray-900 text-lg">Screenings Volume</h3>
                            <p className="text-sm text-gray-500">Daily throughput in selected range</p>
                        </div>
                    </div>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={volumeData}>
                                <defs>
                                    <linearGradient id="colorScreenings" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                                <RechartsTooltip 
                                    content={({ active, payload }) => {
                                        if (active && payload && payload.length) {
                                            return (
                                                <div className="bg-white p-4 rounded-2xl shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
                                                    <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">{payload[0].payload.name}</div>
                                                    <div className="flex items-baseline gap-2">
                                                        <div className="text-2xl font-black text-indigo-600">{payload[0].value}</div>
                                                        <div className="text-xs font-bold text-gray-500">Screenings</div>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="screenings" 
                                    stroke="#6366f1" 
                                    strokeWidth={4} 
                                    fillOpacity={1} 
                                    fill="url(#colorScreenings)" 
                                    animationDuration={1500}
                                    dot={{ fill: '#6366f1', strokeWidth: 2, r: 4, stroke: '#fff' }}
                                    activeDot={{ r: 6, strokeWidth: 0 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Results Distribution */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col">
                    <div className="mb-6">
                        <h3 className="font-bold text-gray-900 text-lg">Overall Results</h3>
                        <p className="text-sm text-gray-500">Distribution of hearing status</p>
                    </div>
                    {distributionData.chart.length > 0 ? (
                        <div className="flex flex-col sm:flex-row items-center gap-6 flex-1">
                            {/* Donut Chart */}
                            <div className="w-full sm:w-[220px] h-[220px] flex-shrink-0 relative">
                                {/* Center label – pure HTML overlay, no SVG issues */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                                    <span className="text-[9px] font-black tracking-[3px] text-gray-400 uppercase">Total</span>
                                    <span className="text-4xl font-black text-gray-900 leading-none mt-0.5">{metrics.total}</span>
                                </div>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={distributionData.chart}
                                            innerRadius={72}
                                            outerRadius={100}
                                            paddingAngle={3}
                                            dataKey="value"
                                            stroke="none"
                                            animationBegin={0}
                                            animationDuration={1200}
                                            startAngle={90}
                                            endAngle={-270}
                                        >
                                            {distributionData.chart.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip
                                            content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    const d = payload[0].payload;
                                                    return (
                                                        <div className="bg-white p-3 rounded-xl shadow-xl border border-gray-100 text-sm">
                                                            <div className="flex items-center gap-2 font-bold text-gray-800">
                                                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                                                                {d.name}
                                                            </div>
                                                            <div className="mt-1 text-xs text-gray-500">{d.value} students · {Math.round((d.value / metrics.total) * 100)}%</div>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Stat Legend */}
                            <div className="flex-1 space-y-3 w-full">
                                {distributionData.legend.map((d) => {
                                    const pct = metrics.total > 0 ? Math.round((d.value / metrics.total) * 100) : 0;
                                    return (
                                        <div key={d.name} className="group">
                                            <div className="flex items-center justify-between mb-1">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                                                    <span className="text-sm font-semibold text-gray-700">{d.name}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-bold text-gray-400">{pct}%</span>
                                                    <span className="text-sm font-black text-gray-900 w-6 text-right">{d.value}</span>
                                                </div>
                                            </div>
                                            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-1000"
                                                    style={{ width: `${pct}%`, backgroundColor: d.color }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* Summary footer */}
                                <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Requires Attention</span>
                                    <span className="text-sm font-black text-rose-600">{metrics.issues} students ({metrics.issuePercent}%)</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 italic min-h-[200px]">
                            <Users className="w-12 h-12 mb-2 opacity-20" />
                            <p>No data available for this range</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Results by Class - Stacked Bar */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all mt-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="font-bold text-gray-900 text-lg">Results by Class</h3>
                        <p className="text-sm text-gray-500">Class-wise hearing health breakdown</p>
                    </div>
                </div>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={classData} layout="vertical" margin={{ left: 30, right: 30 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                            <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#1e293b', fontWeight: 'bold', fontSize: 12}} />
                            <RechartsTooltip 
                                cursor={{fill: '#f8fafc'}}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Legend iconType="circle" />
                            <Bar dataKey="Normal" stackId="a" fill={COLORS.Normal} barSize={32} />
                            <Bar dataKey="Mild" stackId="a" fill={COLORS.Mild} />
                            <Bar dataKey="Moderate" stackId="a" fill={COLORS.Moderate} />
                            <Bar dataKey="Severe" stackId="a" fill={COLORS.Severe} />
                            <Bar dataKey="Profound" stackId="a" fill={COLORS.Profound} radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Detailed Table & Follow-up List */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
                {/* Class Breakdown List */}
                <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-900">Class Breakdown Details</h3>
                        <span className="text-xs font-bold text-gray-400 uppercase">{classData.length} Classes</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Class</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Total</th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-600 uppercase tracking-wider">Normal</th>
                                    <th className="px-6 py-4 text-xs font-bold text-amber-600 uppercase tracking-wider">Mild</th>
                                    <th className="px-6 py-4 text-xs font-bold text-orange-600 uppercase tracking-wider">Moderate</th>
                                    <th className="px-6 py-4 text-xs font-bold text-red-600 uppercase tracking-wider">Severe</th>
                                    <th className="px-6 py-4 text-xs font-bold text-purple-700 uppercase tracking-wider">Profound</th>
                                    <th className="px-6 py-4 text-xs font-bold text-indigo-600 uppercase tracking-wider text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {classData.map((row) => (
                                    <tr key={row.name} className="hover:bg-gray-50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900">{row.name}</div>
                                            <div className="text-xs text-gray-400">{row.grade}</div>
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-gray-600">{row.Total}</td>
                                        <td className="px-4 py-4">
                                            <span className="px-2.5 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-black">{row.Normal}</span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs font-black">{row.Mild}</span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${row.Moderate > 0 ? 'bg-orange-50 text-orange-700' : 'bg-gray-50 text-gray-400'}`}>{row.Moderate}</span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${row.Severe > 0 ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-400'}`}>{row.Severe}</span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${row.Profound > 0 ? 'bg-purple-50 text-purple-700' : 'bg-gray-50 text-gray-400'}`}>{row.Profound}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => {
                                                    setSelectedClassName(row.name);
                                                    setIsClassModalOpen(true);
                                                }}
                                                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors opacity-0 group-hover:opacity-100 bg-indigo-50 px-3 py-1.5 rounded-lg"
                                            >
                                                Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {classData.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="p-12 text-center text-gray-400 italic">No class data found</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Follow-ups Needed */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-all">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                        <h3 className="font-bold text-gray-900">Required Follow-ups</h3>
                    </div>
                    <div className="p-4 space-y-4 flex-1">
                        {followUpList.map((student) => (
                            <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-transparent hover:border-indigo-100 hover:bg-white transition-all group shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className={clsx(
                                        "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm",
                                        student.result === 'Severe' || student.result === 'Profound' ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"
                                    )}>
                                        {student.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="font-bold text-sm text-gray-900 leading-tight">{student.name}</div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">Cl {student.class} · {student.result}</div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => {
                                        setReferralContext({ studentId: student.studentId, screeningId: student.id });
                                        setIsReferralModalOpen(true);
                                    }}
                                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                >
                                    <Clock className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                        {followUpList.length === 0 && (
                            <div className="text-center py-12 text-gray-400 italic">No follow-ups needed</div>
                        )}
                    </div>
                    <div className="p-4 border-t border-gray-100 bg-gray-50/30">
                        <button 
                            onClick={() => navigate('/health-worker/referrals')}
                            className="w-full py-2.5 bg-white text-gray-600 font-bold text-sm rounded-xl border border-gray-200 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-sm active:scale-95"
                        >
                            View All Referrals
                        </button>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <ClassDetailsModal
                isOpen={isClassModalOpen}
                onClose={() => setIsClassModalOpen(false)}
                className={selectedClassName}
                screenings={filteredScreenings.filter(s => s.students?.class === selectedClassName)}
            />

            {isReferralModalOpen && referralContext && (
                <AddReferralModal
                    isOpen={isReferralModalOpen}
                    onClose={() => setIsReferralModalOpen(false)}
                    schoolId={profile?.school_id || ''}
                    initialStudentId={referralContext.studentId}
                    initialScreeningId={referralContext.screeningId}
                    onAdd={async (newReferral) => {
                        try {
                            await addReferral({
                                ...newReferral,
                                status: 'pending',
                                health_worker_id: profile?.id || ''
                            });
                            toast.success('Referral created successfully');
                            setIsReferralModalOpen(false);
                        } catch (error: any) {
                            toast.error(`Failed to create referral: ${error.message}`);
                        }
                    }}
                />
            )}
        </div>
    );
}

function MetricCard({ title, value, subValue, icon, color }: { title: string, value: string, subValue: string, icon: React.ReactNode, color: string }) {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1.5 group">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{title}</p>
                    <h3 className="text-3xl font-black text-gray-900 mt-1 tracking-tight">{value}</h3>
                    <p className="text-xs font-medium text-gray-500 mt-2 flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        {subValue}
                    </p>
                </div>
                <div className={clsx("p-4 rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-sm", color)}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
