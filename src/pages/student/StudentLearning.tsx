import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Lock, PlayCircle, ChevronRight, X, Play, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useStudentProfile } from '../../hooks/student/useStudentProfile';

const MODULES = [
    {
        id: 1,
        title: 'How Do Ears Work?',
        emoji: '👂',
        progress: 100,
        lessons: 4,
        color: 'from-blue-500 to-indigo-600',
        lightColor: 'bg-blue-50 border-blue-100',
        completed: true,
        description: 'Learn the amazing journey of sound from the outside world to your brain.',
    },
    {
        id: 2,
        title: 'Protecting Your Hearing',
        emoji: '🛡️',
        progress: 60,
        lessons: 5,
        color: 'from-green-500 to-emerald-600',
        lightColor: 'bg-green-50 border-green-100',
        completed: false,
        description: 'Discover how to keep your ears healthy and safe from loud sounds.',
    },
    {
        id: 3,
        title: 'Sound & Frequencies',
        emoji: '🎵',
        progress: 20,
        lessons: 4,
        color: 'from-purple-500 to-violet-600',
        lightColor: 'bg-purple-50 border-purple-100',
        completed: false,
        description: 'Explore different sound frequencies from low rumbles to high pitches.',
    },
    {
        id: 4,
        title: 'Hearing Technology',
        emoji: '🔊',
        progress: 0,
        lessons: 3,
        color: 'from-pink-500 to-rose-600',
        lightColor: 'bg-pink-50 border-pink-100',
        completed: false,
        locked: true,
        description: 'Learn about hearing aids, cochlear implants, and other cool tech.',
    },
];

const EAR_PARTS = [
    { id: 'outer', name: 'Outer Ear', emoji: '👂', color: 'bg-amber-100 border-amber-300 text-amber-800', info: 'The outer ear collects sound waves and funnels them into your ear canal. The curvy shape helps determine which direction sounds come from!' },
    { id: 'canal', name: 'Ear Canal', emoji: '🌀', color: 'bg-blue-100 border-blue-300 text-blue-800', info: 'The ear canal is about 2.5cm long. It carries sound waves to the eardrum and produces earwax to protect against dust and bacteria.' },
    { id: 'eardrum', name: 'Eardrum', emoji: '🥁', color: 'bg-violet-100 border-violet-300 text-violet-800', info: 'The eardrum is a thin membrane that vibrates when sound waves hit it — like a drum! These vibrations travel to the middle ear.' },
    { id: 'ossicles', name: 'Tiny Bones', emoji: '🦴', color: 'bg-green-100 border-green-300 text-green-800', info: 'The malleus, incus, and stapes are 3 of the tiniest bones in your body! They amplify sound vibrations and pass them to the cochlea.' },
    { id: 'cochlea', name: 'Cochlea', emoji: '🐌', color: 'bg-pink-100 border-pink-300 text-pink-800', info: 'The snail-shaped cochlea converts vibrations into electrical signals using thousands of tiny hair cells. Different parts respond to different pitches!' },
    { id: 'nerve', name: 'Hearing Nerve', emoji: '⚡', color: 'bg-teal-100 border-teal-300 text-teal-800', info: 'The auditory nerve carries electrical signals from the cochlea to your brain, which then interprets them as sound!' },
];

const QUIZ_QUESTIONS = [
    {
        q: "What do hair cells in the cochlea do?",
        options: ['Make earwax', 'Convert vibrations to electrical signals', 'Amplify sound', 'Protect the eardrum'],
        correct: 1,
        emoji: '🐌'
    },
    {
        q: "What is the normal hearing threshold?",
        options: ['Below 10 dB', 'Below 25 dB', 'Below 50 dB', 'Below 80 dB'],
        correct: 1,
        emoji: '📊'
    },
    {
        q: "Which of these is SAFEST for your ears?",
        options: ['Headphones at max volume', 'Using a cotton swab inside your ear', 'Wearing earplugs at concerts', 'Standing near speakers'],
        correct: 2,
        emoji: '🛡️'
    },
];

export default function StudentLearning() {
    const [activeModule, setActiveModule] = useState<number | null>(null);
    const [openCourse, setOpenCourse] = useState<any>(null);
    const [activeLessonIdx, setActiveLessonIdx] = useState(0);
    // localLessonsDone tracks how many lessons have been completed IN THIS SESSION.
    // It starts from the module's DB-backed progress and increments locally after each
    // successful save — so we don't rely on the stale openCourse snapshot.
    const [localLessonsDone, setLocalLessonsDone] = useState(0);
    // hasStartedLesson: true only after user clicks Play on current lesson.
    // Prevents 'Mark as Complete' from appearing before studying.
    const [hasStartedLesson, setHasStartedLesson] = useState(false);
    const [selectedPart, setSelectedPart] = useState<string | null>(null);
    const [quizStep, setQuizStep] = useState(0);
    const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
    const [quizDone, setQuizDone] = useState(false);
    const [playingVideo, setPlayingVideo] = useState(false);
    const [view, setView] = useState<'modules' | 'anatomy' | 'quiz'>('modules');
    const [frequency, setFrequency] = useState(1000);
    const [playingSound, setPlayingSound] = useState(false);

    const { data: student } = useStudentProfile();
    const queryClient = useQueryClient();

    // Fetch learning progress from Supabase
    const { data: progressData, isLoading } = useQuery({
        queryKey: ['studentProgress', student?.id, 'lesson'],
        queryFn: async () => {
            if (!student?.id) return [] as any[];
            const { data, error } = await supabase
                .from('student_progress')
                .select('*')
                .eq('student_id', student.id)
                .eq('module_type', 'lesson');
            if (error) throw error;
            return data as any[];
        },
        enabled: !!student?.id
    });

    // Mutation to save lesson progress to Supabase
    const saveProgressMutation = useMutation({
        mutationFn: async ({ moduleId, score, completed }: { moduleId: string, score: number, completed: boolean }) => {
            if (!student?.id) throw new Error('Student profile not ready. Please wait a moment and try again.');
            const upsertData: any = {
                student_id: student.id,
                module_type: 'lesson',
                module_id: moduleId,
                score: score,
                completed: completed,
                last_played: new Date().toISOString()
            };

            // Check if row exists to decide insert vs update (avoids unique constraint errors)
            const { data: existingRecords, error: fetchErr } = await (supabase as any)
                .from('student_progress')
                .select('id')
                .eq('student_id', student.id)
                .eq('module_type', 'lesson')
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
            queryClient.invalidateQueries({ queryKey: ['studentProgress'] });
            queryClient.invalidateQueries({ queryKey: ['studentProgressPoints'] });
        }
    });

    // Merge static modules with dynamic DB progress
    const dynamicModules = useMemo(() => {
        // Pass 1: compute progress for each module from DB data
        const withProgress = MODULES.map(staticMod => {
            const dbProgress = progressData?.find(p => p.module_id === String(staticMod.id));
            if (dbProgress) {
                const lessonsDone = Math.min(dbProgress.score || 0, staticMod.lessons);
                const progressPercent = Math.round((lessonsDone / staticMod.lessons) * 100);
                return {
                    ...staticMod,
                    progress: progressPercent,
                    completed: dbProgress.completed || progressPercent === 100,
                    locked: false,
                };
            }
            return { ...staticMod, progress: 0, completed: false, locked: true };
        });

        // Pass 2: sequential unlock — a module is available if the previous one is completed
        return withProgress.map((mod, i) => {
            if (i === 0) return { ...mod, locked: false }; // Module 1 always open
            const prevCompleted = withProgress[i - 1].completed;
            return { ...mod, locked: mod.locked && !prevCompleted };
        });
    }, [progressData]);

    const handleLessonComplete = async (modId: number, totalLessons: number) => {
        const nextScore = localLessonsDone + 1;
        const isCompleted = nextScore >= totalLessons;
        try {
            await saveProgressMutation.mutateAsync({
                moduleId: String(modId),
                score: nextScore,
                completed: isCompleted
            });
            // Immediately update local count so subsequent lessons show the button
            setLocalLessonsDone(nextScore);
            toast.success(`Lesson ${nextScore} complete! ${isCompleted ? 'Module finished! 🎉' : ''}`);
        } catch (e: any) {
            console.error("Lesson Save Error", e);
            toast.error(e?.message || JSON.stringify(e) || "Failed to save progress.");
        }
    };

    const playFrequency = (freq: number) => {
        if (typeof window === 'undefined') return;
        setPlayingSound(true);
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 1.5);
        setTimeout(() => setPlayingSound(false), 1500);
    };

    const handleQuizAnswer = (idx: number) => {
        const newAnswers = [...quizAnswers, idx];
        setQuizAnswers(newAnswers);
        if (quizStep < QUIZ_QUESTIONS.length - 1) {
            setTimeout(() => setQuizStep(s => s + 1), 800);
        } else {
            setTimeout(async () => {
                setQuizDone(true);
                // Save quiz completion to Supabase
                const finalScore = newAnswers.filter((a, i) => a === QUIZ_QUESTIONS[i].correct).length;
                if (student?.id) {
                    try {
                        await saveProgressMutation.mutateAsync({
                            moduleId: 'quick_quiz',
                            score: finalScore * 20,
                            completed: true
                        });
                        toast.success('Quiz results saved!');
                    } catch (e: any) {
                        console.error("Quiz Save Error", e);
                        toast.error(e?.message || JSON.stringify(e) || 'Could not save quiz data.');
                    }
                }
            }, 800);
        }
    };

    const score = quizAnswers.filter((a, i) => a === QUIZ_QUESTIONS[i].correct).length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">📚 Learning Center</h1>
                <p className="text-sm text-gray-500 mt-1">Explore how your ears work and level up your hearing knowledge!</p>
            </motion.div>

            {/* Tab nav */}
            <div className="flex gap-2">
                {[
                    { key: 'modules', label: '📖 Courses', },
                    { key: 'anatomy', label: '🧬 Ear Anatomy' },
                    { key: 'quiz', label: '🧠 Quick Quiz' },
                ].map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setView(tab.key as any)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${view === tab.key
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* MODULES VIEW */}
            {view === 'modules' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {isLoading ? (
                        <div className="col-span-1 md:col-span-2 flex justify-center py-12">
                            <Loader2 className="h-8 w-8 text-violet-500 animate-spin" />
                        </div>
                    ) : dynamicModules.map((mod) => (
                        <div
                            key={mod.id}
                            className={`bg-white rounded-2xl border overflow-hidden transition-all duration-200 relative group
                                ${mod.locked ? 'opacity-75 bg-gray-50 border-gray-200 shadow-sm' : 'border-gray-200 shadow-sm hover:shadow-md cursor-pointer'} 
                                ${activeModule === mod.id ? 'ring-2 ring-indigo-500 border-transparent' : ''}`}
                            onClick={() => !mod.locked && setActiveModule(activeModule === mod.id ? null : mod.id)}
                        >
                            <div className={`flex items-center justify-between p-5 relative overflow-hidden bg-gradient-to-r ${mod.color}`}>
                                <div className="flex items-center gap-4 relative z-10">
                                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl shadow-sm">
                                        {mod.emoji}
                                    </div>
                                    <div>
                                        <p className="text-white font-bold text-lg">{mod.title}</p>
                                        <p className="text-white/80 text-xs font-semibold uppercase tracking-wider">{mod.lessons} lessons</p>
                                    </div>
                                </div>
                                <div className="relative z-10 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                                    {mod.locked ? <Lock className="h-4 w-4 text-white" /> :
                                        mod.completed ? <CheckCircle className="h-4 w-4 text-white" /> :
                                            <PlayCircle className="h-4 w-4 text-white" />}
                                </div>
                            </div>
                            <div className="p-5">
                                <p className="text-sm text-gray-600 mb-5">{mod.description}</p>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full bg-gradient-to-r ${mod.color}`}
                                            style={{ width: `${mod.progress}%` }}
                                        />
                                    </div>
                                    <span className="text-xs font-bold text-gray-700 w-8 text-right">{mod.progress}%</span>
                                </div>
                                {mod.completed && (
                                    <div className="mt-4 flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100 w-max">
                                        <span className="text-xs">✅</span>
                                        <p className="text-[10px] font-bold uppercase tracking-wider">Completed!</p>
                                    </div>
                                )}
                            </div>
                            {activeModule === mod.id && (
                                <div className="border-t border-gray-100 px-5 pb-5 pt-3 bg-gray-50/50" onClick={e => e.stopPropagation()}>
                                    <div className="space-y-1">
                                        {[...Array(mod.lessons)].map((_, li) => {
                                            const currentLessonsDone = Math.round(mod.lessons * mod.progress / 100);
                                            const isDone = li < currentLessonsDone;
                                            return (
                                                <div key={li} onClick={() => {
                                                    const lessonsDoneNow = Math.round(mod.lessons * mod.progress / 100);
                                                    setOpenCourse(mod);
                                                    setLocalLessonsDone(lessonsDoneNow);
                                                    setActiveLessonIdx(li);
                                                    setPlayingVideo(false);
                                                }} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-100 cursor-pointer transition-colors">
                                                    <div className={`w-8 h-8 rounded-full flex shrink-0 items-center justify-center text-xs font-bold
                                                        ${isDone ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-gray-400 border border-gray-200'}`}>
                                                        {isDone ? '✓' : li + 1}
                                                    </div>
                                                    <p className="text-sm text-gray-700 font-medium">Lesson {li + 1}</p>
                                                    <ChevronRight className="h-4 w-4 text-gray-400 ml-auto" />
                                                </div>
                                            )
                                        })}
                                    </div>
                                    <button onClick={() => {
                                        const currentLessonsDone = Math.round(mod.lessons * mod.progress / 100);
                                        setOpenCourse(mod);
                                        setLocalLessonsDone(currentLessonsDone);
                                        setActiveLessonIdx(Math.min(currentLessonsDone, mod.lessons - 1));
                                        setPlayingVideo(false);
                                        setHasStartedLesson(false);
                                    }} className={`mt-4 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors`}>
                                        {mod.progress > 0 && mod.progress < 100 ? 'Continue Learning' : mod.completed ? 'Review Module' : 'Start Module'}
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {view === 'anatomy' && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
                        <h3 className="text-lg font-semibold text-gray-900 mb-6">Click on any part to learn about it</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {EAR_PARTS.map((part) => (
                                <button
                                    key={part.id}
                                    onClick={() => setSelectedPart(selectedPart === part.id ? null : part.id)}
                                    className={`relative overflow-hidden rounded-xl p-5 text-center transition-colors border ${part.color} 
                                        ${selectedPart === part.id 
                                            ? 'ring-2 ring-indigo-500 shadow-sm' 
                                            : 'bg-white hover:bg-gray-50'}`}
                                >
                                    <div className="text-4xl mb-3">{part.emoji}</div>
                                    <p className="text-sm font-semibold">{part.name}</p>
                                </button>
                            ))}
                        </div>
                        {selectedPart && (
                            <div className="mt-6 bg-gray-50 border border-gray-200 rounded-xl p-6 relative overflow-hidden">
                                {(() => {
                                    const p = EAR_PARTS.find(x => x.id === selectedPart)!;
                                    return (
                                        <div className="flex flex-col md:flex-row gap-5 items-start md:items-center">
                                            <div className={`shrink-0 w-16 h-16 rounded-xl flex items-center justify-center text-4xl shadow-sm border border-white ${p.color}`}>
                                                {p.emoji}
                                            </div>
                                            <div>
                                                <p className="text-lg font-bold text-gray-900 mb-1">{p.name}</p>
                                                <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">{p.info}</p>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}
                    </div>

                    {/* Sound simulator */}
                    <div className="bg-gray-900 rounded-2xl p-6 md:p-8 shadow-sm text-white">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold mb-2">
                                🎵 Sound Frequency Simulator
                            </h3>
                            <p className="text-sm text-gray-400">Move the slider to explore different frequencies and see what they sound like!</p>
                        </div>
                        
                        <div className="bg-gray-800 rounded-xl p-6 mb-6">
                            <div className="flex items-center gap-5">
                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider w-12 text-right">20 Hz</span>
                                <input
                                    type="range"
                                    min="20"
                                    max="10000"
                                    value={frequency}
                                    onChange={e => setFrequency(Number(e.target.value))}
                                    className="flex-1 h-2 bg-gray-700 rounded-full appearance-none outline-none cursor-pointer"
                                />
                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">10,000 Hz</span>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 px-2">
                            <div className="text-center sm:text-left">
                                <p className="text-3xl font-bold text-white">{frequency.toLocaleString()} Hz</p>
                                <p className="text-sm text-gray-400 mt-2 flex items-center gap-2 justify-center sm:justify-start">
                                    {frequency < 250 ? <>🐘 Very low — whale song</> :
                                        frequency < 1000 ? <>🎸 Low — bass guitar</> :
                                            frequency < 4000 ? <>🎤 Mid — human speech</> :
                                                frequency < 8000 ? <>🎼 High — flute</> : <>🦗 Very high — crickets</>}
                                </p>
                            </div>
                            <button
                                onClick={() => playFrequency(frequency)}
                                disabled={playingSound}
                                className={`px-6 py-3 rounded-xl text-sm font-semibold transition-colors ${playingSound ? 'bg-gray-800 text-gray-500' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
                            >
                                {playingSound ? 'Playing...' : 'Play Test Sound'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* QUIZ VIEW */}
            {view === 'quiz' && (
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] border border-white shadow-[0_8px_30px_rgb(0,0,0,0.06)] p-8">
                        {!quizDone ? (
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={quizStep}
                                    initial={{ opacity: 0, x: 30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -30 }}
                                >
                                    <div className="flex items-center justify-between mb-8">
                                        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Question {quizStep + 1} of {QUIZ_QUESTIONS.length}</span>
                                        <div className="flex gap-1.5">
                                            {QUIZ_QUESTIONS.map((_, i) => (
                                                <div key={i} className={`h-2 w-10 rounded-full transition-colors ${i <= quizStep ? 'bg-violet-500 shadow-sm' : 'bg-slate-100 shadow-inner'}`} />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="text-center mb-8">
                                        <p className="text-6xl mb-6 drop-shadow-md inline-block bg-white p-4 rounded-3xl shadow-sm border border-slate-50">{QUIZ_QUESTIONS[quizStep].emoji}</p>
                                        <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight leading-tight">{QUIZ_QUESTIONS[quizStep].q}</h3>
                                    </div>
                                    <div className="space-y-4">
                                        {QUIZ_QUESTIONS[quizStep].options.map((opt, oi) => {
                                            const answered = quizAnswers.length > quizStep;
                                            const chosen = quizAnswers[quizStep] === oi;
                                            const correct = QUIZ_QUESTIONS[quizStep].correct === oi;
                                            return (
                                                <motion.button
                                                    key={oi}
                                                    whileHover={!answered ? { scale: 1.02, y: -2 } : {}}
                                                    whileTap={!answered ? { scale: 0.98 } : {}}
                                                    onClick={() => !answered && handleQuizAnswer(oi)}
                                                    className={`w-full text-left px-6 py-4 rounded-[1.2rem] border-2 text-base font-bold transition-all duration-200 ${answered
                                                        ? correct ? 'border-emerald-400 bg-emerald-50 text-emerald-800 shadow-sm' :
                                                            chosen ? 'border-red-400 bg-red-50 text-red-800 shadow-sm' :
                                                                'border-slate-100 text-slate-300'
                                                        : 'border-slate-100 hover:border-violet-300 hover:bg-violet-50/50 text-slate-600 hover:text-violet-800 shadow-sm hover:shadow-md bg-white'}`}
                                                >
                                                    <span className="mr-3 inline-block w-6 text-center">{answered && correct ? '✅' : answered && chosen ? '❌' : <span className="text-slate-400">{String.fromCharCode(65 + oi)}.</span>}</span>
                                                    {opt}
                                                </motion.button>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        ) : (
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
                                <div className="text-7xl mb-6 drop-shadow-lg">{score === QUIZ_QUESTIONS.length ? '🏆' : score >= 2 ? '🎉' : '📚'}</div>
                                <h3 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">
                                    {score === QUIZ_QUESTIONS.length ? 'Perfect Score!' : score >= 2 ? 'Great Job!' : 'Keep Learning!'}
                                </h3>
                                <p className="text-base text-slate-500 mb-6 font-medium">You got <span className="font-black text-violet-600 text-lg">{score}/{QUIZ_QUESTIONS.length}</span> correct!</p>
                                <div className="inline-block bg-amber-50 border border-amber-200 text-amber-600 px-6 py-3 rounded-2xl mb-8">
                                    <p className="text-sm font-black uppercase tracking-widest">+{score * 20} points earned! 🌟</p>
                                </div>
                                <br/>
                                <button
                                    onClick={() => { setQuizStep(0); setQuizAnswers([]); setQuizDone(false); }}
                                    className="px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-[0_8px_30px_rgba(139,92,246,0.3)] hover:shadow-[0_8px_30px_rgba(139,92,246,0.5)] hover:-translate-y-1 transition-all"
                                >
                                    Try Again
                                </button>
                            </motion.div>
                        )}
                    </div>
                </div>
            )}

            {/* Course Content Modal */}
            {openCourse && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-gray-900/50" onClick={() => { setOpenCourse(null); setPlayingVideo(false); }}>
                    <div
                        onClick={e => e.stopPropagation()}
                        className="bg-white rounded-2xl shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
                    >
                        <div className={`p-6 md:p-8 text-white flex items-center justify-between bg-gradient-to-r ${openCourse.color}`}>
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded">Course Module</span>
                                    <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded">{openCourse.lessons} Lessons</span>
                                </div>
                                <h2 className="text-2xl font-bold flex items-center gap-3">
                                    <span className="text-3xl">{openCourse.emoji}</span> {openCourse.title}
                                </h2>
                            </div>
                            <button onClick={() => { setOpenCourse(null); setPlayingVideo(false); }} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                <X className="w-6 h-6 text-white" />
                            </button>
                        </div>

                            <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col lg:flex-row gap-8 bg-slate-50/50">
                                <div className="flex-1 space-y-6">
                                    {(() => {
                                        const defaultVideos = ["eQEaiZ2j9oc", "qgdqp-oPb1Q", "HMXoHKwWmU8"];
                                        const lessonTitles = ["Introduction", "Deep Dive", "Key Concepts", "Review & Quiz Prep", "Summary"];
                                        const currentVid = defaultVideos[activeLessonIdx % defaultVideos.length];
                                        const currentTitle = lessonTitles[activeLessonIdx % lessonTitles.length];
                                        // Use localLessonsDone (not openCourse.progress) — openCourse is a stale snapshot
                                        const isNextToComplete = activeLessonIdx === localLessonsDone;

                                        return (
                                            <>
                                                {playingVideo ? (
                                                    <div className="aspect-video bg-black rounded-[1.5rem] overflow-hidden shadow-lg border border-slate-200">
                                                        <iframe
                                                            width="100%"
                                                            height="100%"
                                                            src={`https://www.youtube.com/embed/${currentVid}?autoplay=1`}
                                                            title="Hearing Health Video"
                                                            frameBorder="0"
                                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                            allowFullScreen
                                                        ></iframe>
                                                    </div>
                                                ) : (
                                                    <div onClick={() => {
                                                        setPlayingVideo(true);
                                                        setHasStartedLesson(true); // unlock Mark Complete button
                                                    }} className="aspect-video bg-slate-900 rounded-[1.5rem] overflow-hidden relative shadow-lg border border-slate-200 group cursor-pointer flex items-center justify-center">
                                                        <img src={`https://img.youtube.com/vi/${currentVid}/maxresdefault.jpg`} onError={(e) => { e.currentTarget.src = `https://img.youtube.com/vi/${currentVid}/hqdefault.jpg`; }} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity duration-300 group-hover:scale-105" alt="Video thumbnail" />
                                                        <div className="w-20 h-20 bg-white/20 backdrop-blur-md border border-white/40 rounded-full flex items-center justify-center text-white shadow-xl z-10 group-hover:scale-110 transition-transform duration-300">
                                                            <div className="w-16 h-16 bg-violet-600 rounded-full flex items-center justify-center shadow-inner">
                                                                <Play className="w-8 h-8 ml-1" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                                <div className="bg-white p-6 md:p-8 rounded-[1.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
                                                    <div className="absolute top-0 right-0 w-32 h-32 bg-violet-50 rounded-full blur-3xl" />
                                                    <div className="relative z-10">
                                                        <div className="flex items-center gap-3 mb-3">
                                                            <div className="px-3 py-1 bg-violet-100 text-violet-700 rounded-lg text-[10px] font-black uppercase tracking-widest">Lesson {activeLessonIdx + 1}</div>
                                                        </div>
                                                        <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-4">{currentTitle}</h3>
                                                        <p className="text-base text-slate-600 leading-relaxed font-medium mb-6">
                                                            {activeLessonIdx === 0 ? openCourse.description : `In this lesson, we focus on ${currentTitle.toLowerCase()}. Watch the video above to learn more about this topic and understand why it is important for our daily lives!`}
                                                        </p>
                                                        {isNextToComplete && hasStartedLesson && (
                                                            <button
                                                                onClick={async () => {
                                                                    await handleLessonComplete(openCourse.id, openCourse.lessons);
                                                                    if (localLessonsDone + 1 < openCourse.lessons) {
                                                                        setActiveLessonIdx(activeLessonIdx + 1);
                                                                        setPlayingVideo(false);
                                                                        setHasStartedLesson(false); // reset for next lesson
                                                                    }
                                                                }}
                                                                className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 transition-all text-white rounded-xl text-sm font-black uppercase tracking-widest shadow-[0_4px_20px_rgba(16,185,129,0.3)] hover:shadow-[0_8px_30px_rgba(16,185,129,0.4)] hover:-translate-y-0.5 w-full sm:w-auto"
                                                            >
                                                                ✅ Mark Lesson {activeLessonIdx + 1} as Complete
                                                            </button>
                                                        )}
                                                        {isNextToComplete && !hasStartedLesson && (
                                                            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                                                                <span className="text-2xl">📺</span>
                                                                <p className="text-sm font-bold text-slate-500">
                                                                    Watch the video above to unlock lesson completion
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                                <div className="w-full lg:w-80 flex flex-col gap-4">
                                    <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm flex items-center gap-2">
                                        <span className="text-xl">📋</span> Course Content
                                    </h3>
                                    <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                                        {[...Array(openCourse.lessons)].map((_, li) => {
                                            // Use localLessonsDone for live updates within the session
                                            const isDone = li < localLessonsDone;
                                            const isViewing = li === activeLessonIdx;
                                            return (
                                                <button
                                                    key={li}
                                                    onClick={() => {
                                                        setActiveLessonIdx(li);
                                                        setPlayingVideo(false);
                                                        setHasStartedLesson(false); // reset when switching lessons
                                                    }}
                                                    className={`flex items-center gap-4 p-5 text-left border-b border-slate-50 last:border-0 transition-all duration-200 relative overflow-hidden
                                                    ${isViewing ? 'bg-violet-50/50 cursor-default' : isDone ? 'hover:bg-slate-50 opacity-90' : 'hover:bg-slate-50 opacity-60 cursor-pointer'}`}
                                                >
                                                    {isViewing && <div className="absolute left-0 top-0 bottom-0 w-1 bg-violet-500" />}
                                                    <div className={`w-8 h-8 rounded-full shadow-inner flex shrink-0 items-center justify-center text-sm font-black
                                                        ${isDone ? 'bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-600 border border-emerald-200' : isViewing ? 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 border border-slate-200'}`}>
                                                        {isDone ? '✓' : li + 1}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className={`text-sm font-bold ${isViewing ? 'text-indigo-700' : 'text-gray-700'}`}>Lesson {li + 1}</p>
                                                        <p className="text-xs font-semibold text-gray-500 mt-0.5">3 mins</p>
                                                    </div>
                                                    {isDone && <CheckCircle className="w-5 h-5 text-emerald-500" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
        </div>
    );
}
