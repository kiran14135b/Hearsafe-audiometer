import { useState, useMemo } from 'react';
import {
    Calendar,
    Download,
    Share2,
    FileText,
    ChevronLeft,
    ChevronRight,
    Eye,
    CheckCircle,
    Clock,
    Search,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useParentStudents } from '../../hooks/useParentStudents';
import { useScreenings } from '../../hooks/useScreenings';
import { useParentAppointments } from '../../hooks/useParentAppointments';
import { format } from 'date-fns';

const resultBadge: Record<string, string> = {
    Pass: 'bg-emerald-100 text-emerald-700',
    Good: 'bg-emerald-100 text-emerald-700',
    Normal: 'bg-emerald-100 text-emerald-700',
    Refer: 'bg-red-100 text-red-700',
    Severe: 'bg-red-100 text-red-700',
    Monitor: 'bg-amber-100 text-amber-700',
    Mild: 'bg-amber-100 text-amber-700',
    Moderate: 'bg-amber-100 text-amber-700',
    Pending: 'bg-gray-100 text-gray-500',
};

// Simple calendar for March 2026
const MARCH_2026_EVENTS = ['10']; // days that have screenings
const daysInMonth = 31;
const startDow = 0; // March 1, 2026 is a Sunday

export default function ParentScreenings() {
    const { profile } = useAuth();
    const parentId = profile?.id;

    const [search, setSearch] = useState('');
    const [filterChild, setFilterChild] = useState('All');
    const [viewReport, setViewReport] = useState<any>(null);
    const [selected, setSelected] = useState<string[]>([]);

    const { data: children } = useParentStudents(parentId);
    const { data: screenings, isLoading } = useScreenings({ parentId });
    const { data: appointments } = (useParentAppointments(parentId) as any);

    const filtered = useMemo(() => {
        if (!screenings) return [];
        return (screenings as any[]).filter((r) => {
            const childName = `${r.students.first_name} ${r.students.last_name}`;
            const matchChild = filterChild === 'All' || childName === filterChild;
            const matchSearch =
                childName.toLowerCase().includes(search.toLowerCase()) ||
                (r.overall_status || '').toLowerCase().includes(search.toLowerCase());
            return matchChild && matchSearch;
        });
    }, [screenings, filterChild, search]);

    const toggleSelect = (id: string) => {
        setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    };

    const calDays: (number | null)[] = [
        ...Array.from({ length: startDow }, () => null),
        ...Array.from({ length: daysInMonth }, (_, idx) => idx + 1),
    ];

    const upcoming = useMemo(() => {
        if (!appointments) return [];
        return (appointments as any[]).map((u: any) => ({
            date: format(new Date(u.appointment_date), 'yyyy-MM-dd'),
            time: format(new Date(u.appointment_date), 'p'),
            child: 'My Appointment', // We don't have child_id in appointments yet, but we can link it
            type: u.reason || 'Medical Consultation',
            school: u.ent_doctors?.clinic_name || 'Clinic'
        })).filter((u: any) => filterChild === 'All' || u.child === filterChild);
    }, [appointments, filterChild]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Screenings & Reports</h1>
                <p className="text-sm text-gray-500 mt-0.5">View upcoming screenings and download reports</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left: calendar + upcoming */}
                <div className="space-y-4">
                    {/* Mini calendar */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-gray-800 text-sm">March 2026</h3>
                            <div className="flex gap-1">
                                <button className="p-1 rounded-lg hover:bg-gray-100 text-gray-500 transition">
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button className="p-1 rounded-lg hover:bg-gray-100 text-gray-500 transition">
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-7 gap-0.5 text-center">
                            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                                <div key={d} className="text-xs text-gray-400 font-medium py-1">{d}</div>
                            ))}
                            {calDays.map((day, idx) => (
                                <div
                                    key={idx}
                                    className={`text-xs py-1.5 rounded-lg font-medium transition ${day == null
                                        ? ''
                                        : MARCH_2026_EVENTS.includes(String(day))
                                            ? 'bg-teal-500 text-white cursor-pointer'
                                            : day === 4
                                                ? 'bg-teal-100 text-teal-700'
                                                : 'text-gray-600 hover:bg-gray-100 cursor-pointer'
                                        }`}
                                >
                                    {day}
                                </div>
                            ))}
                        </div>
                        <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                            <div className="w-3 h-3 rounded-full bg-teal-500" />
                            <span>Screening scheduled</span>
                        </div>
                    </div>

                    {/* Upcoming screenings */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-sm">
                            <Calendar className="w-4 h-4 text-teal-500" />
                            Upcoming Screenings
                        </h3>
                        <div className="space-y-3">
                            {upcoming.map((u: any, i: number) => (
                                <div key={i} className="bg-teal-50 rounded-xl p-3 border border-teal-100">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Clock className="w-3.5 h-3.5 text-teal-500" />
                                        <span className="text-xs font-semibold text-teal-700">{u.date} · {u.time}</span>
                                    </div>
                                    <p className="text-sm font-medium text-gray-800">{u.child}</p>
                                    <p className="text-xs text-gray-500">{u.type} · {u.school}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: report library */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Toolbar */}
                    <div className="flex flex-wrap gap-3">
                        <div className="relative flex-1 min-w-40">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search reports..."
                                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white"
                            />
                        </div>
                        <select
                            value={filterChild}
                            onChange={(e) => setFilterChild(e.target.value)}
                            className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-400"
                        >
                            <option value="All">All Children</option>
                            {children?.map(c => (
                                <option key={c.id} value={`${c.first_name} ${c.last_name}`}>{c.first_name}</option>
                            ))}
                        </select>
                        {selected.length > 0 && (
                            <button className="flex items-center gap-1.5 px-3 py-2 bg-teal-600 text-white text-sm rounded-xl font-semibold hover:bg-teal-700 transition">
                                <Download className="w-4 h-4" />
                                Download {selected.length} selected
                            </button>
                        )}
                    </div>

                    {/* Report table */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="px-4 py-3 text-left">
                                            <input
                                                type="checkbox"
                                                onChange={(e) => setSelected(e.target.checked ? filtered.map((r) => r.id) : [])}
                                                checked={selected.length === filtered.length && filtered.length > 0}
                                                className="rounded"
                                            />
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Child</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Result</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                                                <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                                                Loading reports...
                                            </td>
                                        </tr>
                                    ) : filtered.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-10 text-center text-gray-400 font-medium">
                                                No reports found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filtered.map((r, idx) => (
                                            <motion.tr
                                                key={r.id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: idx * 0.04 }}
                                                className="hover:bg-gray-50 transition"
                                            >
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selected.includes(r.id)}
                                                        onChange={() => toggleSelect(r.id)}
                                                        className="rounded"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="font-medium text-gray-800">{r.students.first_name}</p>
                                                    <p className="text-xs text-gray-400">School Screening</p>
                                                </td>
                                                <td className="px-4 py-3 text-gray-600">
                                                    {format(new Date(r.created_at), 'MMM d, yyyy')}
                                                </td>
                                                <td className="px-4 py-3 text-gray-600 text-xs">Audiometry Screening</td>
                                                <td className="px-4 py-3">
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${resultBadge[r.overall_status] || resultBadge.Pending}`}>
                                                        {r.overall_status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => setViewReport(r)}
                                                            className="p-1.5 rounded-lg hover:bg-teal-50 text-teal-600 transition"
                                                            title="View"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition"
                                                            title="Download"
                                                        >
                                                            <Download className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            className="p-1.5 rounded-lg hover:bg-purple-50 text-purple-600 transition"
                                                            title="Share"
                                                        >
                                                            <Share2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* PDF viewer modal */}
            {viewReport && (
                <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <div>
                                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-teal-500" />
                                    {viewReport.type || 'Audiometry Screening'} — {viewReport.students.first_name} {viewReport.students.last_name}
                                </h3>
                                <p className="text-xs text-gray-400">{format(new Date(viewReport.created_at), 'MMM d, yyyy')} · {viewReport.health_worker?.full_name || 'School Nurse'}</p>
                            </div>
                            <button onClick={() => setViewReport(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
                        </div>
                        {/* Mock PDF content */}
                        <div className="p-6 bg-gray-50 min-h-64 flex flex-col items-center justify-center">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 w-full max-w-md p-6 space-y-4">
                                <div className="text-center border-b pb-3">
                                    <h4 className="font-bold text-gray-900">HearSafe Screening Report</h4>
                                    <p className="text-xs text-gray-400">Screening ID: SCR-{viewReport.id.toString().padStart(6, '0')}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div><span className="text-gray-400 text-xs">Child</span><p className="font-medium">{viewReport.students.first_name} {viewReport.students.last_name}</p></div>
                                    <div><span className="text-gray-400 text-xs">Date</span><p className="font-medium">{format(new Date(viewReport.created_at), 'PPP')}</p></div>
                                    <div><span className="text-gray-400 text-xs">Clinician</span><p className="font-medium">{viewReport.health_worker?.full_name || 'School Nurse'}</p></div>
                                    <div><span className="text-gray-400 text-xs">School</span><p className="font-medium">{viewReport.students.schools?.name || 'Education Center'}</p></div>
                                    <div><span className="text-gray-400 text-xs">Result</span>
                                        <p className={`font-bold inline-flex items-center gap-1 ${viewReport.overall_status === 'Normal' ? 'text-emerald-600' : viewReport.overall_status === 'Severe' || viewReport.overall_status === 'Profound' ? 'text-red-600' : 'text-amber-600'}`}>
                                            {(viewReport.overall_status === 'Normal') && <CheckCircle className="w-3.5 h-3.5" />}
                                            {viewReport.overall_status}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2 px-6 py-4 border-t border-gray-100">
                            <button className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-teal-600 text-white rounded-xl font-semibold text-sm hover:bg-teal-700 transition">
                                <Download className="w-4 h-4" /> Download PDF
                            </button>
                            <button className="flex items-center justify-center gap-1.5 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 transition">
                                <Share2 className="w-4 h-4 text-purple-500" /> Share
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
