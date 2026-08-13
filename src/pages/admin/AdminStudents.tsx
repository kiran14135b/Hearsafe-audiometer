import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    Search, Filter, ChevronDown, AlertTriangle, Download,
    Users, CheckCircle, Clock, Plus,
} from 'lucide-react';
import {
    PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { useAdminStudents } from '../../hooks/admin/useAdminStudents';
import { AddStudentModal } from '../../components/AddStudentModal';
import { useAddStudent } from '../../hooks/useStudents';
import toast from 'react-hot-toast';

const statusMap: Record<string, { badge: string; priority: number }> = {
    Severe: { badge: 'bg-red-100 text-red-700', priority: 1 },
    Profound: { badge: 'bg-red-100 text-red-800', priority: 0 },
    Moderate: { badge: 'bg-orange-100 text-orange-700', priority: 2 },
    Mild: { badge: 'bg-amber-100 text-amber-700', priority: 3 },
    Normal: { badge: 'bg-emerald-100 text-emerald-700', priority: 5 },
};

function getStatusConfig(status: string | null) {
    if (!status) return { badge: 'bg-gray-100 text-gray-500', priority: 6 };
    return statusMap[status] ?? { badge: 'bg-gray-100 text-gray-500', priority: 6 };
}

export default function AdminStudents() {
    const { data: students = [], isLoading } = useAdminStudents();
    const { mutateAsync: addStudent } = useAddStudent();

    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterSchool, setFilterSchool] = useState('All');
    const [showAtRisk, setShowAtRisk] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const schoolOptions = useMemo(
        () => ['All', ...Array.from(new Set(students.map(s => s.school_name ?? 'Unknown')))],
        [students]
    );

    const filtered = useMemo(() => {
        return students.filter(s => {
            const name = `${s.first_name} ${s.last_name}`.toLowerCase();
            const school = s.school_name?.toLowerCase() ?? '';
            const matchSearch = name.includes(search.toLowerCase()) || school.includes(search.toLowerCase());
            const matchStatus = filterStatus === 'All' || s.overall_status === filterStatus;
            const matchSchool = filterSchool === 'All' || s.school_name === filterSchool;
            const isAtRisk = (s.screening_status === 'refer' || ['Severe', 'Profound', 'Moderate', 'Mild'].includes(s.overall_status || '')) && s.overall_status !== 'Normal';
            const matchRisk = !showAtRisk || isAtRisk;
            return matchSearch && matchStatus && matchSchool && matchRisk;
        });
    }, [students, search, filterStatus, filterSchool, showAtRisk]);

    const atRiskCount = useMemo(
        () => students.filter(s => (s.screening_status === 'refer' || ['Severe', 'Profound', 'Moderate', 'Mild'].includes(s.overall_status || '')) && s.overall_status !== 'Normal').length,
        [students]
    );

    // Distribution donut chart data
    const distData = useMemo(() => {
        const passCount = students.filter(s => s.screening_status === 'pass').length;
        const monitorCount = students.filter(s => s.screening_status === 'monitor').length;
        const referCount = students.filter(s => s.screening_status === 'refer').length;
        return [
            { name: 'Pass', value: passCount, color: '#10b981' },
            { name: 'Monitor', value: monitorCount, color: '#f59e0b' },
            { name: 'Refer', value: referCount, color: '#ef4444' },
        ];
    }, [students]);

    // Class-wise at-risk chart data
    const classData = useMemo(() => {
        const classMap: Record<string, { atRisk: number; normal: number }> = {};
        for (const s of students) {
            const cls = s.class || 'Unknown';
            if (!classMap[cls]) classMap[cls] = { atRisk: 0, normal: 0 };
            const isRisk = (s.screening_status === 'refer' || ['Severe', 'Profound', 'Moderate', 'Mild'].includes(s.overall_status || '')) && s.overall_status !== 'Normal';
            if (isRisk) classMap[cls].atRisk++;
            else classMap[cls].normal++;
        }
        return Object.entries(classMap)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([class_name, val]) => ({ class_name, ...val }));
    }, [students]);

    const handleExportCSV = () => {
        if (!filtered.length) return;
        const headers = ['First Name', 'Last Name', 'Class', 'Section', 'Academic Year', 'School', 'Status', 'Score', 'Last Screening'];
        const rows = filtered.map(s =>
            [`"${s.first_name}"`, `"${s.last_name}"`, `"${s.class}"`, `"${s.section}"`,
            `"${s.academic_year ?? ''}"`, `"${s.school_name ?? ''}"`, `"${s.overall_status ?? ''}"`,
            `"${s.health_score ?? ''}"`, `"${s.last_screening ? new Date(s.last_screening).toLocaleDateString() : ''}"`].join(',')
        );
        const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'admin_students_export.csv';
        link.click();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Student Management</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {isLoading ? 'Loading...' : `System-wide · ${students.length} enrolled · ${atRiskCount} at risk`}
                    </p>
                </div>
                <div className="flex gap-3">
                    <button onClick={handleExportCSV} className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition">
                        <Download className="w-4 h-4" />Export CSV
                    </button>
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-md shadow-indigo-100">
                        <Plus className="w-4 h-4" />Add Student
                    </button>
                </div>
            </div>

            {/* At-risk alert */}
            {!isLoading && atRiskCount > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <p className="font-semibold text-red-800 text-sm">{atRiskCount} Students Require Immediate Attention</p>
                        <p className="text-xs text-red-600 mt-0.5">These students have failed screenings or show declining hearing trends that require ENT referral.</p>
                    </div>
                    <button onClick={() => setShowAtRisk(!showAtRisk)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${showAtRisk ? 'bg-red-500 text-white' : 'bg-white text-red-700 border border-red-200'}`}>
                        {showAtRisk ? 'Show All' : 'Show At-Risk Only'}
                    </button>
                </div>
            )}

            {/* Stats + Charts */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* KPI */}
                <div className="grid grid-cols-2 gap-3 content-start">
                    {[
                        { label: 'Total Students', value: isLoading ? '—' : students.length.toLocaleString(), icon: Users, color: 'from-indigo-500 to-purple-600', bg: 'bg-indigo-50 text-indigo-700' },
                        { label: 'Screened', value: isLoading ? '—' : students.filter(s => !!s.overall_status).length.toLocaleString(), icon: CheckCircle, color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-50 text-emerald-700' },
                        { label: 'At-Risk', value: isLoading ? '—' : atRiskCount.toLocaleString(), icon: AlertTriangle, color: 'from-red-500 to-rose-600', bg: 'bg-red-50 text-red-700' },
                        { label: 'Pending Tests', value: isLoading ? '—' : students.filter(s => !s.overall_status).length.toLocaleString(), icon: Clock, color: 'from-amber-500 to-orange-600', bg: 'bg-amber-50 text-amber-700' },
                    ].map(({ label, value, icon: Icon, color, bg }) => (
                        <motion.div key={label} className={`${bg} border border-white/80 rounded-xl p-4 shadow-sm`}>
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center mb-2 shadow`}>
                                <Icon className="w-4 h-4 text-white" />
                            </div>
                            <p className="text-2xl font-bold">{value}</p>
                            <p className="text-xs font-medium mt-0.5">{label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Distribution Pie */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <p className="font-semibold text-gray-800 mb-3 text-sm">Health Status Distribution</p>
                    <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                            <Pie data={distData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                                {distData.map((d, i) => <Cell key={i} fill={d.color} />)}
                            </Pie>
                            <Tooltip />
                            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Grade breakdown */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <p className="font-semibold text-gray-800 mb-3 text-sm">At-Risk by Grade</p>
                    <ResponsiveContainer width="100%" height={160}>
                        <BarChart data={classData} layout="vertical" barCategoryGap="20%">
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                            <XAxis type="number" tick={{ fontSize: 10 }} />
                            <YAxis type="category" dataKey="class_name" tick={{ fontSize: 10 }} width={55} />
                            <Tooltip />
                            <Bar dataKey="atRisk" fill="#ef4444" name="At-Risk" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search students or school..."
                        className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white" />
                </div>
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                        className="pl-9 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-400">
                        <option>All</option>
                        <option value="Normal">Normal</option>
                        <option value="Mild">Mild</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Severe">Severe</option>
                        <option value="Profound">Profound</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                <div className="relative">
                    <select value={filterSchool} onChange={e => setFilterSchool(e.target.value)}
                        className="px-4 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-400">
                        {schoolOptions.map(s => <option key={s}>{s}</option>)}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                {['Student', 'Grade', 'Section', 'Academic Year', 'School', 'Status', 'Score', 'Last Screening'].map(h => (
                                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <tr><td colSpan={8} className="py-12 text-center">
                                    <div className="w-7 h-7 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto" />
                                    <p className="text-sm text-gray-400 mt-3">Loading students...</p>
                                </td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={8} className="py-12 text-center">
                                    <Users className="w-10 h-10 text-gray-200 mx-auto" />
                                    <p className="text-sm text-gray-400 mt-3">No students found.</p>
                                </td></tr>
                            ) : filtered.map((s, idx) => {
                                const scfg = getStatusConfig(s.overall_status);
                                return (
                                    <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                                        className="hover:bg-gray-50/70 transition">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                                                    {s.first_name[0]}{s.last_name[0]}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-800">{s.first_name} {s.last_name}</p>
                                                    {s.age && <p className="text-xs text-gray-400">Age {s.age}</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">{s.class}</td>
                                        <td className="px-4 py-3 text-gray-600">{s.section}</td>
                                        <td className="px-4 py-3 text-gray-500 text-xs">{s.academic_year ?? '—'}</td>
                                        <td className="px-4 py-3 text-gray-600 text-xs max-w-[140px] truncate">{s.school_name ?? '—'}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${scfg.badge}`}>
                                                {s.overall_status ?? 'Pending'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {s.health_score != null ? (
                                                <span className={`font-bold ${s.health_score >= 80 ? 'text-emerald-600' : s.health_score >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
                                                    {s.health_score}
                                                </span>
                                            ) : <span className="text-gray-300">—</span>}
                                        </td>
                                        <td className="px-4 py-3 text-gray-400 text-xs">
                                            {s.last_screening ? new Date(s.last_screening).toLocaleDateString() : 'Not screened'}
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {!isLoading && (
                    <div className="px-6 py-3 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
                        <p className="text-xs text-gray-400">Showing {filtered.length} of {students.length} students</p>
                        {atRiskCount > 0 && (
                            <p className="text-xs text-red-500 font-medium flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />{atRiskCount} at-risk
                            </p>
                        )}
                    </div>
                )}
            </div>

            <AddStudentModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)}
                schoolId="" // Not used when school_name is provided/created
                onAdd={async (newStudent) => {
                    try {
                        await addStudent(newStudent);
                        toast.success('Student added successfully!');
                    } catch (error: any) {
                        toast.error(error?.message || 'Failed to add student');
                        throw error;
                    }
                }}
            />
        </div>
    );
}
