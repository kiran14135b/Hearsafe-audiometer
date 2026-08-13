import { useState, useEffect } from 'react';
import { Mic, AlertTriangle, CheckCircle2, RefreshCw, Volume2, Wifi } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    onSuccess: (noiseLvl: number) => void;
    onCancel: () => void;
}

export function EnvironmentValidator({ onSuccess, onCancel }: Props) {
    const [noiseLevels, setNoiseLevels] = useState<number[]>([]);
    const [isChecking, setIsChecking] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [simulateHighNoise, setSimulateHighNoise] = useState(false);

    const averageNoise = noiseLevels.length
        ? Math.round(noiseLevels.reduce((a, b) => a + b, 0) / noiseLevels.length) : 0;
    const latestNoise = noiseLevels[noiseLevels.length - 1] ?? 0;
    const isTooNoisy = averageNoise > 40;
    const progressPercent = Math.min(100, (noiseLevels.length / 10) * 100);

    const getNoiseColor = (db: number) => {
        if (db <= 30) return { bar: 'bg-emerald-400', text: 'text-emerald-600', bg: 'bg-emerald-50' };
        if (db <= 40) return { bar: 'bg-amber-400', text: 'text-amber-600', bg: 'bg-amber-50' };
        return { bar: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50' };
    };
    const noiseColor = getNoiseColor(latestNoise);

    const startCheck = () => {
        setIsChecking(true);
        setIsFinished(false);
        setNoiseLevels([]);
        let count = 0;
        const interval = setInterval(() => {
            count++;
            const baseNoise = simulateHighNoise ? 45 : 32;
            const variance = Math.floor(Math.random() * 8) - 4;
            setNoiseLevels(prev => [...prev, baseNoise + variance]);
            if (count >= 10) {
                clearInterval(interval);
                setIsChecking(false);
                setIsFinished(true);
            }
        }, 500);
    };

    useEffect(() => {
        startCheck();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [simulateHighNoise]);

    const secondsLeft = ((10 - noiseLevels.length) * 0.5).toFixed(1);

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5 text-white">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                        <Mic className={`w-5 h-5 ${isChecking ? 'animate-pulse' : ''}`} />
                    </div>
                    <div>
                        <h2 className="font-bold text-lg">Environment Check</h2>
                        <p className="text-indigo-200 text-xs">Measuring ambient noise for 5 seconds</p>
                    </div>
                    <div className="ml-auto flex items-center gap-1.5">
                        <Wifi className="w-4 h-4 text-white/60" />
                        <span className="text-xs text-white/60">{isChecking ? `${secondsLeft}s left` : isFinished ? 'Complete' : 'Ready'}</span>
                    </div>
                </div>
                {/* Collection progress bar */}
                <div className="mt-4 w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                </div>
            </div>

            <div className="p-6 space-y-5">
                {/* Live Meter */}
                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                    <div className="flex items-end justify-between mb-4">
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Live Reading</p>
                            <div className="flex items-baseline gap-1.5">
                                <span className={`text-5xl font-black ${noiseLevels.length > 0 ? noiseColor.text : 'text-gray-300'}`}>
                                    {noiseLevels.length > 0 ? latestNoise : '--'}
                                </span>
                                <span className="text-base font-bold text-gray-400">dB SPL</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Average</p>
                            <p className={`text-2xl font-black ${isFinished ? (isTooNoisy ? 'text-red-600' : 'text-emerald-600') : 'text-gray-400'}`}>
                                {noiseLevels.length > 0 ? averageNoise : '--'}<span className="text-sm font-bold"> dB</span>
                            </p>
                        </div>
                    </div>

                    {/* Waveform-style mini bars */}
                    <div className="flex items-end gap-0.5 h-12 mb-3">
                        {Array.from({ length: 20 }).map((_, i) => {
                            const readingIdx = Math.floor(i * (noiseLevels.length / 20));
                            const val = noiseLevels[readingIdx];
                            const height = val ? `${Math.min(100, (val / 60) * 100)}%` : '8%';
                            const color = val > 40 ? 'bg-red-400' : val > 30 ? 'bg-amber-400' : 'bg-emerald-400';
                            return (
                                <div key={i} className="flex-1 bg-gray-200 rounded-t-sm overflow-hidden flex items-end">
                                    <div className={`w-full ${val ? color : 'bg-gray-200'} rounded-t-sm transition-all duration-300`}
                                        style={{ height }} />
                                </div>
                            );
                        })}
                    </div>

                    {/* Scale markers */}
                    <div className="flex justify-between text-xs text-gray-400 font-medium">
                        <span>Quiet (20dB)</span>
                        <span className="text-amber-500">Limit (40dB)</span>
                        <span className="text-red-500">Noisy (60dB+)</span>
                    </div>

                    {/* Main bar */}
                    <div className="mt-3 w-full h-2 bg-gray-100 rounded-full overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-full flex">
                            <div className="w-[50%] border-r-2 border-gray-300" />
                        </div>
                        {noiseLevels.length > 0 && (
                            <motion.div animate={{ width: `${Math.min(100, (latestNoise / 60) * 100)}%` }}
                                transition={{ type: 'spring', stiffness: 300 }}
                                className={`h-full rounded-full ${noiseColor.bar}`} />
                        )}
                    </div>
                </div>

                {/* Result panel */}
                <AnimatePresence>
                    {isFinished && (
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                            {isTooNoisy ? (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-bold text-red-800 text-sm">Environment too noisy</p>
                                        <p className="text-red-600 text-sm mt-0.5">
                                            Average is <strong>{averageNoise} dB SPL</strong> (limit ≤40dB). Please relocate or close windows/doors.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-bold text-emerald-800 text-sm">Environment validated ✓</p>
                                        <p className="text-emerald-600 text-sm mt-0.5">
                                            Average noise <strong>{averageNoise} dB SPL</strong> — within acceptable range. Ready to proceed.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Demo toggle */}
                <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer select-none">
                    <div className={`relative w-8 h-4 rounded-full transition-colors ${simulateHighNoise ? 'bg-red-400' : 'bg-gray-200'}`}
                        onClick={() => setSimulateHighNoise(v => !v)}>
                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${simulateHighNoise ? 'left-4' : 'left-0.5'}`} />
                    </div>
                    <Volume2 className="w-3 h-3" />Simulate high-noise environment (demo)
                </label>

                {/* Action buttons */}
                <div className="flex gap-3">
                    {isChecking ? (
                        <button disabled className="flex-1 py-3.5 rounded-xl bg-gray-100 text-gray-400 font-bold text-sm flex items-center justify-center gap-2 cursor-not-allowed">
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Measuring... ({secondsLeft}s left)
                        </button>
                    ) : isTooNoisy ? (
                        <>
                            <button onClick={onCancel} className="py-3.5 px-5 rounded-xl bg-white border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition">
                                Cancel
                            </button>
                            <button onClick={startCheck} className="flex-1 py-3.5 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition flex items-center justify-center gap-2 shadow-md shadow-red-200">
                                <RefreshCw className="w-4 h-4" />Retry Check
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={onCancel} className="py-3.5 px-5 rounded-xl bg-white border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition">
                                Cancel
                            </button>
                            <button onClick={() => onSuccess(averageNoise)}
                                className="flex-1 py-3.5 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition shadow-md shadow-indigo-200 flex items-center justify-center gap-2">
                                Continue to Conditioning →
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
