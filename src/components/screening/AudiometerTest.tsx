import { useState, useEffect } from 'react';
import { Volume2, Play, CheckCircle2, XCircle, AlertTriangle, SkipForward } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { playAudiometerTone } from '../../lib/audio';

interface Props {
    ear: 'Left' | 'Right';
    onComplete: (data: Record<number, number | 'NR'>, reliability: number, aiFlag: boolean) => void;
    onCancel: () => void;
}

// Standard screening frequency sequence
const FREQ_SEQUENCE = [500, 1000, 2000, 4000, 6000, 8000];
const ALL_FREQS = [500, 1000, 2000, 4000, 6000, 8000];
const DB_LEVELS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90];
const START_INTENSITY = 20;
const MAX_INTENSITY = 80;
const STEP_SIZE = 10;

// Ear-specific colour theme
const THEME = {
    Right: {
        gradient: 'from-red-500 to-rose-600',
        bg: 'bg-red-50', border: 'border-red-200',
        text: 'text-red-700', ring: 'ring-red-200',
        dot: 'bg-red-500', bar: 'bg-red-500',
        symbol: '○', btn: 'bg-red-600 hover:bg-red-700 shadow-red-200',
        btnOutline: 'border-red-300 text-red-700 hover:bg-red-50',
        label: 'Right (R)',
    },
    Left: {
        gradient: 'from-blue-500 to-indigo-600',
        bg: 'bg-blue-50', border: 'border-blue-200',
        text: 'text-blue-700', ring: 'ring-blue-200',
        dot: 'bg-blue-500', bar: 'bg-blue-500',
        symbol: '✕', btn: 'bg-blue-600 hover:bg-blue-700 shadow-blue-200',
        btnOutline: 'border-blue-300 text-blue-700 hover:bg-blue-50',
        label: 'Left (L)',
    },
};

export function AudiometerTest({ ear, onComplete, onCancel }: Props) {
    const [freqIndex, setFreqIndex] = useState(0);
    const [intensity, setIntensity] = useState(START_INTENSITY);
    const [results, setResults] = useState<Record<number, number | 'NR'>>({});
    const [silentTrialDone, setSilentTrialDone] = useState(false);
    const [isSilentTrial, setIsSilentTrial] = useState(false);
    const [falsePositives, setFalsePositives] = useState(0);
    const [tonePlayed, setTonePlayed] = useState(false);
    const [lastResponse, setLastResponse] = useState<'heard' | 'not_heard' | null>(null);

    const t = THEME[ear];
    const currentFreq = FREQ_SEQUENCE[freqIndex];
    const progressPercent = Math.round((freqIndex / FREQ_SEQUENCE.length) * 100);

    useEffect(() => {
        if (!silentTrialDone && freqIndex > 2 && Math.random() < 0.3) {
            setIsSilentTrial(true);
            setSilentTrialDone(true);
        } else {
            setIsSilentTrial(false);
        }
        setTonePlayed(false);
        setLastResponse(null);
    }, [freqIndex, silentTrialDone]);

    const playTone = () => {
        setTonePlayed(true);
        const displayVol = isSilentTrial ? 0 : intensity;

        // Play actual sound if not silent trial
        if (!isSilentTrial) {
            playAudiometerTone(currentFreq, intensity, 1500);
        }

        toast(() => (
            <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center animate-pulse ${ear === 'Left' ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-600'}`}>
                    <Volume2 className="w-5 h-5" />
                </div>
                <div>
                    <p className="text-sm font-bold text-gray-900">{isSilentTrial ? '🤫 Silent Trial — No Tone' : '🔊 Playing Tone'}</p>
                    <p className="text-xs text-gray-500">{ear} Ear · {currentFreq} Hz · {displayVol} dB HL</p>
                </div>
            </div>
        ), { duration: 1600, id: `tone-${currentFreq}-${intensity}` });
    };

    const handleNextFreq = (threshold: number | 'NR') => {
        setLastResponse(threshold === 'NR' ? 'not_heard' : 'heard');
        setTimeout(() => {
            const newResults = { ...results, [currentFreq]: threshold };
            setResults(newResults);

            if (freqIndex === FREQ_SEQUENCE.length - 1) {
                finishTest(newResults);
            } else {
                setFreqIndex(i => i + 1);
                setIntensity(START_INTENSITY);
            }
        }, 300);
    };

    const finishTest = (finalResults: Record<number, number | 'NR'>) => {
        let reliabilityPenalty = 0;
        let flag = false;

        if (falsePositives > 0) reliabilityPenalty += 20;

        const h8k = finalResults[8000];
        const h2k = finalResults[2000];
        if (h8k && h8k !== 'NR' && h8k <= 40 && h2k === 'NR') { reliabilityPenalty += 20; flag = true; }
        if (reliabilityPenalty >= 40) flag = true;

        onComplete(finalResults, Math.max(0, 100 - reliabilityPenalty), flag);
    };

    const handleHeard = () => {
        if (isSilentTrial) {
            setFalsePositives(f => f + 1);
            setIsSilentTrial(false);
            toast.error('⚠️ False positive — responded to silent trial.', { duration: 3000 });
            setTonePlayed(false);
            return;
        }
        // In pure ascending test, "Heard" means we found the threshold.
        handleNextFreq(intensity);
    };

    const handleNotHeard = () => {
        if (isSilentTrial) {
            setIsSilentTrial(false);
            toast.success('✅ Correctly ignored silent trial.', { duration: 2000 });
            setTonePlayed(false);
            return;
        }
        if (intensity < MAX_INTENSITY) {
            setIntensity(prev => prev + STEP_SIZE);
        } else {
            handleNextFreq('NR');
        }
    };

    // Build mini audiogram data from captured results so far
    const miniAudiogram = ALL_FREQS.map(f => {
        const val = results[f];
        return { freq: f, val: val !== undefined ? (val === 'NR' ? 90 : val) : null };
    });

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div className={`bg-gradient-to-r ${t.gradient} px-6 py-5 text-white`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                            <span className="text-2xl font-black">{ear === 'Right' ? 'R' : 'L'}</span>
                        </div>
                        <div>
                            <h2 className="font-bold text-lg">{t.label} Audiometry</h2>
                            <p className="text-white/70 text-xs">Modified Hughson-Westlake Protocol</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-white/70 text-xs uppercase tracking-wide">Frequency</p>
                        <p className="font-black text-2xl">{currentFreq} <span className="text-base font-bold opacity-70">Hz</span></p>
                    </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4 flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                        <motion.div animate={{ width: `${progressPercent}%` }} transition={{ type: 'spring', stiffness: 300 }}
                            className="h-full bg-white rounded-full" />
                    </div>
                    <span className="text-xs text-white/70 font-semibold whitespace-nowrap">{freqIndex + 1} / {FREQ_SEQUENCE.length}</span>
                </div>
            </div>

            <div className="p-6 space-y-5">
                {/* Frequency chips (progress indicators) */}
                <div className="flex flex-wrap gap-1.5">
                    {FREQ_SEQUENCE.map((f, idx) => {
                        const isDone = idx < freqIndex;
                        const isNow = idx === freqIndex;
                        const val = results[f];
                        return (
                            <div key={idx}
                                className={clsx(
                                    'px-2.5 py-1 rounded-lg text-xs font-bold transition-all',
                                    isDone
                                        ? val === 'NR'
                                            ? 'bg-red-50 text-red-600 ring-1 ring-red-200'
                                            : 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200'
                                        : isNow
                                            ? 'bg-gray-900 text-white shadow'
                                            : 'bg-gray-100 text-gray-400'
                                )}>
                                {f >= 1000 ? `${f / 1000}k` : f}
                                {idx === FREQ_SEQUENCE.length - 1 && <span className="ml-0.5 opacity-60">↺</span>}
                            </div>
                        );
                    })}
                </div>

                {/* Silent trial warning */}
                <AnimatePresence>
                    {isSilentTrial && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                            className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2.5">
                            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                            <p className="text-sm font-bold text-amber-800">🤫 Silent trial active — do NOT alert the patient.</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Main test display */}
                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                    <div className="flex items-center justify-center gap-8 mb-5">
                        <div className="text-center">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Frequency</p>
                            <p className="text-4xl font-black text-gray-900">{currentFreq}
                                <span className="text-lg font-bold text-gray-400 ml-1">Hz</span>
                            </p>
                        </div>
                        <div className="w-px h-14 bg-gray-200" />
                        <div className="text-center">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Intensity</p>
                            <p className={`text-4xl font-black ${t.text}`}>
                                {isSilentTrial ? '--' : intensity}
                                <span className="text-lg font-bold text-gray-400 ml-1">dB</span>
                            </p>
                        </div>
                        <div className="w-px h-14 bg-gray-200" />
                        <div className="text-center">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Phase</p>
                            <p className="text-sm font-bold text-gray-700 bg-white rounded-lg px-2 py-1 border border-gray-200">
                                Ascending
                            </p>
                        </div>
                    </div>

                    {/* dB scale indicator */}
                    <div className="mb-4">
                        <div className="flex justify-between text-xs font-medium text-gray-400 mb-1">
                            {DB_LEVELS.filter((_, i) => i % 2 === 0).map(d => (
                                <span key={d}>{d}</span>
                            ))}
                        </div>
                        <div className="relative h-2 bg-gradient-to-r from-emerald-200 via-amber-200 to-red-300 rounded-full">
                            {!isSilentTrial && (
                                <motion.div
                                    animate={{ left: `${((intensity - 0) / 90) * 100}%` }}
                                    transition={{ type: 'spring', stiffness: 400 }}
                                    className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-md ${t.dot}`}
                                    style={{ left: `${((intensity - 0) / 90) * 100}%` }}
                                />
                            )}
                        </div>
                        <p className="text-center text-xs text-gray-400 mt-1">dB HL Scale</p>
                    </div>
                </div>

                {/* Mini audiogram of captured results */}
                {Object.keys(results).length > 0 && (
                    <div className={`${t.bg} ${t.border} border rounded-xl p-3`}>
                        <p className={`text-xs font-bold ${t.text} uppercase tracking-wide mb-2`}>Captured thresholds so far</p>
                        <div className="flex items-end gap-1 h-14">
                            {miniAudiogram.map(({ freq, val }) => {
                                const isCapt = val !== null;
                                const height = isCapt ? `${Math.min(100, (val! / 90) * 100)}%` : '0%';
                                const isNR = results[freq] === 'NR';
                                return (
                                    <div key={freq} className="flex-1 flex flex-col items-center gap-0.5">
                                        <div className="w-full flex items-end justify-center h-10">
                                            {isCapt && (
                                                <div className={`w-full rounded-t-sm ${isNR ? 'bg-red-400' : t.bar} opacity-80`}
                                                    style={{ height }} />
                                            )}
                                        </div>
                                        <span className="text-[9px] text-gray-400 font-medium">
                                            {freq >= 1000 ? `${freq / 1000}k` : freq}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Reliability indicator */}
                {falsePositives > 0 && (
                    <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                        <p className="text-xs font-semibold text-amber-700">{falsePositives} false positive(s) logged this session</p>
                    </div>
                )}

                {/* Play button + Response buttons */}
                <div className="space-y-3">
                    <AnimatePresence>
                        {lastResponse && (
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                                className={`text-center text-xs font-bold py-1.5 rounded-lg ${lastResponse === 'heard' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                                {lastResponse === 'heard' ? '✓ Threshold recorded — advancing' : 'Not heard — adjusting intensity'}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="text-center mb-1">
                        <p className="text-sm font-bold text-indigo-700 bg-indigo-50 inline-block px-3 py-1 rounded-full">
                            {!tonePlayed ? 'Step 1: Present Tone' : 'Step 2: Record Response'}
                        </p>
                    </div>

                    <button onClick={playTone}
                        className={clsx(
                            "w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] shadow-md",
                            !tonePlayed
                                ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 animate-pulse-soft ring-4 ring-indigo-50"
                                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        )}>
                        <Play className="w-5 h-5 fill-current" />
                        {tonePlayed ? 'Play Tone Again' : 'Play Tone'}
                    </button>

                    {tonePlayed && (
                        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                            className="grid grid-cols-2 gap-3">
                            <button onClick={handleHeard}
                                className={`py-4 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.97] shadow-sm ${t.btnOutline}`}>
                                <CheckCircle2 className="w-5 h-5" />Heard ✓
                            </button>
                            <button onClick={handleNotHeard}
                                className="py-4 rounded-xl border-2 border-gray-200 text-gray-600 font-bold text-sm bg-white hover:bg-gray-50 flex items-center justify-center gap-2 transition-all active:scale-[0.97]">
                                <XCircle className="w-5 h-5 text-gray-400" />Not Heard
                            </button>
                        </motion.div>
                    )}
                </div>

                {/* Skip / Cancel */}
                <div className="flex justify-between pt-1 border-t border-gray-100">
                    <button onClick={onCancel} className="text-xs text-gray-400 hover:text-red-500 font-medium flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-red-50">
                        <XCircle className="w-3.5 h-3.5" />Cancel Test
                    </button>
                    {freqIndex < FREQ_SEQUENCE.length - 1 && (
                        <button onClick={() => { setResults(prev => ({ ...prev, [currentFreq]: 'NR' })); setFreqIndex(i => i + 1); setIntensity(START_INTENSITY); }}
                            className="text-xs text-gray-400 hover:text-gray-600 font-medium flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-gray-100">
                            Skip frequency <SkipForward className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
