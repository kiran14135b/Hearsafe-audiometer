import { useState } from 'react';
import type { Database } from '../../types/database';
import { useAddScreening } from '../../hooks/useScreenings';
import toast from 'react-hot-toast';
import { CheckCircle2, AlertTriangle, AlertCircle, Printer, Mail, Save, ArrowRight, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type Student = Database['public']['Tables']['students']['Row'];

interface Props {
    student: Student;
    healthWorkerId: string;
    ambientNoiseLevel: number;
    rightEarData: Record<number, number | 'NR'>;
    leftEarData: Record<number, number | 'NR'>;
    reliabilityScore: number;
    aiFlag: boolean;
    onComplete: () => void;
    onCancel: () => void;
}

const PLOT_FREQS = [250, 500, 1000, 2000, 4000, 8000];

const CLASSIFICATION_CONFIG = {
    Normal: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', bar: 'bg-emerald-500', icon: CheckCircle2, iconCls: 'text-emerald-500' },
    Mild: { badge: 'bg-amber-50 text-amber-700 ring-amber-200', bar: 'bg-amber-400', icon: AlertTriangle, iconCls: 'text-amber-500' },
    Moderate: { badge: 'bg-orange-50 text-orange-700 ring-orange-200', bar: 'bg-orange-400', icon: AlertTriangle, iconCls: 'text-orange-500' },
    'Moderately Severe': { badge: 'bg-rose-50 text-rose-700 ring-rose-200', bar: 'bg-rose-500', icon: AlertCircle, iconCls: 'text-rose-500' },
    Severe: { badge: 'bg-red-50 text-red-700 ring-red-200', bar: 'bg-red-500', icon: AlertCircle, iconCls: 'text-red-500' },
    Profound: { badge: 'bg-purple-50 text-purple-700 ring-purple-200', bar: 'bg-purple-600', icon: AlertCircle, iconCls: 'text-purple-500' },
};

const STATUS_CONFIG = {
    pass: {
        label: 'Pass', gradient: 'from-emerald-500 to-teal-500',
        bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200',
        icon: CheckCircle2, iconCls: 'text-emerald-500',
    },
    monitor: {
        label: 'Monitor', gradient: 'from-amber-500 to-orange-400',
        bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200',
        icon: AlertTriangle, iconCls: 'text-amber-500',
    },
    refer: {
        label: 'Refer', gradient: 'from-red-500 to-rose-500',
        bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-200',
        icon: AlertCircle, iconCls: 'text-red-500',
    },
};

const RECOMMENDATIONS: Record<keyof typeof CLASSIFICATION_CONFIG, string[]> = {
    Normal: ['No follow-up needed at this time', 'Continue annual screenings as scheduled', 'Share a copy of results with parents'],
    Mild: ['Schedule re-screen in 3-6 months', 'Notify parent of elevated baseline', 'Monitor classroom participation and attention', 'Suggest preferential seating in class'],
    Moderate: ['Referral to Audiologist / ENT specialist', 'Communicate results to parents', 'Evaluate for accommodations (e.g., FM system, preferential seating)'],
    'Moderately Severe': ['Immediate referral to Audiologist / ENT specialist', 'Communicate critical results to parents today', 'Evaluate for 504 plan / IEP accommodations'],
    Severe: ['Urgent referral to Audiologist / ENT specialist', 'Immediate parent consultation required', 'Initiate special education / accommodations planning'],
    Profound: ['Urgent referral to Audiologist / ENT specialist', 'Immediate parent consultation required', 'Comprehensive educational intervention needed'],
};

export function ResultsSummary(props: Props) {
    const { mutateAsync: addScreening } = useAddScreening();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [saved, setSaved] = useState(false);

    // ── Clinical calculations ──────────────────────────────────────────────
    const ptaFreqs = [500, 1000, 2000, 4000];
    const calcPTA = (data: Record<number, number | 'NR'>) => {
        let sum = 0, count = 0;
        ptaFreqs.forEach(f => {
            const val = data[f];
            const numericVal = val === 'NR' ? 90 : (typeof val === 'number' ? val : (typeof val === 'string' && !isNaN(parseFloat(val)) ? parseFloat(val) : null));
            
            if (numericVal !== null) {
                sum += numericVal;
                count++;
            }
        });
        return count > 0 ? sum / count : 0;
    };

    const leftPTA = calcPTA(props.leftEarData);
    const rightPTA = calcPTA(props.rightEarData);
    const maxPTA = Math.max(leftPTA, rightPTA);
    const healthScore = Math.max(0, Math.round(100 - maxPTA * 0.8));

    const getClassification = (pta: number): keyof typeof CLASSIFICATION_CONFIG => {
        if (pta > 90) return 'Profound';
        if (pta > 70) return 'Severe';
        if (pta > 55) return 'Moderately Severe';
        if (pta > 40) return 'Moderate';
        if (pta > 25) return 'Mild';
        return 'Normal';
    };

    const worstClass = getClassification(maxPTA);

    const hasIssue = (data: Record<number, number | 'NR'>) =>
        PLOT_FREQS.some(f => data[f] === 'NR' || ((data[f] as number) > 25));

    let screeningStatus: 'pass' | 'monitor' | 'refer' = 'pass';
    if (hasIssue(props.leftEarData) || hasIssue(props.rightEarData)) {
        screeningStatus = 'refer';
    }

    const sc = STATUS_CONFIG[screeningStatus];
    const StatusIcon = sc.icon;

    const clinicalNotes = [
        `Student was ${props.reliabilityScore < 80 ? 'somewhat inconsistent' : 'cooperative'} throughout the test.`,
        `Ambient noise: ${props.ambientNoiseLevel} dB SPL (within limit).`,
        screeningStatus === 'pass' ? 'No hearing concerns detected.' : 'Referral criteria met (>25dB threshold detected).',
    ];

    // ── Mini audiogram helpers ─────────────────────────────────────────────
    const audiogramData = PLOT_FREQS.map(f => {
        const getVal = (v: number | 'NR' | undefined) => v === 'NR' ? 90 : (typeof v === 'number' ? v : null);
        return {
            frequency: f,
            label: f >= 1000 ? `${f / 1000}k` : f,
            Right: getVal(props.rightEarData[f]),
            Left: getVal(props.leftEarData[f]),
        };
    });

    const renderLeftDot = (dProps: any) => {
        const { cx, cy, payload } = dProps;
        if (payload.Left === null) return null;
        return <text x={cx} y={cy} dy={5} dx={-5} fill="#3b82f6" fontSize={14} fontWeight="bold">X</text>;
    };

    const renderRightDot = (dProps: any) => {
        const { cx, cy, payload } = dProps;
        if (payload.Right === null) return null;
        return <text x={cx} y={cy} dy={5} dx={-5} fill="#ef4444" fontSize={14} fontWeight="bold">O</text>;
    };

    // ── Save ──────────────────────────────────────────────────────────────
    const handleSave = async () => {
        setIsSubmitting(true);
        try {
            await addScreening({
                student_id: props.student.id,
                health_worker_id: props.healthWorkerId,
                left_ear_results: props.leftEarData,
                right_ear_results: props.rightEarData,
                overall_status: worstClass,
                classification: worstClass,
                screening_status: screeningStatus,
                health_score: healthScore,
                ai_flag: props.aiFlag,
                ambient_noise_level: props.ambientNoiseLevel,
                reliability_score: props.reliabilityScore,
                notes: clinicalNotes.join('\n'),
            });
            toast.success('✅ Screening saved to records successfully.');
            setSaved(true);
        } catch (error: any) {
            console.error('Failed to save record:', error);
            toast.error(`Save failed: ${error?.message || 'Please try again.'}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header Banner */}
            <div className={`bg-gradient-to-r ${sc.gradient} px-6 py-5 text-white`}>
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                        <StatusIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-white/70 text-xs font-semibold uppercase tracking-wide">Screening Complete</p>
                        <h2 className="font-black text-2xl">{sc.label.toUpperCase()} — {worstClass}</h2>
                    </div>
                    <div className="ml-auto text-right">
                        <p className="text-white/70 text-xs uppercase tracking-wide">Health Score</p>
                        <p className="font-black text-3xl">{healthScore}<span className="text-lg opacity-70">/100</span></p>
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-6">
                {/* Reliability warning */}
                {props.reliabilityScore < 100 && (
                    <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                        <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                        <p className="text-sm font-semibold text-amber-800">
                            Reliability score: <strong>{Math.round(props.reliabilityScore)}/100</strong>
                            {props.aiFlag && ' · AI pattern anomaly detected'}
                        </p>
                    </div>
                )}

                {/* Audiogram Chart */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5 mt-4 group">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-gray-400" />
                            Clinical Audiogram
                        </h3>
                        <div className="flex items-center gap-4 text-xs font-semibold">
                            <div className="flex items-center gap-1.5"><span className="text-red-500 font-bold">O</span> Right Ear</div>
                            <div className="flex items-center gap-1.5"><span className="text-blue-500 font-bold">X</span> Left Ear</div>
                        </div>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={audiogramData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={true} />
                                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6b7280' }} label={{ value: 'Frequency (Hz)', position: 'insideBottom', offset: -15, fill: '#6b7280', fontSize: 12 }} />
                                <YAxis reversed domain={[-10, 100]} tick={{ fontSize: 12, fill: '#6b7280' }} label={{ value: 'Hearing Level (dB HL)', angle: -90, position: 'insideLeft', offset: 15, fill: '#6b7280', fontSize: 12 }} />
                                <Tooltip />
                                <Line type="monotone" dataKey="Right" stroke="#ef4444" strokeWidth={2} dot={renderRightDot} activeDot={{ r: 8 }} isAnimationActive={false} />
                                <Line type="monotone" dataKey="Left" stroke="#3b82f6" strokeWidth={2} dot={renderLeftDot} activeDot={{ r: 8 }} isAnimationActive={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Outcome + Recommendations */}
                <div className={`rounded-xl border ${sc.border} ${sc.bg} p-4`}>
                    <div className="flex items-center gap-2 mb-3">
                        <StatusIcon className={`w-5 h-5 ${sc.iconCls}`} />
                        <h3 className={`font-bold ${sc.text}`}>Recommendations — {worstClass}</h3>
                    </div>
                    <ul className="space-y-2">
                        {RECOMMENDATIONS[worstClass].map((r, i) => (
                            <li key={i} className={`flex items-start gap-2 text-sm font-medium ${sc.text}`}>
                                <ArrowRight className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />{r}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Clinical Notes */}
                <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Clinical Notes</p>
                    <ul className="space-y-1.5">
                        {clinicalNotes.map((note, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0 mt-1.5" />
                                {note}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Result Report generator */}
                <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 font-mono text-sm leading-relaxed text-gray-800">
                    <p className="font-bold text-gray-400 uppercase tracking-wider mb-3 text-xs font-sans">Automated Text Report</p>
                    <p>Student ID: {props.student.id.split('-')[0].toUpperCase()}</p>
                    <p>Name: {props.student.first_name} {props.student.last_name}</p>
                    <p>Age/Gender: {props.student.age || 'N/A'} / {props.student.gender || 'N/A'}</p>
                    <p>Date: {new Date().toLocaleDateString()}</p>
                    <p className="mt-2">Result: {worstClass} {!isNaN(maxPTA) ? ` (${maxPTA.toFixed(1)} dB PTA)` : ''}</p>
                    <p>Recommendation: {RECOMMENDATIONS[worstClass][0]}</p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition">
                        <Printer className="w-4 h-4" />Print Report
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition">
                        <Mail className="w-4 h-4" />Email Parent
                    </button>
                    <div className="flex-1 flex justify-end">
                        {saved ? (
                            <button onClick={props.onComplete}
                                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 transition shadow-md shadow-emerald-200">
                                <CheckCircle2 className="w-4 h-4" />Done — Saved ✓
                            </button>
                        ) : (
                            <button onClick={handleSave} disabled={isSubmitting}
                                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition shadow-md shadow-indigo-200 disabled:opacity-60">
                                {isSubmitting
                                    ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saving...</>
                                    : <><Save className="w-4 h-4" />Save to Records</>
                                }
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
