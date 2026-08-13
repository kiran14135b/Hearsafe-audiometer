import { useState } from 'react';
import { Volume2, Play, CheckCircle2, RefreshCw, Headphones, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { playAudiometerTone } from '../../lib/audio';

interface Props {
    onSuccess: () => void;
    onCancel: () => void;
}

const INSTRUCTIONS = [
    {
        step: 1,
        title: 'Explain the task',
        detail: 'Say: "Raise your hand or say YES whenever you hear a beep — even if very quiet."',
        icon: '🗣️',
    },
    {
        step: 2,
        title: 'Play the practice tone',
        detail: '1000 Hz at 40 dB HL — a clearly audible reference tone.',
        icon: '🔊',
    },
    {
        step: 3,
        title: 'Verify response',
        detail: 'Confirm the student responds immediately and consistently.',
        icon: '✋',
    },
];

export function PreTestConditioning({ onSuccess, onCancel }: Props) {
    const [hasPlayedTone, setHasPlayedTone] = useState(false);
    const [playCount, setPlayCount] = useState(0);

    const playPracticeTone = () => {
        setHasPlayedTone(true);
        setPlayCount(n => n + 1);

        // Play an actual 1000 Hz tone at 40 dB HL for 2 seconds
        playAudiometerTone(1000, 40, 2000);

        toast(() => (
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center animate-pulse">
                    <Volume2 className="w-5 h-5" />
                </div>
                <div>
                    <p className="text-sm font-bold text-gray-900">Practice Tone Playing</p>
                    <p className="text-xs text-gray-500">1000 Hz · 40 dB HL · Right Ear</p>
                </div>
            </div>
        ), { duration: 2200, id: 'practice-tone' });
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-5 text-white">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                        <Headphones className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="font-bold text-lg">Pre-Test Conditioning</h2>
                        <p className="text-amber-100 text-xs">Confirm the student understands how to respond</p>
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-5">
                {/* Instructions */}
                <div className="space-y-3">
                    {INSTRUCTIONS.map(({ step, title, detail, icon }) => (
                        <div key={step} className={`flex items-start gap-3.5 p-4 rounded-xl border transition-all ${step === 2 && hasPlayedTone ? 'bg-indigo-50 border-indigo-200' :
                            'bg-gray-50 border-gray-100'
                            }`}>
                            <div className="w-8 h-8 rounded-full bg-white border-2 border-indigo-100 flex items-center justify-center text-sm flex-shrink-0 shadow-sm">
                                {icon}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="text-xs font-bold text-indigo-500 uppercase tracking-wide">Step {step}</span>
                                </div>
                                <p className="font-semibold text-gray-800 text-sm">{title}</p>
                                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{detail}</p>
                            </div>
                            {step < 3 && hasPlayedTone && step === 1 && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-1" />
                            )}
                        </div>
                    ))}
                </div>

                {/* Play button */}
                <button onClick={playPracticeTone}
                    className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all shadow-sm ${hasPlayedTone
                        ? 'bg-white text-gray-800 border-2 border-gray-200 hover:border-indigo-300 hover:bg-indigo-50'
                        : 'bg-gray-900 text-white hover:bg-gray-800 shadow-lg'
                        }`}>
                    <Play className="w-4 h-4 fill-current" />
                    {hasPlayedTone ? `Play Again (${playCount} played)` : 'Play Practice Tone'}
                </button>

                {/* Response check */}
                <AnimatePresence>
                    {hasPlayedTone && (
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                            className="space-y-4">
                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                                <p className="text-sm font-semibold text-amber-800">
                                    Did the student respond correctly to the practice tone?
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button onClick={onCancel}
                                    className="px-4 py-3.5 rounded-xl text-gray-500 hover:text-gray-700 font-semibold text-sm transition-colors">
                                    Cancel
                                </button>
                                <button onClick={playPracticeTone}
                                    className="flex-1 py-3.5 rounded-xl bg-white border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition flex items-center justify-center gap-2">
                                    <RefreshCw className="w-4 h-4 text-gray-400" />No, repeat tone
                                </button>
                                <button onClick={onSuccess}
                                    className="flex-[1.5] py-3.5 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition shadow-md shadow-indigo-200 flex items-center justify-center gap-2">
                                    <CheckCircle2 className="w-4 h-4" />Yes, start testing →
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
