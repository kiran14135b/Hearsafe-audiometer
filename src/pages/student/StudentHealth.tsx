import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';
import { Award, Volume2, Loader2, RefreshCw, Plus } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useStudentProfile } from '../../hooks/student/useStudentProfile';
import toast from 'react-hot-toast';

const FREQUENCIES = [500, 1000, 2000, 4000, 8000];
const FREQ_LABELS: Record<number, string> = { 500: '500Hz', 1000: '1kHz', 2000: '2kHz', 4000: '4kHz', 8000: '8kHz' };

const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const STATUS_CONFIG = {
    Normal:             { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', emoji: '✅' },
    Mild:               { color: 'bg-amber-100 text-amber-700 border-amber-200',       emoji: '⚠️' },
    Moderate:           { color: 'bg-orange-100 text-orange-700 border-orange-200',    emoji: '⚠️' },
    'Moderately Severe':{ color: 'bg-red-100 text-red-700 border-red-200',             emoji: '🚨' },
    Severe:             { color: 'bg-red-200 text-red-800 border-red-300',             emoji: '🚨' },
    Profound:           { color: 'bg-purple-100 text-purple-700 border-purple-200',    emoji: '🔴' },
};

function AudiogramChart({ leftEar, rightEar }: { leftEar: Record<string, number>, rightEar: Record<string, number> }) {
    const data = FREQUENCIES.map(f => ({
        freq: FREQ_LABELS[f],
        left:  leftEar[f]  ?? leftEar[String(f)]  ?? null,
        right: rightEar[f] ?? rightEar[String(f)] ?? null,
        normal: 25,
    }));

    const hasData = data.some(d => d.left !== null || d.right !== null);
    if (!hasData) return <p className="text-xs text-gray-400 italic text-center mt-3">No audiogram data for this screening.</p>;

    return (
        <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2 font-medium">Audiogram — lower values = better hearing (normal &lt; 25 dB HL)</p>
            <ResponsiveContainer width="100%" height={180}>
                <LineChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="freq" tick={{ fontSize: 10 }} />
                    <YAxis reversed domain={[-10, 80]} tick={{ fontSize: 10 }} label={{ value: 'dB HL', angle: -90, position: 'insideLeft', style: { fontSize: 10 } }} />
                    <Tooltip formatter={(v) => [`${v} dB`, '']} />
                    <Line type="monotone" dataKey="normal" stroke="#d1d5db" strokeDasharray="5 5" strokeWidth={1.5} dot={false} name="Normal Limit" />
                    <Line type="monotone" dataKey="left"   stroke="#6366f1" strokeWidth={2.5} dot={{ r: 5, fill: '#6366f1' }} name="Left Ear"  connectNulls />
                    <Line type="monotone" dataKey="right"  stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 5, fill: '#f43f5e' }} name="Right Ear" connectNulls />
                </LineChart>
            </ResponsiveContainer>
            <div className="flex gap-4 justify-center mt-2 text-xs text-gray-500">
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-indigo-500 inline-block" /> Left Ear</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-rose-500 inline-block" /> Right Ear</span>
                <span className="flex items-center gap-1.5"><span className="h-px w-4 border-t border-dashed border-gray-400 inline-block" /> Normal Limit</span>
            </div>
        </div>
    );
}

// Demo screening records for students who have no real screenings yet
const buildDemoScreenings = (studentId: string) => [
    {
        student_id: studentId,
        left_ear_results:  { '500': 15, '1000': 20, '2000': 20, '4000': 25, '8000': 30 },
        right_ear_results: { '500': 20, '1000': 20, '2000': 25, '4000': 25, '8000': 35 },
        overall_status: 'Normal',
        health_score: 88,
        reliability_score: 95,
        classification: 'Normal',
        screening_status: 'pass',
        notes: 'Demo screening — hearing within normal range. Great job protecting your ears! 🎉',
    },
    {
        student_id: studentId,
        left_ear_results:  { '500': 10, '1000': 15, '2000': 20, '4000': 20, '8000': 25 },
        right_ear_results: { '500': 15, '1000': 15, '2000': 20, '4000': 20, '8000': 25 },
        overall_status: 'Normal',
        health_score: 94,
        reliability_score: 98,
        classification: 'Normal',
        screening_status: 'pass',
        notes: 'Demo screening — excellent hearing! Keep up the good habits.',
    },
];

export default function StudentHealth() {
    const [expanded, setExpanded] = useState<string | null>(null);
    const queryClient = useQueryClient();

    const { data: studentData, isLoading: studentLoading } = useStudentProfile();

    // Fetch screenings — always fresh so health-worker saves show immediately
    const { data: screenings, isLoading: screeningsLoading, error: screeningsError, refetch, isFetching } = useQuery({
        queryKey: ['studentScreenings', studentData?.id],
        queryFn: async () => {
            if (!studentData?.id) return [] as any[];
            const { data, error } = await (supabase as any)
                .from('screenings')
                .select('*')
                .eq('student_id', studentData.id)
                .order('created_at', { ascending: false });
            if (error) throw error;
            return (data || []) as any[];
        },
        enabled: !!studentData?.id,
        staleTime: 0,           // always re-fetch so health worker saves appear immediately
        refetchOnMount: true,
        refetchOnWindowFocus: true,
    });

    // Auto-expand latest screening — in useEffect, NOT during render
    useEffect(() => {
        if (screenings && screenings.length > 0 && !expanded) {
            setExpanded(screenings[0].id);
        }
    }, [screenings]);

    // Mutation to insert demo screenings
    const seedMutation = useMutation({
        mutationFn: async () => {
            if (!studentData?.id) throw new Error('Student not ready');
            const demos = buildDemoScreenings(studentData.id);
            for (const demo of demos) {
                const { error } = await (supabase as any).from('screenings').insert(demo);
                if (error) throw error;
                // small gap so created_at timestamps differ
                await new Promise(r => setTimeout(r, 100));
            }
        },
        onSuccess: () => {
            toast.success('Demo screenings added! 🎉');
            queryClient.invalidateQueries({ queryKey: ['studentScreenings'] });
            queryClient.invalidateQueries({ queryKey: ['playerAllProgress'] });
        },
        onError: (e: any) => {
            toast.error(e?.message || 'Failed to seed demo data');
        },
    });

    // Trend chart from real DB data
    const trendData = (screenings || []).slice().reverse().map((s: any) => ({
        date: formatDate(s.created_at),
        score: Math.round(Number(s.health_score) || 0),
        classAvg: 78,
    }));

    // Radar data — computed from most recent screening if available
    const latest = screenings?.[0];
    const leftEarRaw  = (latest?.left_ear_results  as any) || {};
    const rightEarRaw = (latest?.right_ear_results as any) || {};
    const avgLeft  = FREQUENCIES.reduce((s, f) => s + (leftEarRaw[f]  ?? leftEarRaw[String(f)]  ?? 30), 0) / FREQUENCIES.length;
    const avgRight = FREQUENCIES.reduce((s, f) => s + (rightEarRaw[f] ?? rightEarRaw[String(f)] ?? 30), 0) / FREQUENCIES.length;
    const score500  = 100 - Math.min(100, ((leftEarRaw['500']  || 30) / 80) * 100);
    const score1000 = 100 - Math.min(100, ((leftEarRaw['1000'] || 30) / 80) * 100);
    const score4000 = 100 - Math.min(100, ((leftEarRaw['4000'] || 30) / 80) * 100);

    const radarData = screenings?.length ? [
        { subject: 'Low Freq',  A: Math.round(score500),  B: 85, fullMark: 100 },
        { subject: 'Mid Freq',  A: Math.round(score1000), B: 78, fullMark: 100 },
        { subject: 'High Freq', A: Math.round(score4000), B: 75, fullMark: 100 },
        { subject: 'Left Ear',  A: Math.round(100 - Math.min(100, (avgLeft  / 80) * 100)), B: 80, fullMark: 100 },
        { subject: 'Right Ear', A: Math.round(100 - Math.min(100, (avgRight / 80) * 100)), B: 80, fullMark: 100 },
    ] : [
        { subject: 'Low Freq', A: 0, B: 85, fullMark: 100 },
        { subject: 'Mid Freq', A: 0, B: 78, fullMark: 100 },
        { subject: 'High Freq',A: 0, B: 75, fullMark: 100 },
        { subject: 'Left Ear', A: 0, B: 80, fullMark: 100 },
        { subject: 'Right Ear',A: 0, B: 80, fullMark: 100 },
    ];

    if (studentLoading || screeningsLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 text-violet-500 animate-spin" />
            </div>
        );
    }

    if (screeningsError) {
        return (
            <div className="flex h-64 flex-col items-center justify-center gap-3 bg-red-50 rounded-2xl text-red-600">
                <RefreshCw className="h-8 w-8 text-red-400" />
                <p className="text-sm font-medium">Failed to load screenings.</p>
                <button onClick={() => refetch()} className="px-4 py-2 bg-red-500 text-white rounded-xl text-xs font-bold hover:bg-red-600">
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">💙 My Hearing Health</h1>
                    <p className="text-sm text-gray-500 mt-1">Track your hearing journey and improve over time.</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Refresh button — always visible so student can pull fresh data after a screening */}
                    <motion.button
                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-600 rounded-xl text-xs font-semibold shadow-sm hover:bg-gray-50 disabled:opacity-50 transition"
                        title="Refresh screening data"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin text-violet-500' : ''}`} />
                        {isFetching ? 'Refreshing…' : 'Refresh'}
                    </motion.button>
                    {(!screenings || screenings.length === 0) && (
                        <motion.button
                            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                            onClick={() => seedMutation.mutate()}
                            disabled={seedMutation.isPending}
                            className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-violet-700 disabled:opacity-60"
                        >
                            {seedMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                            Load Demo
                        </motion.button>
                    )}
                </div>
            </motion.div>

            {/* Summary stats */}
            {screenings && screenings.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {[
                        { label: 'Screenings', value: screenings.length, emoji: '📋', gradient: 'from-blue-500 to-indigo-600', icon: 'bg-blue-50 text-blue-700 border-blue-100' },
                        { label: 'Latest Score', value: `${Math.round(Number(screenings[0].health_score) || 0)}/100`, emoji: '💙', gradient: 'from-pink-500 to-rose-600', icon: 'bg-pink-50 text-pink-700 border-pink-100' },
                        { label: 'Status', value: screenings[0].overall_status || 'Normal', emoji: STATUS_CONFIG[screenings[0].overall_status as keyof typeof STATUS_CONFIG]?.emoji || '✅', gradient: 'from-emerald-400 to-teal-500', icon: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
                    ].map((stat) => (
                        <div key={stat.label} className="relative overflow-hidden rounded-2xl bg-white p-5 border border-gray-100 shadow-sm">
                            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.gradient}`} />
                            <div className="flex items-start justify-between">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm border ${stat.icon}`}>
                                    {stat.emoji}
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-gray-800 mt-3">{stat.value}</p>
                            <p className="text-xs font-semibold text-gray-400 mt-0.5 uppercase tracking-wider">{stat.label}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Trend + Radar row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-6 flex flex-wrap items-center justify-between">
                        Health Score Trend
                        <span className="text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-1 rounded-lg">Class Avg: 78</span>
                    </h3>
                    {trendData.length === 0 ? (
                        <div className="h-48 flex flex-col items-center justify-center gap-3 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                            <span className="text-4xl text-gray-300">📊</span>
                            <p className="text-sm font-medium text-gray-500">No data found</p>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} dy={10} />
                                <YAxis domain={[40, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} dx={-10} />
                                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} name="My Score" />
                                <Line type="monotone" dataKey="classAvg" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" dot={false} name="Class Avg" />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col">
                    <h3 className="text-sm font-semibold text-gray-900 mb-2">Radar Analysis</h3>
                    <p className="text-xs text-gray-400 mb-4">Compared to class average</p>
                    <div className="flex-1 min-h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={radarData} margin={{ top: 0, right: 15, bottom: 0, left: 15 }}>
                                <PolarGrid stroke="#f1f5f9" />
                                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: '#64748b' }} />
                                <Radar name="Me"  dataKey="A" stroke="#4f46e5" strokeWidth={2} fill="#4f46e5" fillOpacity={0.3} />
                                <Radar name="Avg" dataKey="B" stroke="#94a3b8" strokeWidth={2} fill="#94a3b8" fillOpacity={0.1} strokeDasharray="4 4" />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Screening cards grid */}
            <div>
                <h2 className="text-sm flex items-center justify-between font-semibold text-gray-900 mb-4">
                    Screening History
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {!screenings || screenings.length === 0 ? (
                        <div className="col-span-3 text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200 shadow-sm">
                            <Volume2 className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500 font-medium">No screenings yet</p>
                        </div>
                    ) : (
                        screenings.map((s: any) => {
                            const statusKey = (s.overall_status || 'Normal') as keyof typeof STATUS_CONFIG;
                            const cfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG['Normal'];
                            const isExpanded = expanded === s.id;
                            return (
                                <button
                                    key={s.id}
                                    onClick={() => setExpanded(isExpanded ? null : s.id)}
                                    className={`w-full text-left bg-white border rounded-2xl p-5 transition-all duration-200 
                                        ${isExpanded ? 'border-indigo-400 ring-2 ring-indigo-50 shadow-md' : 'border-gray-100 hover:border-gray-200 shadow-sm hover:shadow-md'}`}
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <p className="text-xs text-gray-500 font-medium">{formatDate(s.created_at)}</p>
                                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cfg.color}`}>
                                            {statusKey}
                                        </span>
                                    </div>
                                    <div className="flex items-end gap-1 mb-1">
                                        <span className="text-3xl font-bold text-gray-900 leading-none">{Math.round(Number(s.health_score) || 0)}</span>
                                        <span className="text-sm text-gray-400 mb-0.5">/100</span>
                                    </div>
                                    <div className="mt-4 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${Number(s.health_score) >= 80 ? 'bg-emerald-500' : Number(s.health_score) >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                                            style={{ width: `${Math.round(Number(s.health_score) || 0)}%` }}
                                        />
                                    </div>
                                    <p className={`text-xs font-medium mt-4 flex justify-between items-center transition-colors ${isExpanded ? 'text-indigo-600' : 'text-gray-400 hover:text-indigo-500'}`}>
                                        {isExpanded ? 'Hide Details' : 'View Details'}
                                        <span className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
                                    </p>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Expanded screening detail */}
            <AnimatePresence>
                {expanded !== null && (screenings?.length ?? 0) > 0 && (() => {
                    const s = (screenings as any[]).find((x: any) => x.id === expanded);
                    if (!s) return null;
                    const statusKey = (s.overall_status || 'Normal') as keyof typeof STATUS_CONFIG;
                    const cfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG['Normal'];
                    const leftResults  = (s.left_ear_results  as any) || {};
                    const rightResults = (s.right_ear_results as any) || {};

                    return (
                        <motion.div
                            key={expanded}
                            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                        >
                            <div className="p-6 md:p-8">
                                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-sm border ${cfg.color}`}>
                                            {cfg.emoji}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">Screening on {formatDate(s.created_at)}</h3>
                                            <span className={`mt-1 inline-block text-xs font-semibold px-2 py-0.5 rounded border ${cfg.color}`}>{statusKey}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-baseline gap-1 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                                        <span className="text-3xl font-bold text-indigo-600">{Math.round(Number(s.health_score) || 0)}</span>
                                        <span className="text-xs text-gray-500">/ 100 Score</span>
                                    </div>
                                </div>

                                {/* Screening status pills */}
                                <div className="flex flex-wrap gap-2 mb-5">
                                    {s.screening_status && (
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${s.screening_status === 'pass' ? 'bg-emerald-50 text-emerald-700' : s.screening_status === 'monitor' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                                            {s.screening_status === 'pass' ? '✅ Pass' : s.screening_status === 'monitor' ? '⚠️ Monitor' : '🚨 Refer'}
                                        </span>
                                    )}
                                    {s.reliability_score && (
                                        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700">
                                            🎯 Reliability: {s.reliability_score}%
                                        </span>
                                    )}
                                </div>

                                {/* Ear data */}
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    {(['leftEar', 'rightEar'] as const).map((ear) => {
                                        const resultsObj = ear === 'leftEar' ? leftResults : rightResults;
                                        const hasResult = Object.keys(resultsObj).length > 0;
                                        return (
                                            <div key={ear} className={`rounded-xl p-4 ${ear === 'leftEar' ? 'bg-indigo-50 border border-indigo-100' : 'bg-rose-50 border border-rose-100'}`}>
                                                <div className="flex items-center gap-2 mb-3">
                                                    <Volume2 className={`h-4 w-4 ${ear === 'leftEar' ? 'text-indigo-600' : 'text-rose-600'}`} />
                                                    <p className={`text-xs font-semibold ${ear === 'leftEar' ? 'text-indigo-700' : 'text-rose-700'}`}>
                                                        {ear === 'leftEar' ? 'Left Ear' : 'Right Ear'}
                                                    </p>
                                                </div>
                                                {!hasResult ? (
                                                    <p className="text-xs text-gray-400 italic">No data recorded</p>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {FREQUENCIES.map(f => {
                                                            const fValue = resultsObj[f] ?? resultsObj[String(f)] ?? 0;
                                                            const isNormal = fValue <= 25;
                                                            return (
                                                                <div key={f} className="flex items-center justify-between">
                                                                    <span className="text-xs text-gray-600 w-12">{FREQ_LABELS[f]}</span>
                                                                    <div className="flex items-center gap-2 flex-1 ml-2">
                                                                        <div className="flex-1 h-1.5 bg-white rounded-full overflow-hidden">
                                                                            <div
                                                                                className={`h-full rounded-full transition-all ${isNormal ? 'bg-emerald-500' : fValue <= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                                                                                style={{ width: `${Math.min(100, (fValue / 80) * 100)}%` }}
                                                                            />
                                                                        </div>
                                                                        <span className="text-xs font-semibold text-gray-700 w-12 text-right">{fValue} dB</span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Audiogram */}
                                <AudiogramChart leftEar={leftResults} rightEar={rightResults} />

                                {/* Notes + Recommendations */}
                                <div className="space-y-3 mt-6">
                                    {s.notes && (
                                        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex gap-3">
                                            <Award className="h-5 w-5 text-gray-400 mt-0.5" />
                                            <div>
                                                <p className="text-xs font-semibold text-gray-500 mb-1">Health Worker Notes</p>
                                                <p className="text-sm text-gray-800">{s.notes}</p>
                                            </div>
                                        </div>
                                    )}
                                    {s.recommendations && (
                                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                                            <div className="mt-0.5 text-blue-500 flex-shrink-0 text-xl">💡</div>
                                            <div>
                                                <p className="text-xs font-semibold text-blue-600 mb-1">Recommendations</p>
                                                <p className="text-sm text-blue-800">{s.recommendations}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    );
                })()}
            </AnimatePresence>

            {/* Fun fact */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 text-center shadow-sm relative overflow-hidden mt-8"
            >
                <div className="relative z-10">
                    <p className="text-sm font-bold uppercase tracking-widest text-indigo-700 mb-2 flex items-center justify-center gap-2">
                        <span className="text-xl">🦻</span> Did you know?
                    </p>
                    <p className="text-gray-700 font-semibold max-w-lg mx-auto leading-relaxed">Your ears can hear sounds from 20 Hz (the deep rumble of thunder) to 20,000 Hz (ultra-high pitched cricket chirps)!</p>
                </div>
            </motion.div>
        </div>
    );
}
