import { useState } from 'react';
import { Search, Plus, MoreVertical, Download, Users, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { AddStudentModal } from '../../components/AddStudentModal';
import { useStudents, useAddStudent } from '../../hooks/useStudents';
import { useSchools } from '../../hooks/useSchools';
import { Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const STATUS_CONFIG = {
    Normal: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-400', icon: CheckCircle },
    Mild: { badge: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-400', icon: Clock },
    Moderate: { badge: 'bg-orange-50 text-orange-700 ring-orange-200', dot: 'bg-orange-400', icon: AlertCircle },
    Severe: { badge: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-500', icon: AlertCircle },
    Pending: { badge: 'bg-gray-50 text-gray-600 ring-gray-200', dot: 'bg-gray-300', icon: Clock },
};

export default function HealthWorkerStudents() {
    const { data: schools = [] } = useSchools();

    const [selectedSchoolId, setSelectedSchoolId] = useState<string>('');
    // Removed auto-default to primarySchoolId to default to 'All School'

    const activeSchoolId = selectedSchoolId;
    const activeSchoolName = (schools as any[]).find(s => s.id === activeSchoolId)?.name || 'Your School';

    const { data: students, isLoading } = useStudents(activeSchoolId);
    const { mutateAsync: addStudent } = useAddStudent();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const filteredStudents = students?.filter((s) => {
        const matchSearch = `${s.first_name} ${s.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.section.toLowerCase().includes(searchQuery.toLowerCase());

        const isPending = !s.overall_status;
        const statusMatches = filterStatus === 'All' ||
            (filterStatus === 'Pending' && isPending) ||
            (s.overall_status === filterStatus);

        return matchSearch && statusMatches;
    }) || [];

    const handleExportCSV = () => {
        if (!filteredStudents.length) return;
        const headers = ['First Name', 'Last Name', 'Class', 'Section', 'Academic Year', 'School'];
        const csvContent = [headers.join(','), ...filteredStudents.map(s => `"${s.first_name}","${s.last_name}","${s.class}","${s.section}","${s.academic_year || ''}","${s.school_name || ''}"`)].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'students_export.csv';
        link.click();
    };

    const totalStudents = filteredStudents.length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Students</h1>
                    <div className="mt-1 flex items-center gap-3">
                        <p className="text-sm text-gray-500 font-medium whitespace-nowrap">
                            {isLoading ? 'Loading...' : `${totalStudents} students enrolled`}
                        </p>
                        <div className="h-4 w-px bg-gray-200 hidden sm:block" />
                        <div className="relative flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                                <select 
                                    value={activeSchoolId}
                                    onChange={(e) => setSelectedSchoolId(e.target.value)}
                                    className="bg-transparent border-none p-0 pr-6 text-sm font-bold text-indigo-600 focus:ring-0 cursor-pointer hover:text-indigo-700 transition-colors"
                                >
                                    <option value="">All School</option>
                                    {(schools as any[]).map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button onClick={handleExportCSV}
                        className="flex items-center gap-2 px-3 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 shadow-sm transition">
                        <Download className="w-4 h-4" />Export CSV
                    </button>
                    <button onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-200 transition">
                        <Plus className="w-4 h-4" />Add Student
                    </button>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Total Enrolled', value: isLoading ? '—' : students?.length ?? 0, color: 'text-indigo-700 bg-indigo-50 border-indigo-100', icon: Users },
                    { label: 'Screened', value: isLoading ? '—' : students?.filter(s => !!s.overall_status).length ?? 0, color: 'text-emerald-700 bg-emerald-50 border-emerald-100', icon: CheckCircle },
                    { label: 'Pending Tests', value: isLoading ? '—' : students?.filter(s => !s.overall_status).length ?? 0, color: 'text-amber-700 bg-amber-50 border-amber-100', icon: Clock },
                ].map(({ label, value, color, icon: Icon }) => (
                    <div key={label} className={`${color} border rounded-2xl p-4 flex items-center gap-3`}>
                        <Icon className="w-5 h-5 flex-shrink-0" />
                        <div>
                            <p className="text-2xl font-bold">{value}</p>
                            <p className="text-xs font-medium">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Search + Filter Bar */}
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-center">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search students or section..."
                            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50" />
                    </div>
                    <div className="flex gap-2 flex-wrap">
                        {['All', 'Normal', 'Mild', 'Moderate', 'Severe', 'Pending'].map(s => (
                            <button key={s} onClick={() => setFilterStatus(s)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="py-3 pl-6 pr-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Student</th>
                                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Class</th>
                                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Section</th>
                                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Last Screening</th>
                                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                                <th className="py-3 pl-3 pr-6 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <tr><td colSpan={6} className="py-12 text-center">
                                    <div className="w-7 h-7 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto" />
                                    <p className="text-sm text-gray-400 mt-3">Loading students...</p>
                                </td></tr>
                            ) : filteredStudents.length === 0 ? (
                                <tr><td colSpan={6} className="py-12 text-center">
                                    <Users className="w-10 h-10 text-gray-200 mx-auto" />
                                    <p className="text-sm text-gray-400 mt-3">No students found.</p>
                                </td></tr>
                            ) : (
                                filteredStudents.map((student, idx) => {
                                    const statusKey = (student.overall_status as keyof typeof STATUS_CONFIG) || 'Pending';
                                    const cfg = STATUS_CONFIG[statusKey] || STATUS_CONFIG['Pending'];
                                    return (
                                        <motion.tr key={student.id}
                                            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }}
                                            className="hover:bg-gray-50/70 transition-colors">
                                            <td className="py-3.5 pl-6 pr-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white font-bold text-xs flex items-center justify-center">
                                                        {student.first_name.charAt(0)}{student.last_name.charAt(0)}
                                                    </div>
                                                    <span className="font-medium text-gray-900">{student.first_name} {student.last_name}</span>
                                                </div>
                                                <div className="mt-0.5 text-[10px] text-gray-400 font-medium flex items-center gap-1">
                                                    {student.academic_year} · {student.school_name} 
                                                    {student.school_city && (
                                                        <> · <span className="text-indigo-400/80">{student.school_city}</span></>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-3 py-3.5 text-gray-700 font-medium">{student.class}</td>
                                            <td className="px-3 py-3.5 text-gray-700 font-medium">{student.section}</td>
                                            <td className="px-3 py-3.5 text-gray-500">
                                                {student.lastScreening
                                                    ? new Date(student.lastScreening).toLocaleDateString()
                                                    : 'Not yet screened'}
                                            </td>
                                            <td className="px-3 py-3.5">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.badge}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                                    {statusKey}
                                                </span>
                                            </td>
                                            <td className="py-3.5 pl-3 pr-6 text-right">
                                                <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition">
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </motion.tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <AddStudentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
                schoolId={activeSchoolId}
                schoolName={activeSchoolName}
                onAdd={async (newStudent) => {
                    try {
                        await addStudent(newStudent);
                        toast.success('Student added successfully!');
                        setIsModalOpen(false);
                    } catch (error: any) {
                        console.error(error);
                        toast.error(error?.message || 'Failed to add student. Please try again.');
                        throw error;
                    }
                }} />
        </div>
    );
}
