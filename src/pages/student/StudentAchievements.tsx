import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Printer, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useStudentProfile } from '../../hooks/student/useStudentProfile';

const ALL_BADGES = [
    { id: 1, name: 'First Test', emoji: '🌟', desc: 'Completed your first hearing test', points: 50, category: 'milestone', color: 'from-amber-400 to-yellow-500', check: (p: any) => p.hasScreening },
    { id: 2, name: 'Health Hero', emoji: '💪', desc: 'Got a health score above 80', points: 100, category: 'health', color: 'from-green-400 to-emerald-500', check: (p: any) => p.bestHealthScore >= 80 },
    { id: 3, name: '3-Day Streak', emoji: '🔥', desc: 'Played games or lessons 3+ times', points: 75, category: 'streak', color: 'from-orange-400 to-red-500', check: (p: any) => p.totalModules >= 3 },
    { id: 4, name: 'Quiz Champ', emoji: '🧠', desc: 'Completed a quiz with 100% score', points: 150, category: 'learning', color: 'from-blue-400 to-indigo-500', check: (p: any) => p.perfectQuiz },
    { id: 5, name: 'Super Learner', emoji: '📚', desc: 'Completed 2+ learning modules', points: 200, category: 'learning', color: 'from-purple-400 to-violet-500', check: (p: any) => p.completedLessons >= 2 },
    { id: 6, name: 'Game Master', emoji: '🎮', desc: 'Played all 3 games', points: 150, category: 'games', color: 'from-pink-400 to-rose-500', check: (p: any) => p.completedGames >= 3 },
    { id: 7, name: 'Point Collector', emoji: '🌈', desc: 'Earned 200+ total points', points: 300, category: 'streak', color: 'from-teal-400 to-cyan-500', check: (p: any) => p.totalPoints >= 200 },
    { id: 8, name: 'Perfect Score', emoji: '💎', desc: 'Got a health score of 100', points: 500, category: 'health', color: 'from-violet-400 to-purple-600', check: (p: any) => p.bestHealthScore >= 100 },
];

const LEADERBOARD = [
    { rank: 1, name: 'Alex K.', points: 2840, streak: 12, avatar: '🦁' },
    { rank: 2, name: 'Priya M.', points: 2650, streak: 8, avatar: '🦄' },
    { rank: 3, name: 'Sam R.', points: 2310, streak: 15, avatar: '🐯' },
    { rank: 4, name: 'You', points: 0, streak: 5, avatar: '😊', isMe: true },
    { rank: 5, name: 'Jordan L.', points: 1180, streak: 3, avatar: '🐼' },
];

function AnimatedCounter({ value }: { value: number }) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let frame: number;
        const start = performance.now();
        const duration = 1000;
        const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * value));
            if (progress < 1) frame = requestAnimationFrame(animate);
        };
        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
    }, [value]);
    return <>{count.toLocaleString()}</>;
}

export default function StudentAchievements() {
    const { profile } = useAuth();
    const [filter, setFilter] = useState<'all' | 'earned' | 'locked'>('all');
    const [tab, setTab] = useState<'badges' | 'leaderboard'>('badges');
    const [hoveredBadge, setHoveredBadge] = useState<number | null>(null);
    const printRef = useRef<HTMLDivElement>(null);

    // Fetch student row (auto-creates if missing)
    const { data: student } = useStudentProfile();

    // Fetch all progress records (lessons + games)
    const { data: progressData, isLoading: progressLoading } = useQuery({
        queryKey: ['playerAllProgress', student?.id],
        queryFn: async () => {
            if (!student?.id) return [] as any[];
            const { data, error } = await (supabase as any)
                .from('student_progress')
                .select('*')
                .eq('student_id', student.id);
            if (error) throw error;
            return data as any[];
        },
        enabled: !!student?.id,
        refetchOnMount: true,
        staleTime: 0, // always fetch fresh data when visiting Achievements
    });

    // Fetch screenings to compute health score milestones
    const { data: screenings } = useQuery({
        queryKey: ['studentScreenings', student?.id],
        queryFn: async () => {
            if (!student?.id) return [] as any[];
            const { data, error } = await supabase
                .from('screenings')
                .select('health_score')
                .eq('student_id', student.id);
            if (error) throw error;
            return data as any[];
        },
        enabled: !!student?.id,
    });

    // Compute real metrics for badge unlocking
    const totalPoints = progressData?.reduce((sum: number, r: any) => sum + (r.score || 0), 0) || 0;
    const completedLessons = progressData?.filter((r: any) => r.module_type === 'lesson' && r.completed).length || 0;
    const completedGames = progressData?.filter((r: any) => r.module_type === 'game' && r.completed).length || 0;
    const totalModules = (progressData?.length || 0);
    const bestHealthScore = Math.max(...(screenings?.map((s: any) => s.health_score || 0) || [0]));
    const hasScreening = (screenings?.length || 0) > 0;
    const quizProgress = progressData?.find((r: any) => r.module_id === 'daily_quiz' || r.module_id === 'quick_quiz');
    const perfectQuiz = quizProgress && (quizProgress.score >= 60); // 60 = 3/3 * 20

    const badgeContext = {
        totalPoints, completedLessons, completedGames, totalModules,
        bestHealthScore, hasScreening, perfectQuiz, totalModulesCompleted: completedLessons + completedGames,
    };

    const badges = ALL_BADGES.map(b => ({ ...b, unlocked: b.check(badgeContext) }));
    const earned = badges.filter(b => b.unlocked).length;
    const streak = 5; // Could be computed from daily logins in the future

    const filtered = badges.filter(b =>
        filter === 'all' ? true : filter === 'earned' ? b.unlocked : !b.unlocked
    );

    const leaderboardWithMe = LEADERBOARD.map(p => p.isMe ? { ...p, points: totalPoints } : p);
    const myRank = leaderboardWithMe.sort((a, b) => b.points - a.points).findIndex(p => p.isMe) + 1;

    const handlePrint = () => window.print();

    if (progressLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 text-violet-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold text-gray-900">🏆 My Achievements</h1>
                <p className="text-sm text-gray-500 mt-1">Earn badges, build your streak, and climb the leaderboard!</p>
            </motion.div>

            {/* Points + Streak + Badges bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="col-span-1 bg-white rounded-2xl border border-gray-100 p-6 text-center shadow-sm relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-amber-100/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="relative z-10">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <span className="text-3xl">⭐</span>
                        </div>
                        <p className="text-4xl font-bold text-gray-900"><AnimatedCounter value={totalPoints} /></p>
                        <p className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-wider">Total Points</p>
                    </div>
                </div>

                <div className="col-span-1 bg-white rounded-2xl border border-gray-100 p-6 text-center shadow-sm relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-orange-100/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="relative z-10">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <span className="text-3xl">🔥</span>
                        </div>
                        <p className="text-4xl font-bold text-gray-900">{streak}</p>
                        <p className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-wider">Day Streak</p>
                    </div>
                </div>

                <div className="col-span-1 bg-white rounded-2xl border border-gray-100 p-6 text-center shadow-sm relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-indigo-100/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="relative z-10">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <span className="text-3xl">🏅</span>
                        </div>
                        <p className="text-4xl font-bold text-gray-900">{earned}<span className="text-2xl text-gray-400">/{badges.length}</span></p>
                        <p className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-wider">Badges Earned</p>
                    </div>
                </div>
            </div>

            {/* Progress summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { label: 'Lessons Done', value: completedLessons, emoji: '📚', color: 'bg-white border border-gray-100 shadow-sm', iconBg: 'bg-blue-50 text-blue-600' },
                    { label: 'Games Played', value: completedGames, emoji: '🎮', color: 'bg-white border border-gray-100 shadow-sm', iconBg: 'bg-emerald-50 text-emerald-600' },
                    { label: 'Best Score', value: bestHealthScore ? `${bestHealthScore}/100` : '--', emoji: '💙', color: 'bg-white border border-gray-100 shadow-sm', iconBg: 'bg-pink-50 text-pink-600' },
                ].map((stat) => (
                    <div key={stat.label} className={`rounded-2xl p-5 flex items-center gap-5 ${stat.color}`}>
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0 ${stat.iconBg}`}>
                            {stat.emoji}
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mt-1">{stat.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tab nav */}
            <div className="flex gap-2 mb-6">
                {[
                    { key: 'badges', label: '🏅 Badge Gallery' },
                    { key: 'leaderboard', label: '🏆 Class Leaderboard' },
                ].map(t => (
                    <button
                        key={t.key}
                        onClick={() => setTab(t.key as any)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${tab === t.key 
                            ? 'bg-indigo-600 text-white shadow-sm' 
                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* BADGE GALLERY */}
            {tab === 'badges' && (
                <>
                    <div className="flex gap-2 mb-4">
                        {(['all', 'earned', 'locked'] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${filter === f ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                            >
                                {f === 'all' ? 'All Badges' : f === 'earned' ? 'Earned' : 'Locked'}
                            </button>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        {filtered.map((badge) => (
                            <div
                                key={badge.id}
                                onMouseEnter={() => setHoveredBadge(badge.id)}
                                onMouseLeave={() => setHoveredBadge(null)}
                                className={`relative bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center transition-all duration-200 flex flex-col items-center justify-between min-h-[220px] 
                                    ${!badge.unlocked ? 'opacity-60 grayscale' : 'hover:shadow-md hover:-translate-y-1 cursor-pointer'}`}
                            >
                                <div
                                    className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl bg-gradient-to-br ${badge.color} border-2 transition-transform duration-300
                                    ${badge.unlocked && hoveredBadge === badge.id ? 'scale-110' : ''}
                                    ${badge.unlocked ? 'border-transparent shadow-md' : 'border-gray-100 bg-gray-50 bg-none'}`}
                                >
                                    {badge.unlocked ? badge.emoji : '🔒'}
                                </div>
                                <div className="mt-4 flex-grow flex flex-col justify-center">
                                    <p className="text-sm font-bold text-gray-900 leading-tight mb-2">{badge.name}</p>
                                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{badge.desc}</p>
                                </div>
                                <div className="mt-4 inline-block bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 w-full">
                                    <p className={`text-xs font-semibold ${badge.unlocked ? 'text-amber-600' : 'text-gray-400'}`}>+{badge.points} pts</p>
                                </div>
                                {badge.unlocked && (
                                    <div className="absolute top-3 right-3 w-6 h-6 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                                        <span className="text-xs font-bold">✓</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Certificate */}
                    <div ref={printRef} className="bg-amber-50 border border-amber-200 rounded-2xl p-8 md:p-12 text-center mt-8">
                        <div className="max-w-2xl mx-auto">
                            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-4xl mx-auto mb-6 border-4 border-amber-100">
                                📜
                            </div>
                            <h3 className="text-2xl font-bold text-amber-900 mb-4">Certificate of Achievement</h3>
                            <p className="text-sm md:text-base text-amber-800 leading-relaxed mb-8 max-w-xl mx-auto">
                                Proudly presented to <span className="font-bold border-b border-amber-300 mx-1 px-1">{profile?.full_name?.split(' ')[0] || 'Student'}</span> for outstanding dedication, earning <span className="font-bold">{earned}</span> badges and <span className="font-bold">{totalPoints}</span> points in HearSafe! 🎉
                            </p>
                            <button
                                onClick={handlePrint}
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold transition-colors"
                            >
                                <Printer className="h-4 w-4" /> Print Diploma
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* LEADERBOARD */}
            {tab === 'leaderboard' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mt-6">
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <p className="text-lg font-bold text-gray-900 flex items-center">
                                🏆 Class Leaderboard
                            </p>
                            <p className="text-sm text-gray-500 mt-1">See how you rank among your classmates!</p>
                        </div>
                        <span className="text-xs font-semibold text-gray-400 bg-gray-50 border border-gray-200 px-3 py-1 rounded-lg">Privacy Active</span>
                    </div>
                    <div className="divide-y divide-gray-100 p-2 md:p-4">
                        {leaderboardWithMe.sort((a, b) => b.points - a.points).map((player, i) => (
                            <div
                                key={player.rank}
                                className={`flex items-center gap-4 px-4 py-4 md:px-6 md:py-5 rounded-xl transition-colors ${player.isMe ? 'bg-indigo-50/50 border border-indigo-100' : 'hover:bg-gray-50 border border-transparent'}`}
                            >
                                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center text-lg font-bold shrink-0
                                    ${i === 0 ? 'bg-amber-100 text-amber-700' :
                                        i === 1 ? 'bg-gray-100 text-gray-700' :
                                            i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500 border border-gray-200'}`}
                                >
                                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                                </div>
                                <div className="text-2xl md:text-3xl bg-white w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border border-gray-200 shrink-0">{player.avatar}</div>
                                <div className="flex-1">
                                    <p className={`text-base font-bold ${player.isMe ? 'text-indigo-900' : 'text-gray-900'}`}>
                                        {player.name} {player.isMe && <span className="text-xs font-semibold text-indigo-600 ml-2">(You)</span>}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                                        🔥 Streak: {player.streak} days
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className={`text-xl font-bold ${player.isMe ? 'text-indigo-700' : 'text-gray-900'}`}>{player.points.toLocaleString()}</p>
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Pts</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="p-4 bg-gray-50 text-center border-t border-gray-100">
                        <p className="text-sm text-gray-600 font-medium relative z-10">
                            You're currently ranked <span className="inline-block bg-white text-indigo-700 font-bold px-2 py-0.5 rounded border border-gray-200 mx-1">#{myRank}</span> in your class! 🚀
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
