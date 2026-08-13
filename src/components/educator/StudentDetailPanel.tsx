import { X, Phone, Mail, BookOpen, Calendar, MessageSquare, User, FileText } from 'lucide-react';
import { HealthScoreGauge } from './HealthScoreGauge';
import { StatusBadge } from './StatusBadge';
import type { EducatorStudent } from '../../hooks/educator/useEducatorStudents';
import type { EducatorScreening } from '../../hooks/educator/useEducatorScreenings';
import { format } from 'date-fns';

interface StudentDetailPanelProps {
    student: EducatorStudent | null;
    screenings: EducatorScreening[];
    onClose: () => void;
}

const DEMO_NOTES = [
    { date: '2026-02-15', note: 'Follow-up scheduled after latest screening.' },
    { date: '2026-01-10', note: 'Parent contacted regarding hearing concerns.' },
];

export function StudentDetailPanel({ student, screenings, onClose }: StudentDetailPanelProps) {
    if (!student) return null;

    const studentScreenings = screenings.filter(s => s.student_id === student.id);

    return (
        <div className="fixed inset-0 z-40 overflow-hidden" aria-modal="true">
            <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={onClose} />

            <div className="absolute inset-y-0 right-0 w-full max-w-xl bg-white shadow-2xl flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-emerald-50 to-white">
                    <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
                            {student.first_name[0]}{student.last_name[0]}
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">{student.first_name} {student.last_name}</h2>
                                <p className="text-sm text-gray-500">
                                    Class {student.class} · Section {student.section} · {student.academic_year}
                                </p>
                                <p className="text-xs text-gray-400 font-medium">
                                    {student.school_name || 'No school assigned'}
                                </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
                    {/* Health Score */}
                    <div className="px-6 py-5">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-emerald-600" />
                            Health Overview
                        </h3>
                        <div className="flex items-center gap-6">
                            <HealthScoreGauge score={student.healthScore ?? null} size="lg" />
                            <div className="space-y-2">
                                <div>
                                    <p className="text-xs text-gray-500">Current Status</p>
                                    <StatusBadge status={student.overallStatus} />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Last Screened</p>
                                    <p className="text-sm font-medium text-gray-800">
                                        {student.lastScreeningDate
                                            ? format(new Date(student.lastScreeningDate), 'MMM d, yyyy')
                                            : 'Not screened yet'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Total Screenings</p>
                                    <p className="text-sm font-medium text-gray-800">{studentScreenings.length}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Screening History */}
                    <div className="px-6 py-5">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-emerald-600" />
                            Screening History
                        </h3>
                        {studentScreenings.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">No screenings recorded</p>
                        ) : (
                            <div className="space-y-3">
                                {studentScreenings.map((sc, idx) => (
                                    <div key={sc.id} className="flex items-start gap-3">
                                        <div className="flex flex-col items-center">
                                            <div className={`h-2.5 w-2.5 rounded-full mt-1.5 ${sc.overall_status === 'Normal' ? 'bg-emerald-500' : sc.overall_status === 'Mild' ? 'bg-yellow-400' : sc.overall_status === 'Moderate' ? 'bg-orange-500' : 'bg-red-500'}`} />
                                            {idx < studentScreenings.length - 1 && <div className="w-px flex-1 bg-gray-200 mt-1 min-h-6" />}
                                        </div>
                                        <div className="flex-1 pb-3">
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-medium text-gray-800">
                                                    {format(new Date(sc.created_at), 'MMM d, yyyy')}
                                                </p>
                                                <StatusBadge status={sc.overall_status} size="xs" />
                                            </div>
                                            {sc.notes && <p className="text-xs text-gray-500 mt-1">{sc.notes}</p>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Parent Contact */}
                    <div className="px-6 py-5">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <User className="h-4 w-4 text-emerald-600" />
                            Parent / Guardian
                        </h3>
                        <div className="rounded-xl bg-gray-50 p-4 space-y-3">
                            <p className="text-sm font-semibold text-gray-800">{student.parentName ?? '—'}</p>
                            {student.parentPhone && (
                                <a href={`tel:${student.parentPhone}`} className="flex items-center gap-2 text-sm text-emerald-700 hover:underline">
                                    <Phone className="h-4 w-4" />
                                    {student.parentPhone}
                                </a>
                            )}
                            {student.parentEmail && (
                                <a href={`mailto:${student.parentEmail}`} className="flex items-center gap-2 text-sm text-emerald-700 hover:underline">
                                    <Mail className="h-4 w-4" />
                                    {student.parentEmail}
                                </a>
                            )}
                            <button className="w-full mt-2 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors">
                                <MessageSquare className="h-4 w-4" />
                                Send Message
                            </button>
                        </div>
                    </div>

                    {/* Educator Notes */}
                    <div className="px-6 py-5">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <FileText className="h-4 w-4 text-emerald-600" />
                            Educator Notes
                        </h3>
                        <div className="space-y-2 mb-4">
                            {DEMO_NOTES.map((note, i) => (
                                <div key={i} className="rounded-lg bg-amber-50 border border-amber-100 px-3 py-2 text-sm">
                                    <p className="text-xs text-amber-600 font-medium mb-0.5">{format(new Date(note.date), 'MMM d, yyyy')}</p>
                                    <p className="text-gray-700">{note.note}</p>
                                </div>
                            ))}
                        </div>
                        <textarea
                            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                            rows={3}
                            placeholder="Add a note about this student..."
                        />
                        <button className="mt-2 w-full rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 transition-colors">
                            Save Note
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
