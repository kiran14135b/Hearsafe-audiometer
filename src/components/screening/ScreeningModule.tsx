import { useState } from 'react';
import type { Database } from '../../types/database';
import { EnvironmentValidator } from './EnvironmentValidator';
import { PreTestConditioning } from './PreTestConditioning';
import { AudiometerTest } from './AudiometerTest';
import { ResultsSummary } from './ResultsSummary';
import { CheckCircle, Circle, Mic, Volume2, Ear, BarChart2, X } from 'lucide-react';

type Student = Database['public']['Tables']['students']['Row'];

export type ScreeningPhase = 'environment' | 'conditioning' | 'testing_right' | 'testing_left' | 'summary';

export interface ScreeningModuleProps {
    student: Student;
    healthWorkerId: string;
    onCancel: () => void;
    onComplete: () => void;
}

const STEPS: { id: ScreeningPhase; label: string; icon: React.ElementType }[] = [
    { id: 'environment', label: 'Environment', icon: Mic },
    { id: 'conditioning', label: 'Conditioning', icon: Volume2 },
    { id: 'testing_right', label: 'Right Ear', icon: Ear },
    { id: 'testing_left', label: 'Left Ear', icon: Ear },
    { id: 'summary', label: 'Results', icon: BarChart2 },
];

const PHASE_ORDER: ScreeningPhase[] = ['environment', 'conditioning', 'testing_right', 'testing_left', 'summary'];

export function ScreeningModule({ student, healthWorkerId, onCancel, onComplete }: ScreeningModuleProps) {
    const [phase, setPhase] = useState<ScreeningPhase>('environment');
    const [ambientNoiseLevel, setAmbientNoiseLevel] = useState<number | null>(null);
    const [rightEarData, setRightEarData] = useState<Record<number, number | 'NR'>>({});
    const [leftEarData, setLeftEarData] = useState<Record<number, number | 'NR'>>({});
    const [reliabilityScore, setReliabilityScore] = useState(100);
    const [aiFlag, setAiFlag] = useState(false);

    const currentStepIdx = PHASE_ORDER.indexOf(phase);

    return (
        <div className="w-full space-y-5">
            {/* Patient Banner */}
            <div className="flex items-center justify-between bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-3.5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white font-bold text-sm flex items-center justify-center">
                        {student.first_name.charAt(0)}{student.last_name.charAt(0)}
                    </div>
                    <div>
                        <p className="font-bold text-gray-900 text-sm">{student.first_name} {student.last_name}</p>
                        <p className="text-xs text-gray-400">Class {student.class} · Section {student.section}</p>
                    </div>
                </div>
                <button onClick={onCancel}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Step Progress */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-4">
                <div className="flex items-center">
                    {STEPS.map((step, idx) => {
                        const isCompleted = idx < currentStepIdx;
                        const isActive = idx === currentStepIdx;
                        const Icon = step.icon;
                        return (
                            <div key={step.id} className="flex items-center flex-1 last:flex-none">
                                <div className="flex flex-col items-center gap-1">
                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${isCompleted
                                        ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                                        : isActive
                                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 ring-4 ring-indigo-100'
                                            : 'bg-gray-100 text-gray-400'
                                        }`}>
                                        {isCompleted
                                            ? <CheckCircle className="w-4 h-4" />
                                            : isActive
                                                ? <Icon className="w-4 h-4" />
                                                : <Circle className="w-4 h-4" />
                                        }
                                    </div>
                                    <span className={`text-[10px] font-semibold whitespace-nowrap ${isActive ? 'text-indigo-600' : isCompleted ? 'text-emerald-600' : 'text-gray-400'
                                        }`}>{step.label}</span>
                                </div>
                                {idx < STEPS.length - 1 && (
                                    <div className={`flex-1 h-0.5 mx-1 mb-4 rounded-full transition-all ${idx < currentStepIdx ? 'bg-emerald-400' : 'bg-gray-100'
                                        }`} />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Phase Content */}
            {phase === 'environment' && (
                <EnvironmentValidator
                    onSuccess={(noiseLvl) => { setAmbientNoiseLevel(noiseLvl); setPhase('conditioning'); }}
                    onCancel={onCancel}
                />
            )}
            {phase === 'conditioning' && (
                <PreTestConditioning
                    onSuccess={() => setPhase('testing_right')}
                    onCancel={onCancel}
                />
            )}
            {phase === 'testing_right' && (
                <AudiometerTest ear="Right"
                    onComplete={(data, reliability, flag) => {
                        setRightEarData(data);
                        if (reliability < 100 && reliability < reliabilityScore) setReliabilityScore(reliability);
                        if (flag) setAiFlag(true);
                        setPhase('testing_left');
                    }}
                    onCancel={onCancel}
                />
            )}
            {phase === 'testing_left' && (
                <AudiometerTest ear="Left"
                    onComplete={(data, reliability, flag) => {
                        setLeftEarData(data);
                        if (reliability < 100 && reliability < reliabilityScore) setReliabilityScore(reliability);
                        if (flag) setAiFlag(true);
                        setPhase('summary');
                    }}
                    onCancel={onCancel}
                />
            )}
            {phase === 'summary' && ambientNoiseLevel !== null && (
                <ResultsSummary
                    student={student}
                    healthWorkerId={healthWorkerId}
                    ambientNoiseLevel={ambientNoiseLevel}
                    rightEarData={rightEarData}
                    leftEarData={leftEarData}
                    reliabilityScore={reliabilityScore}
                    aiFlag={aiFlag}
                    onComplete={onComplete}
                    onCancel={onCancel}
                />
            )}
        </div>
    );
}
