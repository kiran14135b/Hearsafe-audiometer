import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, RotateCcw, Trophy, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../../lib/supabase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useStudentProfile } from '../../hooks/student/useStudentProfile';

// ─── Daily Quiz ───────────────────────────────────────────────────────────────
const DAILY_QUESTIONS = [
    { q: "Which part of the ear is shaped like a snail?", options: ["Eardrum", "Cochlea", "Malleus", "Eustachian tube"], correct: 1, emoji: "🐌" },
    { q: "What does dB stand for?", options: ["Decibel", "Digital Beat", "Deep Bass", "Drum Boom"], correct: 0, emoji: "🔊" },
    { q: "How many tiny bones are in your middle ear?", options: ["2", "4", "3", "5"], correct: 2, emoji: "🦴" },
    { q: "Which sound is MOST dangerous for your hearing?", options: ["Whisper (30 dB)", "Normal talk (60 dB)", "Concert (110 dB)", "Library (40 dB)"], correct: 2, emoji: "🎵" },
    { q: "What is the safe listening limit recommended by WHO?", options: ["60 min/day at 60%", "80 min/day at 80%", "90 min/day at 90%", "No limit"], correct: 1, emoji: "🌍" },
];

// ─── Memory Match ─────────────────────────────────────────────────────────────
const CARD_EMOJIS = ["👂", "🔊", "🎵", "🩺", "🧠", "💊", "🎧", "🏥"];

function shuffle<T>(arr: T[]): T[] {
    return [...arr].sort(() => Math.random() - 0.5);
}

function buildDeck() {
    return shuffle([...CARD_EMOJIS, ...CARD_EMOJIS]).map((emoji, i) => ({
        id: i, emoji, flipped: false, matched: false,
    }));
}

// ─── Frequency Finder ─────────────────────────────────────────────────────────
const FREQ_CHALLENGES = [
    { target: 440, label: "A4 (concert pitch)", hint: "Like a tuning fork" },
    { target: 261, label: "Middle C", hint: "Piano's middle C note" },
    { target: 1000, label: "1 kHz", hint: "Reference frequency" },
    { target: 4000, label: "4 kHz", hint: "Like a bird whistle" },
];

// ─── Sound Sorter ─────────────────────────────────────────────────────────────
const SOUND_ITEMS = [
    { name: "Whisper", emoji: "🤫", category: "safe", fact: "Whispers are around 30dB — very safe!" },
    { name: "Chainsaw", emoji: "🪚", category: "danger", fact: "Chainsaws at 110dB can damage hearing in minutes." },
    { name: "Rain", emoji: "🌧️", category: "safe", fact: "Falling rain is a soothing 50dB." },
    { name: "Jet Engine", emoji: "✈️", category: "danger", fact: "Jet engines reach 140dB — immediate danger!" },
    { name: "Bird Song", emoji: "🐦", category: "safe", fact: "Birds chirping is usually 40-50dB." },
    { name: "Fireworks", emoji: "🎆", category: "danger", fact: "Big bangs can reach 150dB!" },
];

// ─── Decibel Dash ─────────────────────────────────────────────────────────────
const DECIBEL_CHALLENGES = [
    { name: "Library", emoji: "📚", options: ["30 dB", "60 dB", "90 dB"], correct: 0 },
    { name: "Vacuum Cleaner", emoji: "🧹", options: ["40 dB", "75 dB", "110 dB"], correct: 1 },
    { name: "Rock Concert", emoji: "🎸", options: ["80 dB", "115 dB", "140 dB"], correct: 1 },
    { name: "Rocket Launch", emoji: "🚀", options: ["100 dB", "140 dB", "180 dB"], correct: 2 },
];

function playTone(freq: number, duration = 0.8) {
    if (typeof window === 'undefined') return;
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function StudentGames() {
    const [activeGame, setActiveGame] = useState<'quiz' | 'memory' | 'freq' | 'sorter' | 'dash' | null>(null);

    // Quiz state
    const [qStep, setQStep] = useState(0);
    const [qAnswers, setQAnswers] = useState<number[]>([]);
    const [qDone, setQDone] = useState(false);
    const [streak] = useState(5);
    const quizScore = qAnswers.filter((a, i) => a === DAILY_QUESTIONS[i].correct).length;

    // Memory state
    const [deck, setDeck] = useState(buildDeck);
    const [selected, setSelected] = useState<number[]>([]);
    const [matchCount, setMatchCount] = useState(0);
    const [moves, setMoves] = useState(0);
    const [memoryWon, setMemoryWon] = useState(false);

    // Freq state
    const [freqIdx, setFreqIdx] = useState(0);
    const [guess, setGuess] = useState(500);
    const [freqResult, setFreqResult] = useState<string | null>(null);
    const [freqScore, setFreqScore] = useState(0);
    const [freqDone, setFreqDone] = useState(false);

    // Sorter state
    const [sorterIdx, setSorterIdx] = useState(0);
    const [sorterScore, setSorterScore] = useState(0);
    const [sorterDone, setSorterDone] = useState(false);
    const [sorterFeedback, setSorterFeedback] = useState<{ correct: boolean, fact: string } | null>(null);

    // Dash state
    const [dashIdx, setDashIdx] = useState(0);
    const [dashScore, setDashScore] = useState(0);
    const [dashDone, setDashDone] = useState(false);
    const [dashSelected, setDashSelected] = useState<number | null>(null);

    const { data: student } = useStudentProfile();
    const queryClient = useQueryClient();

    // Fetch game progress from Supabase
    const { data: progressData, isLoading } = useQuery({
        queryKey: ['studentProgress', student?.id, 'game'],
        queryFn: async () => {
            if (!student?.id) return [] as any[];
            const { data, error } = await supabase
                .from('student_progress')
                .select('*')
                .eq('student_id', student.id)
                .eq('module_type', 'game');
            if (error) throw error;
            return data as any[];
        },
        enabled: !!student?.id
    });

    // Mutation to save game progress to Supabase
    const saveProgressMutation = useMutation({
        mutationFn: async ({ moduleId, score, completed }: { moduleId: string, score: number, completed: boolean }) => {
            if (!student?.id) throw new Error('Student profile not ready. Please wait a moment and try again.');
            const upsertData: any = {
                student_id: student.id,
                module_type: 'game',
                module_id: moduleId,
                score: score,
                completed: completed,
                last_played: new Date().toISOString()
            };

            // Check if row exists to decide insert vs update
            const { data: existingRecords, error: fetchErr } = await (supabase as any)
                .from('student_progress')
                .select('id')
                .eq('student_id', student.id)
                .eq('module_type', 'game')
                .eq('module_id', moduleId)
                .limit(1);

            if (fetchErr) throw fetchErr;

            if (existingRecords && existingRecords.length > 0) {
                const { error } = await (supabase as any)
                    .from('student_progress')
                    .update(upsertData)
                    .eq('id', existingRecords[0].id);
                if (error) throw error;
            } else {
                const { error } = await (supabase as any).from('student_progress').insert(upsertData);
                if (error) throw error;
            }
        },
        onSuccess: () => {
            // Invalidate all student progress caches (covers Learning, Games, Achievements)
            queryClient.invalidateQueries({ queryKey: ['studentProgress'] });
            queryClient.invalidateQueries({ queryKey: ['studentProgressPoints'] });
            queryClient.invalidateQueries({ queryKey: ['playerAllProgress'] });
        }
    });

    // Initialize completion status from DB
    useEffect(() => {
        if (progressData) {
            const quizProgress = progressData.find((p: any) => p.module_id === 'daily_quiz');
            if (quizProgress?.completed) {
                setQDone(true);
                // Fake answers just for visual states if reopening
                if (qAnswers.length === 0) setQAnswers(Array(DAILY_QUESTIONS.length).fill(0));
            }
            if (progressData.find((p: any) => p.module_id === 'memory')?.completed) setMemoryWon(true);
            if (progressData.find((p: any) => p.module_id === 'freq')?.completed) setFreqDone(true);
            if (progressData.find((p: any) => p.module_id === 'sorter')?.completed) setSorterDone(true);
            if (progressData.find((p: any) => p.module_id === 'dash')?.completed) setDashDone(true);
        }
    }, [progressData]);

    // ── Quiz logic ──
    const handleQuizAnswer = (idx: number) => {
        const next = [...qAnswers, idx];
        setQAnswers(next);
        if (qStep < DAILY_QUESTIONS.length - 1) {
            setTimeout(() => setQStep(s => s + 1), 700);
        } else {
            setTimeout(async () => {
                setQDone(true);
                const pts = next.filter((a, i) => a === DAILY_QUESTIONS[i].correct).length * 20 + (streak >= 3 ? 50 : 0);

                try {
                    await saveProgressMutation.mutateAsync({
                        moduleId: 'daily_quiz',
                        score: pts,
                        completed: true
                    });
                    toast.success(`Quiz done! +${pts} points earned 🎉 saved to DB!`, { duration: 4000 });
                } catch (e: any) {
                    console.error("Quiz Error:", e);
                    toast.error(e?.message || JSON.stringify(e) || 'Could not save score online.');
                }
            }, 700);
        }
    };
    const resetQuiz = () => { setQStep(0); setQAnswers([]); setQDone(false); };

    // ── Memory logic ──
    const flipCard = useCallback((id: number) => {
        if (selected.length === 2) return;
        const card = deck.find(c => c.id === id);
        if (!card || card.flipped || card.matched) return;

        const newDeck = deck.map(c => c.id === id ? { ...c, flipped: true } : c);
        setDeck(newDeck);
        const newSelected = [...selected, id];
        setSelected(newSelected);

        if (newSelected.length === 2) {
            setMoves(m => m + 1);
            const [a, b] = newSelected.map(sid => newDeck.find(c => c.id === sid)!);
            if (a.emoji === b.emoji) {
                const matched = newDeck.map(c => newSelected.includes(c.id) ? { ...c, matched: true } : c);
                setDeck(matched);
                setSelected([]);
                const newMatch = matchCount + 1;
                setMatchCount(newMatch);
                if (newMatch === CARD_EMOJIS.length) {
                    setMemoryWon(true);

                    saveProgressMutation.mutate({
                        moduleId: 'memory',
                        score: Math.max(150 - (moves * 2), 50), // Scale points by moves
                        completed: true
                    }, {
                        onSuccess: () => {
                            toast.success(`🎉 Memory Master! ${moves + 1} moves. Score saved!`, { duration: 5000 });
                        },
                        onError: (e: any) => {
                            console.error("Memory Error:", e);
                            toast.error(e?.message || JSON.stringify(e) || 'Score could not be synced.');
                        }
                    });
                }
            } else {
                setTimeout(() => {
                    setDeck(d => d.map(c => newSelected.includes(c.id) ? { ...c, flipped: false } : c));
                    setSelected([]);
                }, 1000);
            }
        }
    }, [deck, selected, matchCount, moves]);

    const resetMemory = () => {
        setDeck(buildDeck());
        setSelected([]);
        setMatchCount(0);
        setMoves(0);
        setMemoryWon(false);
    };

    // ── Frequency logic ──
    const playTarget = () => playTone(FREQ_CHALLENGES[freqIdx].target);
    const submitGuess = () => {
        const diff = Math.abs(guess - FREQ_CHALLENGES[freqIdx].target);
        const pct = Math.max(0, 100 - Math.round((diff / FREQ_CHALLENGES[freqIdx].target) * 200));
        setFreqResult(`${pct}% accurate! (Target: ${FREQ_CHALLENGES[freqIdx].target} Hz, Your guess: ${guess} Hz)`);
        setFreqScore(s => s + pct);
        setTimeout(() => {
            setFreqResult(null);
            if (freqIdx < FREQ_CHALLENGES.length - 1) {
                setFreqIdx(i => i + 1);
                setGuess(500);
            } else {
                setFreqDone(true);
                const finalScore = freqScore + pct;
                saveProgressMutation.mutate({
                    moduleId: 'freq',
                    score: finalScore,
                    completed: true
                }, {
                    onSuccess: () => {
                        toast.success(`Frequency Finder done! +${finalScore} pts saved 🎯`, { duration: 4000 });
                    },
                    onError: (e: any) => {
                        console.error("Freq Error:", e);
                        toast.error(e?.message || JSON.stringify(e) || 'Score could not be synced.');
                    }
                });
            }
        }, 2000);
    };
    const resetFreq = () => { setFreqIdx(0); setGuess(500); setFreqResult(null); setFreqScore(0); setFreqDone(false); };

    // ── Sorter logic ──
    const handleSort = (choice: 'safe' | 'danger') => {
        const item = SOUND_ITEMS[sorterIdx];
        const isCorrect = item.category === choice;
        setSorterFeedback({ correct: isCorrect, fact: item.fact });
        if (isCorrect) setSorterScore(s => s + 1);

        setTimeout(() => {
            setSorterFeedback(null);
            if (sorterIdx < SOUND_ITEMS.length - 1) {
                setSorterIdx(i => i + 1);
            } else {
                setSorterDone(true);
                const finalPts = (sorterScore + (isCorrect ? 1 : 0)) * 25;
                saveProgressMutation.mutate({ moduleId: 'sorter', score: finalPts, completed: true });
                toast.success(`Sound Sorter done! +${finalPts} pts earned 👂`);
            }
        }, 2500);
    };
    const resetSorter = () => { setSorterIdx(0); setSorterScore(0); setSorterDone(false); };

    // ── Dash logic ──
    const handleDashGuess = (idx: number) => {
        setDashSelected(idx);
        const isCorrect = DECIBEL_CHALLENGES[dashIdx].correct === idx;
        if (isCorrect) setDashScore(s => s + 1);

        setTimeout(() => {
            setDashSelected(null);
            if (dashIdx < DECIBEL_CHALLENGES.length - 1) {
                setDashIdx(i => i + 1);
            } else {
                setDashDone(true);
                const finalPts = (dashScore + (isCorrect ? 1 : 0)) * 40;
                saveProgressMutation.mutate({ moduleId: 'dash', score: finalPts, completed: true });
                toast.success(`Decibel Dash finished! +${finalPts} pts earned 🚀`);
            }
        }, 1500);
    };
    const resetDash = () => { setDashIdx(0); setDashScore(0); setDashDone(false); };

    const GAME_CARDS = [
        {
            key: 'quiz', title: 'Daily Quiz', emoji: '🧠', desc: 'Answer 5 hearing health questions', bonus: streak >= 3 ? '+50 streak bonus!' : 'Log in 3 days for streak bonus',
            gradient: 'from-blue-500 to-indigo-600', points: '100 pts', done: qDone,
        },
        {
            key: 'memory', title: 'Match the Sound', emoji: '🃏', desc: 'Flip cards to match hearing emoji pairs', bonus: 'Complete faster for more points!',
            gradient: 'from-green-500 to-emerald-600', points: '150 pts', done: memoryWon,
        },
        {
            key: 'freq', title: 'Frequency Finder', emoji: '🎯', desc: 'Hear a tone, then guess its frequency', bonus: 'Closer = more points!',
            gradient: 'from-purple-500 to-violet-600', points: '200 pts', done: freqDone,
        },
        {
            key: 'sorter', title: 'Sound Sorter', emoji: '👂', desc: 'Sort sounds into safe and dangerous zones', bonus: 'Learn decibel safety!',
            gradient: 'from-amber-500 to-orange-600', points: '150 pts', done: sorterDone,
        },
        {
            key: 'dash', title: 'Decibel Dash', emoji: '🚀', desc: 'Guess the decibel level of everyday sounds', bonus: 'Fast and educational!',
            gradient: 'from-rose-500 to-pink-600', points: '160 pts', done: dashDone,
        },
    ];

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold text-gray-900">🎮 Games & Quizzes</h1>
                <p className="text-sm text-gray-500 mt-1">Play, learn, and earn points every day!</p>
            </motion.div>

            {/* Streak banner */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex flex-col md:flex-row items-start md:items-center gap-4 bg-orange-50 border border-orange-100 rounded-2xl p-6 shadow-sm relative overflow-hidden"
            >
                <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center text-3xl shadow-sm shrink-0 border border-orange-100 z-10">
                    🔥
                </div>
                <div className="z-10 flex-1">
                    <p className="text-xl font-bold text-orange-600 tracking-tight">{streak}-Day Streak!</p>
                    <p className="text-sm font-medium text-orange-800/60 mt-0.5">Keep playing daily to grow your streak and earn bonus points.</p>
                </div>
                <div className="mt-2 md:mt-0 flex items-center gap-2 bg-white/60 border border-orange-200 rounded-xl px-4 py-2 shadow-sm z-10">
                    <Zap className="h-4 w-4 text-orange-500" />
                    <span className="text-xs font-bold uppercase tracking-widest text-orange-700">+50 streak bonus active</span>
                </div>
            </motion.div>

            {/* Game selector */}
            {!activeGame && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {isLoading ? (
                        <div className="col-span-1 md:col-span-3 flex justify-center py-12">
                            <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
                        </div>
                    ) : GAME_CARDS.map((g, i) => (
                        <motion.button
                            key={g.key}
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                            whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}
                            onClick={() => setActiveGame(g.key as any)}
                            className={`text-left rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col h-full bg-white relative border ${g.done ? 'border-emerald-200 shadow-emerald-50' : 'border-gray-100'}`}
                        >
                            <div className={`p-6 flex-1 bg-gradient-to-br ${g.gradient} relative overflow-hidden`}>
                                <div className="text-5xl mb-4 relative z-10 bg-white/10 w-16 h-16 rounded-xl flex items-center justify-center border border-white/20">{g.emoji}</div>
                                <p className="text-xl font-bold text-white tracking-tight relative z-10">{g.title}</p>
                                <p className="text-sm font-medium text-white/90 mt-2 relative z-10 leading-relaxed">{g.desc}</p>
                            </div>
                            <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-100 shrink-0 relative z-10">
                                <p className="text-[10px] uppercase font-bold tracking-widest text-gray-500 max-w-[60%]">{g.bonus}</p>
                                <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border ${g.done ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-white text-gray-600 border-gray-200'}`}>
                                    {g.done ? '✅ Done' : g.points}
                                </span>
                            </div>
                        </motion.button>
                    ))}
                </div>
            )}

            {/* ── DAILY QUIZ ── */}
            <AnimatePresence>
                {activeGame === 'quiz' && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 max-w-2xl mx-auto"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <button onClick={() => setActiveGame(null)} className="px-4 py-2 bg-gray-50 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors font-bold text-sm">← Back</button>
                            <div className="flex items-center gap-3">
                                {streak >= 3 && <span className="text-[10px] text-orange-600 bg-orange-100 border border-orange-200 px-2 py-1 rounded-lg font-bold uppercase tracking-widest hidden sm:inline-block">🔥 Streak active</span>}
                                {!qDone && <span className="text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl font-bold uppercase tracking-widest">Question {qStep + 1} of {DAILY_QUESTIONS.length}</span>}
                            </div>
                        </div>
                        {!qDone ? (
                            <AnimatePresence mode="wait">
                                <motion.div key={qStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <div className="flex gap-2 mb-8">
                                        {DAILY_QUESTIONS.map((_, i) => (
                                            <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= qStep ? 'bg-indigo-500' : 'bg-gray-100'}`} />
                                        ))}
                                    </div>
                                    <div className="text-center mb-8">
                                        <p className="text-6xl mb-6 inline-block bg-gray-50 p-4 rounded-2xl border border-gray-100">{DAILY_QUESTIONS[qStep].emoji}</p>
                                        <h3 className="text-xl md:text-2xl font-bold text-gray-800 tracking-tight leading-tight">{DAILY_QUESTIONS[qStep].q}</h3>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3">
                                        {DAILY_QUESTIONS[qStep].options.map((opt, oi) => {
                                            const answered = qAnswers.length > qStep;
                                            const chosen = qAnswers[qStep] === oi;
                                            const correct = DAILY_QUESTIONS[qStep].correct === oi;
                                            return (
                                                <motion.button key={oi}
                                                    whileHover={!answered ? { x: 4, backgroundColor: '#f8fafc' } : {}}
                                                    whileTap={!answered ? { scale: 0.99 } : {}}
                                                    onClick={() => !answered && handleQuizAnswer(oi)}
                                                    className={`w-full text-left px-6 py-4 rounded-xl border text-base font-bold transition-all duration-200 ${answered
                                                        ? correct ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                                                            : chosen ? 'border-red-400 bg-red-50 text-red-800'
                                                                : 'border-gray-100 text-gray-300'
                                                        : 'border-gray-200 text-gray-700 bg-white hover:border-indigo-300'}`}
                                                >
                                                    <span className="mr-3 inline-block w-6 text-center">{answered && correct ? '✅' : answered && chosen ? '❌' : <span className="text-gray-400 font-mono">{String.fromCharCode(65 + oi)}.</span>}</span>{opt}
                                                </motion.button>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        ) : (
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
                                <div className="text-7xl mb-6">{quizScore === 5 ? '🏆' : quizScore >= 3 ? '🎉' : '📚'}</div>
                                <h3 className="text-3xl font-bold text-gray-800 mb-2 tracking-tight">{quizScore === 5 ? 'Perfect!' : quizScore >= 3 ? 'Great Job!' : 'Keep Learning!'}</h3>
                                <p className="text-base text-gray-500 mb-6 font-medium">Score: <span className="font-bold text-indigo-600 text-lg">{quizScore}/{DAILY_QUESTIONS.length}</span></p>
                                <div className="inline-block bg-amber-50 border border-amber-200 text-amber-600 px-6 py-3 rounded-2xl mb-8">
                                    <p className="text-sm font-bold uppercase tracking-widest">+{quizScore * 20 + (streak >= 3 ? 50 : 0)} pts earned! ⭐</p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center mt-4">
                                    <button onClick={resetQuiz} className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors w-full sm:w-auto">
                                        <RotateCcw className="h-4 w-4 inline mr-2" />Try Again
                                    </button>
                                    <button onClick={() => setActiveGame(null)} className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold uppercase tracking-widest shadow-sm hover:bg-indigo-700 transition-all w-full sm:w-auto">
                                        Back to Games
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                )}

                {/* ── MEMORY MATCH ── */}
                {activeGame === 'memory' && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 max-w-2xl mx-auto"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                            <button onClick={() => setActiveGame(null)} className="px-4 py-2 bg-gray-50 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors font-bold text-sm w-fit">← Back</button>
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200">Moves: <b className="text-gray-800">{moves}</b></span>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200">Matched: <b className="text-indigo-800">{matchCount}/{CARD_EMOJIS.length}</b></span>
                                <button onClick={resetMemory} className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-red-500 hover:bg-red-50 bg-white border border-gray-200 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5">
                                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                                </button>
                            </div>
                        </div>
                        {memoryWon && (
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                                className="mb-8 bg-emerald-50 border border-emerald-100 rounded-2xl p-6 text-center shadow-sm relative overflow-hidden"
                            >
                                <div className="relative z-10">
                                    <p className="text-5xl mb-4">🎉</p>
                                    <p className="font-bold text-emerald-800 text-lg md:text-xl tracking-tight leading-tight">You matched them all in {moves} moves!</p>
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mt-2 bg-white/50 inline-block px-3 py-1 rounded-lg border border-emerald-100">+150 pts awarded</p>
                                    <br/>
                                    <button onClick={resetMemory} className="mt-6 px-6 py-3 bg-emerald-600 text-white rounded-xl text-sm font-bold uppercase tracking-widest shadow-sm hover:bg-emerald-700 transition-all">Play Again</button>
                                </div>
                            </motion.div>
                        )}
                        <div className="grid grid-cols-4 gap-3 md:gap-4 max-w-[400px] mx-auto">
                            {deck.map(card => (
                                <motion.button
                                    key={card.id}
                                    whileHover={{ y: card.flipped || card.matched ? 0 : -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => flipCard(card.id)}
                                    className={`aspect-square rounded-xl text-3xl md:text-4xl flex items-center justify-center border transition-all font-bold shadow-sm relative
                                        ${card.matched ? 'bg-emerald-50 border-emerald-200 opacity-60'
                                            : card.flipped ? 'bg-white border-indigo-400 shadow-sm ring-2 ring-indigo-50'
                                                : 'bg-indigo-600 border-indigo-500 text-white cursor-pointer hover:bg-indigo-700'}`}
                                >
                                    {card.flipped || card.matched ? (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{card.emoji}</motion.div>
                                    ) : (
                                        <span className="text-indigo-300/40 text-lg md:text-xl font-bold font-mono">?</span>
                                    )}
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* ── FREQUENCY FINDER ── */}
                {activeGame === 'freq' && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 max-w-2xl mx-auto"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <button onClick={() => setActiveGame(null)} className="px-4 py-2 bg-gray-50 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors font-bold text-sm w-fit">← Back</button>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100">Round {freqIdx + 1} of {FREQ_CHALLENGES.length}</span>
                        </div>
                        {!freqDone ? (
                            <div className="space-y-6 md:space-y-8">
                                <div className="text-center">
                                    <p className="text-6xl mb-4">🎵</p>
                                    <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">Hint: <span className="text-gray-800 bg-gray-100 px-2 py-1 rounded-md ml-1">{FREQ_CHALLENGES[freqIdx].hint}</span></p>
                                </div>
                                <motion.button
                                    whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                                    onClick={playTarget}
                                    className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold uppercase tracking-widest text-sm shadow-sm flex items-center justify-center gap-3"
                                >
                                    <span className="text-xl">🔊</span> Play Target Sound
                                </motion.button>
                                <div className="bg-gray-50 p-6 md:p-8 rounded-2xl border border-gray-100">
                                    <label className="text-xs font-bold uppercase tracking-widest text-gray-500 block mb-6 text-center">
                                        Your Guess: <span className="text-2xl text-indigo-600 ml-2">{guess} Hz</span>
                                    </label>
                                    <input type="range" min="20" max="8000" value={guess} onChange={e => setGuess(Number(e.target.value))}
                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                    />
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-3">
                                        <span>20 Hz</span><span>8000 Hz</span>
                                    </div>
                                </div>
                                {freqResult && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-sm font-bold text-indigo-700 text-center"
                                    >
                                        {freqResult}
                                    </motion.div>
                                )}
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                        onClick={submitGuess}
                                        disabled={!!freqResult}
                                        className="flex-1 py-4 bg-indigo-600 text-white rounded-xl font-bold uppercase tracking-widest text-sm shadow-sm disabled:opacity-50 hover:bg-indigo-700 transition-all"
                                    >
                                        Submit Guess 🎯
                                    </motion.button>
                                </div>
                                <div className="flex justify-center items-center gap-3 text-[10px] uppercase font-bold tracking-widest text-gray-400">
                                    <span>Score so far</span>
                                    <span className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-lg border border-amber-200">{freqScore} pts</span>
                                </div>
                            </div>
                        ) : (
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
                                <div className="text-7xl mb-6">🎯</div>
                                <h3 className="text-3xl font-bold text-gray-800 tracking-tight leading-tight mb-2">Challenge Complete!</h3>
                                <p className="text-base text-gray-500 font-bold mb-6">Final Score: <span className="font-bold text-indigo-600 text-lg">{freqScore} pts</span></p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
                                    <button onClick={resetFreq} className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors w-full sm:w-auto">
                                        <RotateCcw className="h-4 w-4 inline mr-2" />Play Again
                                    </button>
                                    <button onClick={() => setActiveGame(null)} className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold uppercase tracking-widest shadow-sm hover:bg-indigo-700 transition-all w-full sm:w-auto">
                                        Back to Games
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                )}

                {/* ── SOUND SORTER ── */}
                {activeGame === 'sorter' && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 max-w-2xl mx-auto text-center"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <button onClick={() => setActiveGame(null)} className="px-4 py-2 bg-gray-50 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors font-bold text-sm w-fit">← Back</button>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-100">Item {sorterIdx + 1} of {SOUND_ITEMS.length}</span>
                        </div>

                        {!sorterDone ? (
                            <div className="space-y-8">
                                <div className="mb-4 text-center">
                                    <h3 className="text-xl font-bold text-gray-800">Is this sound Safe or Dangerous?</h3>
                                    <p className="text-sm text-gray-500 mt-1">Protect your hearing by knowing the limits!</p>
                                </div>

                                <motion.div
                                    key={sorterIdx}
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="w-48 h-48 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 mx-auto flex flex-col items-center justify-center relative overflow-hidden shadow-inner"
                                >
                                    <span className="text-7xl mb-2">{SOUND_ITEMS[sorterIdx].emoji}</span>
                                    <span className="text-lg font-bold text-gray-700">{SOUND_ITEMS[sorterIdx].name}</span>

                                    <AnimatePresence>
                                        {sorterFeedback && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0 }}
                                                className={`absolute inset-0 flex flex-col items-center justify-center p-4 text-center ${sorterFeedback.correct ? 'bg-emerald-500/90' : 'bg-red-500/90'} text-white`}
                                            >
                                                <span className="text-3xl mb-2">{sorterFeedback.correct ? '✅ Correct!' : '❌ Oops!'}</span>
                                                <p className="text-xs font-medium leading-tight">{sorterFeedback.fact}</p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>

                                <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                                    <button
                                        disabled={!!sorterFeedback}
                                        onClick={() => handleSort('safe')}
                                        className="py-4 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-2xl font-bold uppercase tracking-widest text-sm hover:bg-emerald-200 transition-all disabled:opacity-50"
                                    >
                                        ✅ Safe
                                    </button>
                                    <button
                                        disabled={!!sorterFeedback}
                                        onClick={() => handleSort('danger')}
                                        className="py-4 bg-red-100 text-red-700 border border-red-200 rounded-2xl font-bold uppercase tracking-widest text-sm hover:bg-red-200 transition-all disabled:opacity-50"
                                    >
                                        ⚠️ Danger
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="py-8">
                                <div className="text-7xl mb-6">👂</div>
                                <h3 className="text-3xl font-bold text-gray-800 mb-2">Sorting Mastery!</h3>
                                <p className="text-base text-gray-500 mb-6">You got <span className="text-indigo-600 font-bold">{sorterScore}/{SOUND_ITEMS.length}</span> correct!</p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <button onClick={resetSorter} className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors w-full sm:w-auto">
                                        <RotateCcw className="h-4 w-4 inline mr-2" />Try Again
                                    </button>
                                    <button onClick={() => setActiveGame(null)} className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold uppercase tracking-widest shadow-sm hover:bg-indigo-700 transition-all w-full sm:w-auto">
                                        Done
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}

                {/* ── DECIBEL DASH ── */}
                {activeGame === 'dash' && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 max-w-2xl mx-auto text-center"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <button onClick={() => setActiveGame(null)} className="px-4 py-2 bg-gray-50 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors font-bold text-sm w-fit">← Back</button>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100">Round {dashIdx + 1} of {DECIBEL_CHALLENGES.length}</span>
                        </div>

                        {!dashDone ? (
                            <div className="space-y-8">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800">How loud is this?</h3>
                                    <p className="text-sm text-gray-500 mt-1">Choose the correct decibel level!</p>
                                </div>

                                <motion.div
                                    key={dashIdx}
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    className="p-8 bg-gray-50 rounded-3xl border border-gray-100 inline-block mb-4"
                                >
                                    <span className="text-8xl">{DECIBEL_CHALLENGES[dashIdx].emoji}</span>
                                    <p className="text-2xl font-bold text-gray-800 mt-4">{DECIBEL_CHALLENGES[dashIdx].name}</p>
                                </motion.div>

                                <div className="grid grid-cols-1 gap-3 max-w-md mx-auto">
                                    {DECIBEL_CHALLENGES[dashIdx].options.map((opt, i) => {
                                        const isCorrect = DECIBEL_CHALLENGES[dashIdx].correct === i;
                                        const isSelected = dashSelected === i;
                                        return (
                                            <button
                                                key={i}
                                                disabled={dashSelected !== null}
                                                onClick={() => handleDashGuess(i)}
                                                className={`py-4 rounded-2xl border-2 font-bold transition-all text-lg
                                                    ${dashSelected !== null
                                                        ? isCorrect
                                                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                            : isSelected
                                                                ? 'border-red-500 bg-red-50 text-red-700'
                                                                : 'border-gray-100 text-gray-300'
                                                        : 'border-gray-100 bg-white text-gray-700 hover:border-rose-400 hover:bg-rose-50'}`}
                                            >
                                                {opt} {dashSelected !== null && isCorrect && '✨'}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div className="py-8">
                                <div className="text-7xl mb-6">🚀</div>
                                <h3 className="text-3xl font-bold text-gray-800 mb-2">Dash Finished!</h3>
                                <p className="text-base text-gray-500 mb-6">Total score: <span className="text-indigo-600 font-bold">{dashScore * 40} pts</span></p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <button onClick={resetDash} className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors w-full sm:w-auto">
                                        <RotateCcw className="h-4 w-4 inline mr-2" />Try Again
                                    </button>
                                    <button onClick={() => setActiveGame(null)} className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold uppercase tracking-widest shadow-sm hover:bg-indigo-700 transition-all w-full sm:w-auto">
                                        Back to Menu
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Score overview */}
            {!activeGame && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
                    className="bg-white/80 backdrop-blur-xl border border-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] p-6 md:p-8 overflow-hidden relative"
                >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-50 rounded-full blur-3xl transform translate-x-32 -translate-y-32 pointer-events-none" />
                    <h3 className="text-base font-black text-slate-800 tracking-tight mb-6 flex items-center gap-3 relative z-10">
                        <span className="bg-amber-100 p-2 rounded-[0.8rem] text-amber-500 shadow-inner">
                            <Trophy className="h-5 w-5" />
                        </span>
                        Today's Progress
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 md:gap-6 relative z-10">
                        {GAME_CARDS.map(g => (
                            <div key={g.key} className={`flex items-center gap-4 p-4 rounded-[1.5rem] border transition-all ${g.done ? 'bg-emerald-50/50 border-emerald-100 shadow-sm' : 'bg-slate-50/50 border-slate-100'}`}>
                                <div className={`w-12 h-12 flex items-center justify-center text-2xl rounded-2xl shrink-0 shadow-sm ${g.done ? 'bg-white' : 'bg-white grayscale opacity-60'}`}>{g.emoji}</div>
                                <div>
                                    <p className="text-sm font-black text-slate-800 tracking-tight">{g.title}</p>
                                    <p className={`text-[10px] uppercase font-black tracking-widest mt-1 ${g.done ? 'text-emerald-600' : 'text-slate-400'}`}>{g.done ? '✅ Complete' : 'Not played'}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
}
