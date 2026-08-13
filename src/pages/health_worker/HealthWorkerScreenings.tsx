import { useState, useEffect } from 'react';
import { History, Volume2, ChevronRight, PlayCircle, Clock, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useStudents } from '../../hooks/useStudents';
import { useAuth } from '../../contexts/AuthContext';
import { useScreenings } from '../../hooks/useScreenings';
import toast from 'react-hot-toast';
import { ScreeningModule } from '../../components/screening/ScreeningModule';
import { SearchableStudentSelect } from '../../components/health_worker/SearchableStudentSelect';
import { ScreeningReportModal } from '../../components/health_worker/ScreeningReportModal';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { useSchools } from '../../hooks/useSchools';
import { AddStudentModal } from '../../components/AddStudentModal';
import { useAddStudent } from '../../hooks/useStudents';
import { Building2, Plus } from 'lucide-react';

type TestPhase = 'selection' | 'testing' | 'history';

const STATUS_STYLES: Record<string, string> = {
    Normal: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    Mild: 'bg-amber-50 text-amber-700 ring-amber-200',
    Moderate: 'bg-orange-50 text-orange-700 ring-orange-200',
    Severe: 'bg-red-50 text-red-700 ring-red-200',
    Profound: 'bg-purple-50 text-purple-700 ring-purple-200',
};

const STATUS_DOTS: Record<string, string> = {
    Normal: 'bg-emerald-400',
    Mild: 'bg-amber-400',
    Moderate: 'bg-orange-400',
    Severe: 'bg-red-500',
    Profound: 'bg-purple-500',
};

export default function HealthWorkerScreenings() {
    const location = useLocation();
    const navState = location.state as { tab?: string; studentId?: string; studentName?: string } | null;

    const [activePhase, setActivePhase] = useState<TestPhase>('selection');
    const [filterStudentId, setFilterStudentId] = useState<string>('');
    const [filterStudentName, setFilterStudentName] = useState<string>('');
    const [selectedScreening, setSelectedScreening] = useState<any>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    
    const { profile } = useAuth();
    const workerId = profile?.id || null;
    const { data: schools = [] } = useSchools();
    
    // Manual school override for searching students in other schools
    const [activeSchoolId, setActiveSchoolId] = useState<string>('');
    // Removed auto-default to primarySchoolId to default to 'All School'

    const { data: students, isLoading: studentsLoading } = useStudents(activeSchoolId);
    const { data: history, isLoading: historyLoading } = useScreenings({ healthWorkerId: workerId ?? '' });
    const { mutateAsync: addStudent } = useAddStudent();
    
    const [studentId, setStudentId] = useState('');
    const currentStudent = students?.find(s => s.id === studentId);

    // Auto-navigate to history tab with student filter when arriving from ClassDetailsModal
    useEffect(() => {
        if (navState?.tab === 'history') {
            setActivePhase('history');
            if (navState.studentId) {
                setFilterStudentId(navState.studentId);
                setFilterStudentName(navState.studentName || '');
            }
            // Clear router state so refreshing doesn't re-trigger
            window.history.replaceState({}, document.title);
        }
    }, []);

    const displayedHistory = filterStudentId
        ? history?.filter(r => (r as any).student_id === filterStudentId)
        : history;

    const clearFilter = () => {
        setFilterStudentId('');
        setFilterStudentName('');
    };

    const handleStartTest = () => {
        if (!studentId) { toast.error('Please select a student first'); return; }
        setActivePhase('testing');
    };

    return (
        <div className="space-y-6 pb-12">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Clinical Screening</h1>
                <p className="mt-1 text-sm text-gray-500">Conduct professional pure-tone audiometry tests</p>
            </div>

            {(activePhase === 'selection' || activePhase === 'history') && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Tab Navigation */}
                    <div className="flex border-b border-gray-100">
                        {[
                            { id: 'selection', label: 'New Test', icon: Volume2 },
                            { id: 'history', label: 'Screening History', icon: History },
                        ].map(({ id, label, icon: Icon }) => (
                            <button key={id} onClick={() => setActivePhase(id as TestPhase)}
                                className={clsx(
                                    'flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold border-b-2 transition-all',
                                    activePhase === id
                                        ? 'border-indigo-600 text-indigo-600 bg-indigo-50/40'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                )}>
                                <Icon className="w-4 h-4" />{label}
                            </button>
                        ))}
                    </div>

                    {/* New Test Tab */}
                    {activePhase === 'selection' && (
                        <div className="p-8 max-w-lg mx-auto min-h-96 flex flex-col justify-center">
                            <div className="text-center mb-8">
                                <div className="mx-auto w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mb-4 shadow-md shadow-indigo-100">
                                    <Volume2 className="w-9 h-9 text-indigo-600" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">Select Patient</h3>
                                <p className="text-sm text-gray-500 mt-1.5 font-medium tracking-tight">Choose a student to begin the audiometry screening</p>
                            </div>

                            <div className="space-y-4">
                                {/* School Selector */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5 px-1">
                                        <Building2 className="w-3.5 h-3.5" />
                                        Work Location / School
                                    </label>
                                    <select 
                                        value={activeSchoolId}
                                        onChange={(e) => { 
                                            setActiveSchoolId(e.target.value);
                                            setStudentId(''); // Clear selection when changing schools
                                        }}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-sm font-semibold text-gray-700 focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
                                    >
                                        <option value="">All School</option>
                                        {(schools as any[]).map(s => (
                                            <option key={s.id} value={s.id}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="relative">
                                    <SearchableStudentSelect
                                        students={students}
                                        selectedId={studentId}
                                        onSelect={setStudentId}
                                        isLoading={studentsLoading}
                                    />
                                    <div className="absolute right-0 -top-7">
                                        <button 
                                            onClick={() => setIsAddModalOpen(true)}
                                            className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg transition-colors"
                                        >
                                            <Plus className="w-3 h-3" /> Quick Add
                                        </button>
                                    </div>
                                </div>

                                {studentId && currentStudent && (
                                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center gap-3 bg-indigo-50 border border-indigo-100 rounded-xl p-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white font-bold text-sm flex items-center justify-center">
                                            {currentStudent.first_name.charAt(0)}{currentStudent.last_name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-indigo-900 text-sm">{currentStudent.first_name} {currentStudent.last_name}</p>
                                            <p className="text-xs text-indigo-500">Class {currentStudent.class} · Section {currentStudent.section}</p>
                                        </div>
                                        <span className="ml-auto flex items-center gap-1 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded-lg">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Ready
                                        </span>
                                    </motion.div>
                                )}

                                <button onClick={handleStartTest}
                                    className={clsx(
                                        'w-full flex items-center justify-center gap-2.5 rounded-xl py-3.5 text-base font-bold transition-all shadow-md',
                                        studentId
                                            ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    )}>
                                    <PlayCircle className="w-5 h-5" />
                                    Initialize & Start Screening
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* History Tab */}
                    {activePhase === 'history' && (
                        <div className="overflow-x-auto">
                            {/* Student filter banner */}
                            {filterStudentId && (
                                <div className="mx-4 mt-4 mb-2 flex items-center justify-between gap-3 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2.5">
                                    <span className="text-sm font-semibold text-indigo-700">
                                        Showing history for: <span className="font-black">{filterStudentName}</span>
                                    </span>
                                    <button
                                        onClick={clearFilter}
                                        className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 font-bold bg-white/70 px-2.5 py-1 rounded-lg border border-indigo-100 hover:border-indigo-300 transition-all"
                                    >
                                        <X className="w-3 h-3" /> Show All
                                    </button>
                                </div>
                            )}
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        {['Date', 'Patient', 'Score', 'Status'].map(h => (
                                            <th key={h} className={clsx(
                                                'py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide',
                                                h === 'Date' ? 'pl-6 pr-3 text-left' : 'px-3 text-left'
                                            )}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {historyLoading ? (
                                        <tr><td colSpan={4} className="py-12 text-center">
                                            <div className="w-7 h-7 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto" />
                                            <p className="text-sm text-gray-400 mt-3">Loading screening history...</p>
                                        </td></tr>
                                    ) : !displayedHistory?.length ? (
                                        <tr><td colSpan={4} className="py-12 text-center">
                                            <Clock className="w-10 h-10 text-gray-200 mx-auto" />
                                            <p className="text-sm text-gray-400 mt-3">{filterStudentId ? `No screenings found for ${filterStudentName}.` : 'No screening history yet.'}</p>
                                        </td></tr>
                                    ) : (
                                        displayedHistory.map((record, idx) => {
                                            const status = record.overall_status || 'Normal';
                                            return (
                                                <motion.tr key={record.id}
                                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.04 }}
                                                    onClick={() => setSelectedScreening(record)}
                                                    className="hover:bg-indigo-50/40 transition-colors cursor-pointer group">
                                                    <td className="py-3.5 pl-6 pr-3 text-gray-600 text-xs">
                                                        {new Date(record.created_at || '').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </td>
                                                    <td className="px-3 py-3.5">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                                                                {(record as any).students?.first_name?.charAt(0)}{(record as any).students?.last_name?.charAt(0)}
                                                            </div>
                                                            <span className="font-medium text-gray-800 text-sm">
                                                                {(record as any).students?.first_name} {(record as any).students?.last_name}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-3 py-3.5">
                                                        <span className="font-bold text-gray-700">
                                                            {record.health_score != null ? `${record.health_score}/100` : '—'}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-3.5">
                                                        <span className={clsx('inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-semibold ring-1', STATUS_STYLES[status] || STATUS_STYLES.Normal)}>
                                                            <span className={clsx('w-1.5 h-1.5 rounded-full', STATUS_DOTS[status] || STATUS_DOTS.Normal)} />
                                                            {status}
                                                        </span>
                                                    </td>
                                                </motion.tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Screening Module */}
            {activePhase === 'testing' && currentStudent && (
                <ScreeningModule
                    student={currentStudent}
                    healthWorkerId={workerId ?? ''}
                    onCancel={() => setActivePhase('selection')}
                    onComplete={() => { setStudentId(''); setActivePhase('selection'); }}
                />
            )}

            {/* Screening Report Modal (read-only) */}
            <ScreeningReportModal
                isOpen={!!selectedScreening}
                onClose={() => setSelectedScreening(null)}
                screening={selectedScreening}
            />

            {/* Quick Add Student Modal */}
            <AddStudentModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                schoolId={activeSchoolId}
                schoolName={(schools as any[]).find(s => s.id === activeSchoolId)?.name}
                onAdd={async (newStudent: any) => {
                    try {
                        const addedStudent = await addStudent(newStudent);
                        toast.success('Student added and context updated!');
                        
                        // If it's a new school, it might not be in the list yet. 
                        // But useAddStudent invalidates 'students', so it should refresh.
                        // We also want to select this student immediately.
                        if (newStudent.school_id && newStudent.school_id !== activeSchoolId) {
                            setActiveSchoolId(newStudent.school_id);
                        }
                        
                        // Use a slight timeout to let the student list refresh before selection
                        setTimeout(() => {
                            setStudentId(addedStudent.id);
                        }, 500);
                        
                    } catch (error: any) {
                        toast.error(error?.message || 'Failed to add student');
                        throw error;
                    }
                }}
            />
        </div>
    );
}
