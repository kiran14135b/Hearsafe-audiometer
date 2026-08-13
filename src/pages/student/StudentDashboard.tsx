import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, BookOpen, Gamepad2, ChevronRight, Zap, Star, Heart, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useStudentProfile } from '../../hooks/student/useStudentProfile';

const DAILY_TIPS = [
    { tip: "Wear earplugs at loud concerts or sports events to protect your hearing!", emoji: "🎵" },
    { tip: "Turn down the volume on headphones. A good rule: you should still hear someone talking to you!", emoji: "🎧" },
    { tip: "Take listening breaks! Give your ears a 10-minute rest every hour.", emoji: "⏸️" },
    { tip: "Never poke anything into your ears — not even cotton swabs!", emoji: "🚫" },
    { tip: "Loud sounds can damage hearing forever. Protect them now while you can!", emoji: "💪" },
    { tip: "Your ears help you learn, communicate, and enjoy music. Cherish them!", emoji: "❤️" },
    { tip: "At 100 dB (like a motorcycle), hearing damage can start in 15 minutes.", emoji: "⚠️" },
];

const ACHIEVEMENTS_PREVIEW = [
    { id: 1, name: 'First Test', emoji: '🌟', unlocked: true, color: 'from-amber-400 to-yellow-500' },
    { id: 2, name: 'Health Hero', emoji: '💪', unlocked: true, color: 'from-green-400 to-emerald-500' },
    { id: 3, name: '3-Day Streak', emoji: '🔥', unlocked: true, color: 'from-orange-400 to-red-500' },
    { id: 4, name: 'Quiz Champ', emoji: '🧠', unlocked: false, color: 'from-blue-400 to-indigo-500' },
    { id: 5, name: 'Super Learner', emoji: '📚', unlocked: false, color: 'from-purple-400 to-violet-500' },
];



function HealthGauge({ score }: { score: number }) {
    const [displayed, setDisplayed] = useState(0);

    useEffect(() => {
        let frame: number;
        const start = performance.now();
        const duration = 1200;
        const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayed(Math.round(eased * score));
            if (progress < 1) frame = requestAnimationFrame(animate);
        };
        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
    }, [score]);

    const angle = (displayed / 100) * 180 - 90; // -90 to 90 degrees
    const color = displayed >= 80 ? '#10b981' : displayed >= 60 ? '#f59e0b' : displayed >= 40 ? '#f97316' : '#ef4444';
    const label = displayed >= 80 ? 'Excellent!' : displayed >= 60 ? 'Good' : displayed >= 40 ? 'Fair' : 'Needs Care';
    const labelColor = displayed >= 80 ? 'text-emerald-600' : displayed >= 60 ? 'text-amber-600' : displayed >= 40 ? 'text-orange-600' : 'text-red-600';

    const cx = 100, cy = 90, r = 72;
    const arcStart = { x: cx - r, y: cy }; // left point
    const arcEnd = { x: cx + r, y: cy };   // right point

    // Needle point
    const needleRad = (angle * Math.PI) / 180;
    const nx = cx + r * Math.cos(needleRad);
    const ny = cy + r * Math.sin(needleRad);

    return (
        <div className="flex flex-col items-center">
            <svg viewBox="0 0 200 110" className="w-48 h-auto">
                {/* Background arc */}
                <path
                    d={`M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 0 1 ${arcEnd.x} ${arcEnd.y}`}
                    fill="none" stroke="#e5e7eb" strokeWidth="14" strokeLinecap="round"
                />
                {/* Color zones */}
                {[
                    { color: '#ef4444', from: -90, to: -54 },
                    { color: '#f97316', from: -54, to: -18 },
                    { color: '#f59e0b', from: -18, to: 18 },
                    { color: '#84cc16', from: 18, to: 54 },
                    { color: '#10b981', from: 54, to: 90 },
                ].map((zone, i) => {
                    const startR = (zone.from * Math.PI) / 180;
                    const endR = (zone.to * Math.PI) / 180;
                    const x1 = cx + r * Math.cos(startR), y1 = cy + r * Math.sin(startR);
                    const x2 = cx + r * Math.cos(endR), y2 = cy + r * Math.sin(endR);
                    return (
                        <path key={i}
                            d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
                            fill="none" stroke={zone.color} strokeWidth="14"
                            strokeLinecap="round" opacity="0.3"
                        />
                    );
                })}
                {/* Progress arc */}
                <motion.path
                    d={`M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(needleRad)} ${cy + r * Math.sin(needleRad)}`}
                    fill="none" stroke={color} strokeWidth="14" strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                />
                {/* Needle */}
                <motion.line
                    x1={cx} y1={cy}
                    x2={nx} y2={ny}
                    stroke="#1f2937" strokeWidth="3" strokeLinecap="round"
                    initial={{ rotate: -90, originX: `${cx}px`, originY: `${cy}px` }}
                    animate={{ rotate: angle, originX: `${cx}px`, originY: `${cy}px` }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                />
                <circle cx={cx} cy={cy} r="5" fill="#1f2937" />
                {/* Score text */}
                <text x={cx} y={cy + 24} textAnchor="middle" className="text-2xl font-bold" fontSize="22" fontWeight="700" fill="#111827">
                    {displayed}
                </text>
                <text x={cx} y={cy - 8} textAnchor="middle" fontSize="8" fill="#6b7280">out of 100</text>
            </svg>
            <div className={`text-sm font-bold mt-1 ${labelColor}`}>{label}</div>
        </div>
    );
}

export default function StudentDashboard() {
    const { profile } = useAuth();
    const queryClient = useQueryClient();

    // Fetch student data (auto-creates row if missing)
    const { data: studentData } = useStudentProfile();

    // Fetch screenings
    const { data: screenings } = useQuery({
        queryKey: ['studentScreenings', studentData?.id],
        queryFn: async () => {
            if (!studentData?.id) return [];
            const { data, error } = await supabase
                .from('screenings')
                .select('*')
                .eq('student_id', studentData.id)
                .order('created_at', { ascending: false });
            if (error) throw error;
            return data as any[];
        },
        enabled: !!studentData?.id,
    });

    const latestHealthScore = screenings?.[0]?.health_score ?? 0;
    const testCount = screenings?.length ?? 0;

    // Fetch all student progress to calculate total points
    const { data: progressData } = useQuery({
        queryKey: ['studentProgressPoints', studentData?.id],
        queryFn: async () => {
            if (!studentData?.id) return [] as any[];
            const { data, error } = await supabase
                .from('student_progress')
                .select('score')
                .eq('student_id', studentData.id);
            if (error) throw error;
            return data as any[];
        },
        enabled: !!studentData?.id,
    });

    // Calculate total points by summing all scores
    const totalPoints = progressData?.reduce((sum, item) => sum + (item.score || 0), 0) || 0;

    const [realtimeHealthScore, setHealthScore] = useState<number | null>(null);
    const displayedHealthScore = realtimeHealthScore !== null ? realtimeHealthScore : latestHealthScore;

    const [streak] = useState(5);
    const [tipIndex, setTipIndex] = useState(() => new Date().getDay());

    const firstName = profile?.full_name?.split(' ')[0] ?? studentData?.first_name ?? 'Student';
    const MathTipLength = DAILY_TIPS.length;
    const todayTip = DAILY_TIPS[tipIndex % MathTipLength];

    const nextTest = 'Mar 15, 2026';

    // Real-time notifications
    useEffect(() => {
        if (!profile?.id) return;
        const channel = supabase
            .channel('student-dashboard-' + profile.id)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'screenings',
            }, (payload) => {
                const score = payload.new.health_score;
                if (score) {
                    setHealthScore(score);
                    toast.success(`Your hearing results are in! Score: ${score}/100 🎉`, { duration: 6000 });
                }
                queryClient.invalidateQueries({ queryKey: ['studentScreenings'] });
            })
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [profile?.id, queryClient]);

    // Auto-rotate daily tip every 24 hours (simulate with button for demo)
    useEffect(() => {
        const interval = setInterval(() => {
            setTipIndex(new Date().getDay());
        }, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="space-y-6">
            {/* Hero Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">StudentDashboard</h1>
                    <p className="mt-1 text-sm text-gray-500 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
                        Live overview · Welcome back, {firstName}!
                    </p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                    { label: 'Total Points', value: totalPoints, icon: Star, gradient: 'from-amber-400 to-yellow-500', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100', sub: 'Earned so far' },
                    { label: 'My Tests', value: testCount, icon: Heart, gradient: 'from-blue-500 to-indigo-600', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-100', sub: 'Completed' },
                    { label: 'Current Streak', value: `${streak} days`, icon: Zap, gradient: 'from-orange-400 to-red-500', bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-100', sub: 'Keep it up!' },
                    { label: 'Next Test', value: nextTest, icon: Calendar, gradient: 'from-emerald-400 to-teal-500', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100', sub: 'Scheduled' },
                ].map((item) => (
                    <div key={item.label}
                        className={`relative overflow-hidden rounded-2xl bg-white p-5 border ${item.border} shadow-sm hover:shadow-md transition-shadow duration-300`}>
                        {/* Gradient bar */}
                        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${item.gradient}`} />
                        <div className="flex items-start justify-between">
                            <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}>
                                <item.icon className={`w-5 h-5 ${item.text}`} />
                            </div>
                        </div>
                        <p className={`text-3xl font-bold ${item.text} mt-3`}>{item.value}</p>
                        <p className="text-sm font-semibold text-gray-700 mt-0.5">{item.label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.sub}</p>
                    </div>
                ))}
            </div>

            {/* Main Content Areas */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Panel: Health Gauge & Daily Tip */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Health Gauge */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6 flex flex-col items-center justify-center relative">
                        <h3 className="text-sm font-bold tracking-widest uppercase text-slate-400 mb-6 font-mono">Current Health</h3>
                        <HealthGauge score={displayedHealthScore || 100} />
                        <Link to="/student/health" className="mt-6 text-sm text-indigo-600 font-semibold hover:text-indigo-700 flex items-center gap-1">
                            View clinical details <ChevronRight className="h-4 w-4" />
                        </Link>
                    </div>

                    {/* Daily Tip */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={tipIndex}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm relative overflow-hidden flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
                                        <Zap className="w-4 h-4" />
                                    </div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Daily Hearing Tip</p>
                                </div>
                                <div className="flex gap-4 items-start">
                                    <span className="text-4xl">{todayTip.emoji}</span>
                                    <p className="text-base text-gray-700 font-medium leading-relaxed">{todayTip.tip}</p>
                                </div>
                            </div>
                            <div className="mt-6 flex gap-2">
                                {DAILY_TIPS.map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setTipIndex(i)}
                                        className={`h-1.5 rounded-full transition-all duration-300 ${i === tipIndex % DAILY_TIPS.length ? 'w-8 bg-teal-500' : 'w-2 bg-gray-200 hover:bg-teal-300'}`}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Right Panel: Recent Activity / Achievements */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Achievements preview */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-amber-500" />
                                <h3 className="font-semibold text-gray-900">My Badges</h3>
                            </div>
                            <Link to="/student/achievements" className="text-sm font-medium text-indigo-600 hover:underline">
                                View Full Showcase →
                            </Link>
                        </div>
                        <div className="flex gap-4 flex-wrap">
                            {ACHIEVEMENTS_PREVIEW.map((badge) => (
                                <div key={badge.id} className="flex flex-col items-center gap-2">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all
                                        ${badge.unlocked
                                            ? `bg-gray-50 border border-gray-200 shadow-sm`
                                            : 'bg-gray-100 grayscale opacity-40 border border-transparent'}`}
                                    >
                                        {badge.emoji}
                                    </div>
                                    <p className={`text-[10px] font-bold uppercase tracking-wide ${badge.unlocked ? 'text-gray-700' : 'text-gray-400'} text-center leading-tight w-16`}>
                                        {badge.name}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Access */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="font-semibold text-gray-900">Quick Activities</h3>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {[
                                { to: '/student/learning', icon: BookOpen, label: 'Learn about Ear Anatomy', desc: 'Read a new lesson', color: 'text-blue-600', bg: 'bg-blue-50' },
                                { to: '/student/games', icon: Gamepad2, label: 'Play Daily Challenges', desc: 'Earn +50 points', color: 'text-green-600', bg: 'bg-green-50' },
                                { to: '/student/health', icon: Heart, label: 'View Test Results', desc: 'Check clinical details', color: 'text-pink-600', bg: 'bg-pink-50' },
                            ].map((item, i) => (
                                <Link key={i} to={item.to} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}>
                                            <item.icon className={`w-5 h-5 ${item.color}`} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-gray-300" />
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
