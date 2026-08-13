import { useState, useMemo } from 'react';
import { Search, Filter, Plus, Eye, MessageSquare, CheckSquare, Square, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useEducatorStudents, useAddEducatorStudent } from '../../hooks/educator/useEducatorStudents';
import { useEducatorScreenings } from '../../hooks/educator/useEducatorScreenings';
import { useSchools } from '../../hooks/useSchools';
import { StudentDetailPanel } from '../../components/educator/StudentDetailPanel';
import { StatusBadge } from '../../components/educator/StatusBadge';
import type { EducatorStudent } from '../../hooks/educator/useEducatorStudents';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { format } from 'date-fns';

const CLASS_OPTIONS = ['4A', '4B', '5A', '5B'];
const STATUS_OPTIONS = ['Normal', 'Mild', 'Moderate', 'Severe'];

export default function EducatorStudents() {
    const { profile } = useAuth();
    const { data: students = [], isLoading } = useEducatorStudents(profile?.school_id ?? null);
    const { data: screenings = [] } = useEducatorScreenings(profile?.school_id ?? null);
    const { data: schools = [] } = useSchools();
    const addStudent = useAddEducatorStudent();

    const [search, setSearch] = useState('');
    const [filterClass, setFilterClass] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<EducatorStudent | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [showAddModal, setShowAddModal] = useState(false);
    const { register, handleSubmit, reset, formState: { errors } } = useForm<any>();

    const filtered = useMemo(() => {
        return students.filter(s => {
            const name = `${s.first_name} ${s.last_name}`.toLowerCase();
            if (search && !name.includes(search.toLowerCase())) return false;
            if (filterClass && s.class !== filterClass) return false;
            if (filterStatus && s.overallStatus !== filterStatus) return false;
            return true;
        });
    }, [students, search, filterClass, filterStatus]);

    const toggleSelect = (id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id); else next.add(id);
            return next;
        });
    };

    const toggleAll = () => {
        if (selectedIds.size === filtered.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filtered.map(s => s.id)));
        }
    };

    const onAddSubmit = async (data: any) => {
        const selectedSchool = (schools as any[]).find(s => s.name === data.school_name);
        const sid = selectedSchool?.id || profile?.school_id || 'd1ba280f-90db-4927-8178-5d43ef19ec6b';

        try {
            await addStudent.mutateAsync({
                ...data,
                school_id: sid,
                profile_id: null,
                parent_id: null,
            });
            toast.success('Student added successfully!');
            setShowAddModal(false);
            reset();
        } catch (error: any) {
            console.error(error);
            toast.error(error?.message || 'Failed to add student.');
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">My Students</h1>
                    <p className="mt-1 text-sm text-gray-500">{students.length} students across {new Set(students.map(s => s.section)).size} sections.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors"
                >
                    <Plus className="h-4 w-4" />
                    Add Student
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search students..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-400" />
                    <select
                        value={filterClass}
                        onChange={e => setFilterClass(e.target.value)}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                        <option value="">All Classes</option>
                        {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                        <option value="">All Statuses</option>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                {(search || filterClass || filterStatus) && (
                    <button onClick={() => { setSearch(''); setFilterClass(''); setFilterStatus(''); }}
                        className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
                        <X className="h-3.5 w-3.5" /> Clear
                    </button>
                )}
            </div>

            {/* Bulk Actions */}
            {selectedIds.size > 0 && (
                <div className="flex items-center gap-3 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <span className="text-sm font-medium text-emerald-700">{selectedIds.size} selected</span>
                    <button className="text-sm text-emerald-700 hover:text-emerald-800 font-medium">Schedule Screening</button>
                    <button className="text-sm text-emerald-700 hover:text-emerald-800 font-medium">Message Parents</button>
                    <button className="text-sm text-emerald-700 hover:text-emerald-800 font-medium">Export</button>
                    <button onClick={() => setSelectedIds(new Set())} className="ml-auto text-xs text-gray-400 hover:text-gray-600">Clear</button>
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <div className="col-span-1 flex items-center">
                        <button onClick={toggleAll}>
                            {selectedIds.size === filtered.length && filtered.length > 0
                                ? <CheckSquare className="h-4 w-4 text-emerald-600" />
                                : <Square className="h-4 w-4 text-gray-300" />}
                        </button>
                    </div>
                    <div className="col-span-2">Student</div>
                    <div className="col-span-2">School</div>
                    <div className="col-span-1">Section</div>
                    <div className="col-span-2">Last Screened</div>
                    <div className="col-span-2">Status</div>
                    <div className="col-span-1">Score</div>
                    <div className="col-span-1 text-right">Actions</div>
                </div>

                {/* Rows */}
                <div className="divide-y divide-gray-50">
                    {isLoading ? (
                        <div className="p-8 text-center">
                            <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                                <div className="h-4 w-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                                Loading students...
                            </div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-400">No students match your filters.</div>
                    ) : filtered.map((student) => (
                        <div
                            key={student.id}
                            className={clsx(
                                'grid grid-cols-12 gap-4 px-6 py-3.5 items-center hover:bg-gray-50/50 transition-colors cursor-pointer',
                                selectedIds.has(student.id) && 'bg-emerald-50/40'
                            )}
                            onClick={() => setSelectedStudent(student)}
                        >
                            <div className="col-span-1" onClick={e => { e.stopPropagation(); toggleSelect(student.id); }}>
                                {selectedIds.has(student.id)
                                    ? <CheckSquare className="h-4 w-4 text-emerald-600" />
                                    : <Square className="h-4 w-4 text-gray-300 hover:text-gray-400" />}
                            </div>
                            <div className="col-span-2 flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold flex-shrink-0">
                                    {student.first_name[0]}{student.last_name[0]}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 truncate">{student.first_name} {student.last_name}</p>
                                    <p className="text-xs text-gray-400">Class {student.class}</p>
                                </div>
                            </div>
                            <div className="col-span-2 truncate text-xs text-gray-600">
                                {student.school_name || '—'}
                            </div>
                            <div className="col-span-1">
                                <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded">{student.section}</span>
                            </div>
                            <div className="col-span-2 text-sm text-gray-500">
                                {student.lastScreeningDate
                                    ? format(new Date(student.lastScreeningDate), 'MMM d, yyyy')
                                    : <span className="text-gray-300">Never</span>}
                            </div>
                            <div className="col-span-2">
                                <StatusBadge status={student.overallStatus} />
                            </div>
                            <div className="col-span-1">
                                {(student.healthScore ?? null) !== null ? (
                                    <span className={clsx('text-sm font-bold',
                                        (student.healthScore ?? 0) >= 80 ? 'text-emerald-600' :
                                            (student.healthScore ?? 0) >= 60 ? 'text-amber-600' : 'text-red-600'
                                    )}>{student.healthScore}</span>
                                ) : <span className="text-gray-300 text-sm">—</span>}
                            </div>
                            <div className="col-span-1 flex items-center justify-end gap-1" onClick={e => e.stopPropagation()}>
                                <button onClick={() => setSelectedStudent(student)} title="View Profile" className="p-1.5 rounded-md text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors">
                                    <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button title="Message Parent" className="p-1.5 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                                    <MessageSquare className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="px-6 py-3 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
                    <p className="text-xs text-gray-400">Showing {filtered.length} of {students.length} students</p>
                </div>
            </div>

            {/* Student Detail Panel */}
            {selectedStudent && (
                <StudentDetailPanel
                    student={selectedStudent}
                    screenings={screenings}
                    onClose={() => setSelectedStudent(null)}
                />
            )}

            {/* Add Student Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-gray-900">Add New Student</h2>
                            <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(onAddSubmit)} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">First Name *</label>
                                    <input {...register('first_name', { required: true })}
                                        className={clsx('w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500', errors.first_name ? 'border-red-300' : 'border-gray-200')} placeholder="First name" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Last Name *</label>
                                    <input {...register('last_name', { required: true })}
                                        className={clsx('w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500', errors.last_name ? 'border-red-300' : 'border-gray-200')} placeholder="Last name" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Class *</label>
                                    <select {...register('class', { required: true })}
                                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                                        <option value="">Select class</option>
                                        {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'].map(g => <option key={g} value={g}>{g}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Section *</label>
                                    <select {...register('section', { required: true })}
                                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                                        <option value="">Select section</option>
                                        {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Academic Year *</label>
                                    <input {...register('academic_year', { required: true })}
                                        className={clsx('w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500', errors.academic_year ? 'border-red-300' : 'border-gray-200')} placeholder="e.g. 2025-26" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">School *</label>
                                    <input {...register('school_name', { required: true })}
                                        list="educator-schools-list"
                                        defaultValue={students[0]?.school_name || 'Your School'}
                                        className={clsx('w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500', errors.school_name ? 'border-red-300' : 'border-gray-200')} />
                                    <datalist id="educator-schools-list">
                                        {(schools as any[]).map(s => (
                                            <option key={s.id} value={s.name} />
                                        ))}
                                    </datalist>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAddModal(false)}
                                    className="flex-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={addStudent.isPending}
                                    className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors">
                                    {addStudent.isPending ? 'Adding...' : 'Add Student'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
