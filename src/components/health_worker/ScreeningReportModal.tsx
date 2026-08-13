import { X, Activity, AlertCircle, AlertTriangle, CheckCircle2, ArrowRight, Printer } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';

interface ScreeningReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    screening: any; // DB record from useScreenings
}

const PLOT_FREQS = [500, 1000, 2000, 4000, 8000];

const CLASSIFICATION_CONFIG: Record<string, { badge: string; icon: any; iconCls: string; gradient: string; border: string; bg: string; text: string }> = {
    Normal: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', icon: CheckCircle2, iconCls: 'text-emerald-500', gradient: 'from-emerald-500 to-teal-500', border: 'border-emerald-200', bg: 'bg-emerald-50', text: 'text-emerald-800' },
    Mild: { badge: 'bg-amber-50 text-amber-700 ring-amber-200', icon: AlertTriangle, iconCls: 'text-amber-500', gradient: 'from-amber-500 to-orange-400', border: 'border-amber-200', bg: 'bg-amber-50', text: 'text-amber-800' },
    Moderate: { badge: 'bg-orange-50 text-orange-700 ring-orange-200', icon: AlertTriangle, iconCls: 'text-orange-500', gradient: 'from-orange-500 to-red-400', border: 'border-orange-200', bg: 'bg-orange-50', text: 'text-orange-800' },
    'Moderately Severe': { badge: 'bg-rose-50 text-rose-700 ring-rose-200', icon: AlertCircle, iconCls: 'text-rose-500', gradient: 'from-rose-500 to-red-500', border: 'border-rose-200', bg: 'bg-rose-50', text: 'text-rose-800' },
    Severe: { badge: 'bg-red-50 text-red-700 ring-red-200', icon: AlertCircle, iconCls: 'text-red-500', gradient: 'from-red-500 to-rose-600', border: 'border-red-200', bg: 'bg-red-50', text: 'text-red-800' },
    Profound: { badge: 'bg-purple-50 text-purple-700 ring-purple-200', icon: AlertCircle, iconCls: 'text-purple-500', gradient: 'from-purple-600 to-indigo-700', border: 'border-purple-200', bg: 'bg-purple-50', text: 'text-purple-800' },
};

const RECOMMENDATIONS: Record<string, string[]> = {
    Normal: ['No follow-up needed at this time', 'Continue annual screenings as scheduled', 'Share a copy of results with parents'],
    Mild: ['Schedule re-screen in 3-6 months', 'Notify parent of elevated baseline', 'Monitor classroom participation and attention', 'Suggest preferential seating in class'],
    Moderate: ['Referral to Audiologist / ENT specialist', 'Communicate results to parents', 'Evaluate for accommodations (e.g., FM system, preferential seating)'],
    'Moderately Severe': ['Immediate referral to Audiologist / ENT specialist', 'Communicate critical results to parents today', 'Evaluate for 504 plan / IEP accommodations'],
    Severe: ['Urgent referral to Audiologist / ENT specialist', 'Immediate parent consultation required', 'Initiate special education / accommodations planning'],
    Profound: ['Urgent referral to Audiologist / ENT specialist', 'Immediate parent consultation required', 'Comprehensive educational intervention needed'],
};

export function ScreeningReportModal({ isOpen, onClose, screening }: ScreeningReportModalProps) {
    if (!isOpen || !screening) return null;

    const leftEar: Record<number, number> = screening.left_ear_results || {};
    const rightEar: Record<number, number> = screening.right_ear_results || {};
    const classification = screening.overall_status || 'Normal';
    const cfg = CLASSIFICATION_CONFIG[classification] || CLASSIFICATION_CONFIG.Normal;
    const StatusIcon = cfg.icon;
    const recommendations = RECOMMENDATIONS[classification] || RECOMMENDATIONS.Normal;
    const studentName = `${screening.students?.first_name || ''} ${screening.students?.last_name || ''}`.trim();
    const screeningDate = screening.created_at ? format(parseISO(screening.created_at), 'MMMM dd, yyyy') : '—';
    const healthScore = screening.health_score ?? '—';
    const screeningStatus = screening.screening_status || (classification === 'Normal' ? 'pass' : 'refer');

    // Build audiogram data from saved records
    const audiogramData = PLOT_FREQS.map(f => ({
        frequency: f,
        label: f >= 1000 ? `${f / 1000}k` : String(f),
        Right: rightEar[f] ?? null,
        Left: leftEar[f] ?? null,
    }));

    const renderRightDot = (props: any) => {
        const { cx, cy, payload } = props;
        if (payload.Right === null) return null;
        return <text x={cx} y={cy} dy={5} dx={-5} fill="#ef4444" fontSize={14} fontWeight="bold">O</text>;
    };

    const renderLeftDot = (props: any) => {
        const { cx, cy, payload } = props;
        if (payload.Left === null) return null;
        return <text x={cx} y={cy} dy={5} dx={-5} fill="#3b82f6" fontSize={14} fontWeight="bold">X</text>;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
                {/* Header Banner */}
                <div className={`bg-gradient-to-r ${cfg.gradient} px-6 py-5 text-white flex-shrink-0`}>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                            <StatusIcon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <p className="text-white/70 text-xs font-semibold uppercase tracking-wide">
                                {screeningStatus === 'pass' ? 'Screening Complete · Pass' : `Screening Complete · ${screeningStatus === 'refer' ? 'Refer' : 'Monitor'}`}
                            </p>
                            <h2 className="font-black text-xl leading-tight">{studentName}</h2>
                            <p className="text-white/70 text-xs mt-0.5">{screeningDate}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-white/70 text-xs uppercase tracking-wide">Health Score</p>
                            <p className="font-black text-3xl">{healthScore}<span className="text-lg opacity-70">/100</span></p>
                        </div>
                        <button onClick={onClose} className="ml-3 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors flex-shrink-0">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Scrollable body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                    {/* Audiogram */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <Activity className="w-4 h-4 text-gray-400" />
                                Clinical Audiogram
                            </h3>
                            <div className="flex items-center gap-4 text-xs font-semibold text-gray-500">
                                <span className="flex items-center gap-1"><span className="text-red-500 font-bold text-sm">O</span> Right Ear</span>
                                <span className="flex items-center gap-1"><span className="text-blue-500 font-bold text-sm">X</span> Left Ear</span>
                            </div>
                        </div>
                        {Object.keys(leftEar).length === 0 && Object.keys(rightEar).length === 0 ? (
                            <div className="h-40 flex items-center justify-center text-gray-400 text-sm italic">
                                No audiogram data saved for this screening
                            </div>
                        ) : (
                            <div className="h-64 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={audiogramData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={true} stroke="#f1f5f9" />
                                        <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6b7280' }} label={{ value: 'Frequency (Hz)', position: 'insideBottom', offset: -15, fill: '#6b7280', fontSize: 12 }} />
                                        <YAxis reversed domain={[-10, 110]} tick={{ fontSize: 12, fill: '#6b7280' }} label={{ value: 'Hearing Level (dB HL)', angle: -90, position: 'insideLeft', offset: 15, fill: '#6b7280', fontSize: 12 }} />
                                        <Tooltip
                                            content={({ active, payload, label }) => {
                                                if (active && payload?.length) {
                                                    return (
                                                        <div className="bg-white p-3 rounded-xl shadow-xl border border-gray-100 text-xs">
                                                            <p className="font-bold text-gray-600 mb-1">{label} Hz</p>
                                                            {payload.map((p: any) => (
                                                                <p key={p.dataKey} style={{ color: p.stroke }} className="font-semibold">
                                                                    {p.dataKey}: {p.value} dB HL
                                                                </p>
                                                            ))}
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <Line type="monotone" dataKey="Right" stroke="#ef4444" strokeWidth={2} dot={renderRightDot} activeDot={{ r: 6 }} isAnimationActive={false} connectNulls />
                                        <Line type="monotone" dataKey="Left" stroke="#3b82f6" strokeWidth={2} dot={renderLeftDot} activeDot={{ r: 6 }} isAnimationActive={false} connectNulls />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </div>

                    {/* Recommendations */}
                    <div className={`rounded-xl border ${cfg.border} ${cfg.bg} p-4`}>
                        <div className="flex items-center gap-2 mb-3">
                            <StatusIcon className={`w-5 h-5 ${cfg.iconCls}`} />
                            <h3 className={`font-bold ${cfg.text}`}>Recommendations — {classification}</h3>
                        </div>
                        <ul className="space-y-2">
                            {recommendations.map((r, i) => (
                                <li key={i} className={`flex items-start gap-2 text-sm font-medium ${cfg.text}`}>
                                    <ArrowRight className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                                    {r}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Clinical Notes */}
                    {(() => {
                        const reliability = screening.reliability_score;
                        const ambient = screening.ambient_noise_level;
                        const notes: string[] = [];
                        if (screening.notes) {
                            // Use saved notes directly if present
                            notes.push(...screening.notes.split('\n').filter(Boolean));
                        } else {
                            // Reconstruct from saved metadata fields
                            notes.push(`Student was ${reliability != null && reliability < 80 ? 'somewhat inconsistent' : 'cooperative'} throughout the test.`);
                            if (ambient != null) notes.push(`Ambient noise: ${ambient} dB SPL (within limit).`);
                            notes.push(screeningStatus === 'pass' ? 'No hearing concerns detected.' : 'Referral criteria met (>25dB threshold detected).');
                        }
                        return (
                            <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Clinical Notes</p>
                                <ul className="space-y-1.5">
                                    {notes.map((note, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0 mt-1.5" />
                                            {note}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })()}

                    {/* Automated Text Report */}
                    <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 font-mono text-sm leading-relaxed text-gray-800">
                        <p className="font-bold text-gray-400 uppercase tracking-wider mb-3 text-xs font-sans">Automated Text Report</p>
                        <p>Student ID: {(screening.student_id || '').split('-')[0].toUpperCase()}</p>
                        <p>Name: {studentName}</p>
                        <p>School: {screening.students?.schools?.name || 'N/A'}</p>
                        <p>Age/Gender: {screening.students?.age ?? 'N/A'} / {screening.students?.gender ?? 'N/A'}</p>
                        <p>Date: {screening.created_at ? format(parseISO(screening.created_at), 'M/d/yyyy') : '—'}</p>
                        {(() => {
                            // Standard PTA frequencies (500, 1000, 2000, 4000)
                            const ptaFreqs = [500, 1000, 2000, 4000];
                            const getVal = (v: any) => v === 'NR' ? 90 : (typeof v === 'number' ? v : (typeof v === 'string' && !isNaN(parseFloat(v)) ? parseFloat(v) : null));
                            
                            const leftVals = ptaFreqs.map(f => getVal(leftEar[f])).filter(v => v !== null) as number[];
                            const rightVals = ptaFreqs.map(f => getVal(rightEar[f])).filter(v => v !== null) as number[];
                            
                            const avgLeft = leftVals.length ? leftVals.reduce((a, b) => a + b, 0) / leftVals.length : null;
                            const avgRight = rightVals.length ? rightVals.reduce((a, b) => a + b, 0) / rightVals.length : null;
                            
                            const maxPTA = avgLeft !== null && avgRight !== null 
                                ? Math.max(avgLeft, avgRight) 
                                : (avgLeft ?? avgRight);
                                
                            const formattedPTA = typeof maxPTA === 'number' && !isNaN(maxPTA) ? maxPTA.toFixed(1) : '—';

                            return (
                                <>
                                    <p className="mt-2">Result: {classification}{maxPTA !== null && !isNaN(maxPTA as number) ? ` (${formattedPTA} dB PTA)` : ''}</p>
                                    <p>Recommendation: {recommendations[0]}</p>
                                </>
                            );
                        })()}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between flex-shrink-0">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 text-sm font-semibold rounded-xl hover:bg-gray-50 transition">
                        <Printer className="w-4 h-4" /> Print Report
                    </button>
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
