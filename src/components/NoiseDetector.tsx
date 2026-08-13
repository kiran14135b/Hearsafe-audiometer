import { useState, useEffect } from 'react';
import { VolumeX, AlertTriangle, Mic } from 'lucide-react';
import clsx from 'clsx';

export function NoiseDetector() {
    const [dbLevel, setDbLevel] = useState(45);
    const [isRecording, setIsRecording] = useState(false);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isRecording) {
            interval = setInterval(() => {
                // Simulate ambient noise (30-85 dB)
                // Add some smooth random walking
                setDbLevel((prev) => {
                    const change = (Math.random() - 0.5) * 10;
                    let newLevel = prev + change;
                    if (newLevel < 30) newLevel = 30;
                    if (newLevel > 90) newLevel = 90;
                    return Math.round(newLevel);
                });
            }, 500);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    const getStatus = (level: number) => {
        if (level < 50) return { label: 'Quiet', color: 'text-green-500', bg: 'bg-green-500', border: 'border-green-500' };
        if (level < 70) return { label: 'Moderate', color: 'text-yellow-500', bg: 'bg-yellow-500', border: 'border-yellow-500' };
        return { label: 'Too Loud', color: 'text-red-500', bg: 'bg-red-500', border: 'border-red-500' };
    };

    const status = getStatus(dbLevel);
    const percentage = Math.min((dbLevel / 100) * 100, 100);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full bg-gradient-to-br from-white to-gray-50/50">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Environment Noise</h2>
                    <p className="text-sm text-gray-500">Monitor classroom acoustics</p>
                </div>
                <button
                    onClick={() => setIsRecording(!isRecording)}
                    className={clsx(
                        "p-3 rounded-full transition-all duration-300 shadow-sm",
                        isRecording
                            ? "bg-red-50 text-red-600 hover:bg-red-100 ring-4 ring-red-50"
                            : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                    )}
                >
                    {isRecording ? <Mic className="w-5 h-5 animate-pulse" /> : <VolumeX className="w-5 h-5" />}
                </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center space-y-8">
                <div className="relative flex items-center justify-center">
                    {/* Outer ripples */}
                    {isRecording && (
                        <>
                            <div className={clsx("absolute inset-0 rounded-full animate-ping opacity-20", status.bg)} style={{ animationDuration: '2s' }} />
                            <div className={clsx("absolute -inset-4 rounded-full animate-ping opacity-10", status.bg)} style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
                        </>
                    )}

                    {/* Main circle */}
                    <div className={clsx(
                        "relative w-36 h-36 rounded-full flex flex-col items-center justify-center shadow-inner transition-all duration-500 border-4",
                        isRecording ? status.border : "border-gray-100",
                        "bg-white z-10"
                    )}>
                        <div className="flex items-end space-x-1">
                            <span className={clsx("text-4xl font-bold tracking-tighter transition-colors duration-300", isRecording ? status.color : "text-gray-400")}>
                                {isRecording ? dbLevel : '--'}
                            </span>
                            <span className="text-sm text-gray-500 mb-1 font-medium">dB</span>
                        </div>
                        {isRecording && (
                            <span className={clsx("text-xs font-semibold mt-1 uppercase tracking-wider", status.color)}>
                                {status.label}
                            </span>
                        )}
                    </div>
                </div>

                <div className="w-full space-y-2">
                    <div className="flex justify-between text-xs font-medium text-gray-400">
                        <span>30 dB</span>
                        <span>100 dB</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className={clsx("h-full transition-all duration-500 ease-out", isRecording ? status.bg : 'bg-transparent')}
                            style={{ width: `${isRecording ? percentage : 0}%` }}
                        />
                    </div>
                </div>
            </div>

            {isRecording && dbLevel > 70 && (
                <div className="mt-4 p-3 bg-red-50 rounded-lg flex items-start space-x-3 text-red-800 border border-red-100 animate-in fade-in slide-in-from-bottom-2">
                    <AlertTriangle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
                    <div className="text-sm shadow-sm">
                        <p className="font-semibold">Too Loud for Testing</p>
                        <p className="text-red-600/80 mt-0.5">Please ask students to quiet down before conducting hearing tests.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
