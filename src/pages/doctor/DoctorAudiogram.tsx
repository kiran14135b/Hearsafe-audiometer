import { useState, useMemo, useEffect } from 'react';
import {
    Download,
    Printer,
    Mail,
    ZoomIn,
    ZoomOut,
    RotateCcw,
    FileText,
    ChevronDown,
    Info,
    Layers,
    Activity,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
    ReferenceArea,
} from 'recharts';
import { useParams, useNavigate } from 'react-router-dom';
import { useAudiogram } from '../../hooks/doctor/useAudiogram';
import { useDoctorProfile } from '../../hooks/doctor/useDoctorProfile';
import { useDoctorReferrals } from '../../hooks/doctor/useDoctorReferrals';
import { useUpdateScreening } from '../../hooks/useScreenings';

const classifications = [
    { range: '0–25 dB', label: 'Normal Hearing', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    { range: '26–40 dB', label: 'Mild HL', color: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
    { range: '41–55 dB', label: 'Moderate HL', color: 'bg-amber-100 text-amber-800 border-amber-300' },
    { range: '56–70 dB', label: 'Moderate-Severe HL', color: 'bg-orange-100 text-orange-800 border-orange-300' },
    { range: '71–90 dB', label: 'Severe HL', color: 'bg-rose-100 text-rose-800 border-rose-300' },
    { range: '>90 dB', label: 'Profound HL', color: 'bg-red-100 text-red-800 border-red-300' },
];

function classifyHL(dB: number | null) {
    if (dB === null) return { label: 'Data Unavailable', color: 'bg-gray-100 text-gray-800 border-gray-300' };
    if (dB <= 25) return classifications[0];
    if (dB <= 40) return classifications[1];
    if (dB <= 55) return classifications[2];
    if (dB <= 70) return classifications[3];
    if (dB <= 90) return classifications[4];
    return classifications[5];
}

function calcPTA(data: any[], ear: 'left' | 'right') {
    const freqs = ['500', '1k', '2k', '4k'];
    const vals = data.filter(d => freqs.includes(d.freq)).map(d => d[ear]).filter(v => v !== null);
    if (vals.length === 0) return null;
    return Math.round(vals.reduce((a, b: number) => a + b, 0) / vals.length);
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white border border-gray-200 rounded-xl shadow-xl p-3 text-xs">
                <p className="font-bold text-gray-800 mb-1">{label} Hz</p>
                {payload.map((p: any) => (
                    <p key={p.dataKey} style={{ color: p.color }}>{p.name}: <strong>{p.value} dB HL</strong></p>
                ))}
            </div>
        );
    }
    return null;
};

export default function DoctorAudiogram() {
    const { studentId } = useParams();
    const navigate = useNavigate();
    const { data: doctor } = useDoctorProfile();
    const { data: dReferrals } = useDoctorReferrals((doctor as any)?.id);

    const patients = useMemo(() => {
        if (!dReferrals) return [];
        return (dReferrals as any[]).map(r => ({
            id: r.student_id,
            name: `${r.students?.first_name} ${r.students?.last_name}`,
            age: r.students?.age
        }));
    }, [dReferrals]);

    const activeStudentId = studentId || (patients.length > 0 ? patients[0].id : null);
    const { data: audiogramDataRes, isLoading } = useAudiogram(activeStudentId || undefined);

    const [showComparison, setShowComparison] = useState(true);
    const [showAgeNorm, setShowAgeNorm] = useState(false);
    const [clinicalNote, setClinicalNote] = useState('');
    const [noteSaved, setNoteSaved] = useState(false);
    const updateScreening = useUpdateScreening();

    const selectedPatient = audiogramDataRes?.student as any;
    const screening = audiogramDataRes?.screening as any;
    const previousScreening = audiogramDataRes?.previousScreening as any;

    useEffect(() => {
        if (screening?.notes) {
            setClinicalNote(screening.notes);
        } else {
            setClinicalNote('');
        }
    }, [screening?.id, screening?.notes]);

    const data = useMemo(() => {
        if (!screening) return [];
        const freqs = [250, 500, 1000, 2000, 4000, 8000];
        const getVal = (v: any) => v === 'NR' ? null : (typeof v === 'number' ? v : null);
        
        return freqs.map(f => ({
            freq: f >= 1000 ? `${f / 1000}k` : f.toString(),
            left: getVal(screening.left_ear_results?.[f]),
            right: getVal(screening.right_ear_results?.[f]),
            leftPrev: showComparison ? getVal(previousScreening?.left_ear_results?.[f]) : null,
            rightPrev: showComparison ? getVal(previousScreening?.right_ear_results?.[f]) : null,
            ageNorm: 10
        }));
    }, [screening, previousScreening, showComparison]);

    const ptaLeft = screening?.left_ear_results ? calcPTA(data as any, 'left') : null;
    const ptaRight = screening?.right_ear_results ? calcPTA(data as any, 'right') : null;
    const classLeft = classifyHL(ptaLeft);
    const classRight = classifyHL(ptaRight);

    if (isLoading) return <div className="p-8 text-center text-gray-500">Loading audiogram data...</div>;
    if (!selectedPatient) return <div className="p-8 text-center text-gray-500">No patient selected or found.</div>;

    const handleSaveNote = async () => {
        if (!screening?.id) return;
        
        try {
            await updateScreening.mutateAsync({
                id: screening.id,
                notes: clinicalNote
            });
            setNoteSaved(true);
            setTimeout(() => setNoteSaved(false), 2500);
        } catch (err) {
            console.error('Failed to save clinical note:', err);
            alert('Failed to save note. Please try again.');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Audiogram Viewer</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Interactive audiological assessment tool</p>
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                        <Download className="w-4 h-4 text-blue-500" />Download
                    </button>
                    <button className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                        <Printer className="w-4 h-4 text-gray-500" />Print
                    </button>
                    <button className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                        <Mail className="w-4 h-4 text-purple-500" />Email
                    </button>
                </div>
            </div>

            <div className="grid lg:grid-cols-4 gap-6">
                {/* Left: Controls */}
                <div className="lg:col-span-1 space-y-4">
                    {/* Patient selector */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <h3 className="font-semibold text-gray-700 text-sm mb-3">Select Patient</h3>
                        <div className="relative">
                            <select
                                value={activeStudentId || ''}
                                onChange={(e) => navigate(`/doctor/audiogram/${e.target.value}`)}
                                className="w-full appearance-none border border-gray-200 rounded-xl py-2 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                            >
                                {patients.map(p => <option key={p.id} value={p.id}>{p.name} (Age {p.age})</option>)}
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* Display options */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <h3 className="font-semibold text-gray-700 text-sm mb-3">Display Options</h3>
                        <div className="space-y-3">
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm text-gray-600 flex items-center gap-2"><Layers className="w-3.5 h-3.5 text-gray-400" />Comparison Mode</span>
                                <button
                                    onClick={() => setShowComparison(!showComparison)}
                                    className={`relative w-10 h-5.5 rounded-full transition-colors ${showComparison ? 'bg-blue-500' : 'bg-gray-200'}`}
                                    style={{ height: 22 }}
                                >
                                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${showComparison ? 'translate-x-5' : 'translate-x-0'}`} />
                                </button>
                            </label>
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm text-gray-600 flex items-center gap-2"><Info className="w-3.5 h-3.5 text-gray-400" />Age Norms</span>
                                <button
                                    onClick={() => setShowAgeNorm(!showAgeNorm)}
                                    className={`relative w-10 h-5.5 rounded-full transition-colors ${showAgeNorm ? 'bg-blue-500' : 'bg-gray-200'}`}
                                    style={{ height: 22 }}
                                >
                                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${showAgeNorm ? 'translate-x-5' : 'translate-x-0'}`} />
                                </button>
                            </label>
                        </div>

                        <div className="flex gap-2 mt-4">
                            <button className="flex-1 p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 transition flex items-center justify-center"><ZoomIn className="w-4 h-4" /></button>
                            <button className="flex-1 p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 transition flex items-center justify-center"><ZoomOut className="w-4 h-4" /></button>
                            <button className="flex-1 p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 transition flex items-center justify-center"><RotateCcw className="w-4 h-4" /></button>
                        </div>
                    </div>

                    {/* PTA calculations */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <h3 className="font-semibold text-gray-700 text-sm mb-3">Clinical Calculations</h3>
                        <div className="space-y-3">
                            <div>
                                <p className="text-xs text-gray-400 mb-1">4-Freq PTA — Left Ear</p>
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-gray-800">{ptaLeft !== null ? `${ptaLeft} dB HL` : 'N/A'}</span>
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${classLeft.color}`}>{classLeft.label}</span>
                                </div>
                            </div>
                            <div className="border-t border-gray-50 pt-3">
                                <p className="text-xs text-gray-400 mb-1">4-Freq PTA — Right Ear</p>
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-gray-800">{ptaRight !== null ? `${ptaRight} dB HL` : 'N/A'}</span>
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${classRight.color}`}>{classRight.label}</span>
                                </div>
                            </div>
                            <div className="border-t border-gray-50 pt-3">
                                <p className="text-xs text-gray-400 mb-1">Configuration</p>
                                <p className="text-sm font-medium text-gray-700">High-frequency sloping</p>
                            </div>
                        </div>
                    </div>

                    {/* HL Classification Legend */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <h3 className="font-bold text-gray-900 text-sm mb-4">HL Classification</h3>
                        <div className="space-y-2.5">
                            {classifications.map((c) => (
                                <div key={c.label} className="flex items-center justify-between group">
                                    <div className={`w-36 text-center py-1.5 rounded-lg text-xs font-bold border transition-shadow group-hover:shadow-sm ${c.color}`}>
                                        {c.label}
                                    </div>
                                    <span className="text-gray-500 text-xs font-medium">{c.range}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Audiogram Chart */}
                <div className="lg:col-span-3 space-y-4">
                    <motion.div
                        key={activeStudentId}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="font-bold text-gray-900">{selectedPatient.first_name} {selectedPatient.last_name}</h2>
                                <p className="text-xs text-gray-400">Age {selectedPatient.age} · Test Date: {screening ? new Date(screening.created_at).toLocaleDateString() : 'N/A'}</p>
                            </div>
                            <div className="flex gap-3 text-xs">
                                <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-blue-500 block" />Left Ear</span>
                                <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-red-500 block" />Right Ear</span>
                                {showComparison && <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-blue-200 block border-dashed border-t" />Previous</span>}
                                {showAgeNorm && <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-gray-300 block" />Age Norm</span>}
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-2 min-h-[300px] relative">
                            {!screening ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50/50 rounded-xl border-2 border-dashed border-gray-200">
                                    <Activity className="w-12 h-12 text-gray-300 mb-3" />
                                    <p className="text-gray-500 font-medium">No Screening Data Available</p>
                                    <p className="text-xs text-gray-400 mt-1 text-center max-w-xs px-4">This patient hasn't completed any audiometry screenings yet.</p>
                                </div>
                            ) : (
                                <>
                                    <p className="text-xs text-center text-gray-400 mb-1">Frequency (Hz)</p>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <LineChart data={data} margin={{ top: 10, right: 60, left: 10, bottom: 10 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                            <XAxis dataKey="freq" tick={{ fontSize: 12 }} label={{ value: 'Frequency (Hz)', position: 'insideBottom', offset: -5, fontSize: 11 }} />
                                            <YAxis
                                                domain={[-10, 110]}
                                                reversed
                                                tick={{ fontSize: 12 }}
                                                label={{ value: 'Threshold (dB HL)', angle: -90, position: 'insideLeft', fontSize: 11, offset: 15 }}
                                            />
                                            <Tooltip content={<CustomTooltip />} />
                                            {/* Shaded Background Areas with Labels */}
                                            <ReferenceArea y1={-10} y2={25} fill="#ecfdf5" fillOpacity={0.3} />
                                            <ReferenceLine y={12.5} stroke="transparent" label={{ value: 'Normal', position: 'right', fill: '#059669', fontSize: 10, fontWeight: 'bold', offset: 10 }} />
                                            
                                            <ReferenceArea y1={25} y2={40} fill="#fefce8" fillOpacity={0.3} />
                                            <ReferenceLine y={32.5} stroke="transparent" label={{ value: 'Mild', position: 'right', fill: '#ca8a04', fontSize: 10, fontWeight: 'bold', offset: 10 }} />
                                            
                                            <ReferenceArea y1={40} y2={55} fill="#fffbeb" fillOpacity={0.3} />
                                            <ReferenceLine y={47.5} stroke="transparent" label={{ value: 'Moderate', position: 'right', fill: '#b45309', fontSize: 10, fontWeight: 'bold', offset: 10 }} />
                                            
                                            <ReferenceArea y1={55} y2={70} fill="#fff7ed" fillOpacity={0.3} />
                                            <ReferenceLine y={62.5} stroke="transparent" label={{ value: 'Moderate Severe', position: 'right', fill: '#c2410c', fontSize: 10, fontWeight: 'bold', offset: 10 }} />
                                            
                                            <ReferenceArea y1={70} y2={90} fill="#fff1f2" fillOpacity={0.3} />
                                            <ReferenceLine y={80} stroke="transparent" label={{ value: 'Severe', position: 'right', fill: '#be123c', fontSize: 10, fontWeight: 'bold', offset: 10 }} />
                                            
                                            <ReferenceArea y1={90} y2={110} fill="#fef2f2" fillOpacity={0.3} />
                                            <ReferenceLine y={100} stroke="transparent" label={{ value: 'Profound', position: 'right', fill: '#b91c1c', fontSize: 10, fontWeight: 'bold', offset: 10 }} />

                                            <ReferenceLine y={25} stroke="#10b981" strokeDasharray="5 5" strokeOpacity={0.5} />

                                            <Line type="monotone" dataKey="left" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 6, fill: '#3b82f6' }} name="Left Ear" />
                                            <Line type="monotone" dataKey="right" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 6, fill: '#ef4444' }} name="Right Ear" />
                                            {showComparison && (
                                                <>
                                                    <Line type="monotone" dataKey="leftPrev" stroke="#93c5fd" strokeWidth={1.5} strokeDasharray="5 5" dot={false} name="Left (Previous)" />
                                                    <Line type="monotone" dataKey="rightPrev" stroke="#fca5a5" strokeWidth={1.5} strokeDasharray="5 5" dot={false} name="Right (Previous)" />
                                                </>
                                            )}
                                            {showAgeNorm && (
                                                <Line type="monotone" dataKey="ageNorm" stroke="#9ca3af" strokeWidth={1.5} strokeDasharray="8 3" dot={false} name="Age Norm" />
                                            )}
                                        </LineChart>
                                    </ResponsiveContainer>
                                </>
                            )}
                        </div>
                    </motion.div>

                    {/* Clinical Notes */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                        <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-500" />
                            Clinical Annotation
                        </h3>
                        <textarea
                            value={clinicalNote}
                            onChange={(e) => setClinicalNote(e.target.value)}
                            rows={4}
                            placeholder="Add clinical observations, interpretation, and recommendations..."
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none bg-gray-50"
                        />
                        <div className="flex items-center justify-between mt-3">
                            <div className="flex gap-2 text-xs">
                                {['Mild sensorineural HL', 'High-frequency sloping', 'Bilateral involvement'].map((tag) => (
                                    <button
                                        key={tag}
                                        onClick={() => setClinicalNote(prev => prev + (prev ? ', ' : '') + tag)}
                                        className="px-2 py-1 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
                                    >
                                        + {tag}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={handleSaveNote}
                                disabled={updateScreening.isPending || !screening}
                                className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition flex items-center gap-1.5 disabled:opacity-50"
                            >
                                {updateScreening.isPending ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : null}
                                {noteSaved ? '✓ Saved!' : 'Save Note'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
