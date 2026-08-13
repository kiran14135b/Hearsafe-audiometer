import { X, User, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { format, parseISO } from 'date-fns';
import { useNavigate } from 'react-router-dom';

interface ClassDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    className: string;
    screenings: any[];
}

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

export function ClassDetailsModal({ isOpen, onClose, className, screenings }: ClassDetailsModalProps) {
    const navigate = useNavigate();

    if (!isOpen) return null;

    const handleViewStudent = (screening: any) => {
        onClose();
        navigate('/health-worker/screenings', {
            state: {
                tab: 'history',
                studentId: screening.student_id,
                studentName: `${screening.students?.first_name} ${screening.students?.last_name}`,
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Class Breakdown: {className}</h3>
                        <p className="text-sm text-gray-500 mt-0.5">{screenings.length} students screened · click a student to view their screening report</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-3">
                        {screenings.map((s) => (
                            <button
                                key={s.id}
                                onClick={() => handleViewStudent(s)}
                                className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all group shadow-sm text-left"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center border border-indigo-100/50 group-hover:from-indigo-200 group-hover:to-purple-200 transition-colors">
                                        <User className="w-5 h-5 text-indigo-500" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-900 group-hover:text-indigo-700 transition-colors">
                                            {s.students?.first_name} {s.students?.last_name}
                                        </div>
                                        <div className="text-xs text-gray-400 flex items-center gap-2 mt-0.5">
                                            <span>Section {s.students?.section || 'A'}</span>
                                            <span>•</span>
                                            <span>{format(parseISO(s.created_at), 'MMM dd, yyyy')}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={clsx(
                                        'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ring-1',
                                        STATUS_STYLES[s.overall_status] || STATUS_STYLES.Normal
                                    )}>
                                        <span className={clsx('w-1.5 h-1.5 rounded-full', STATUS_DOTS[s.overall_status] || STATUS_DOTS.Normal)} />
                                        {s.overall_status}
                                    </span>
                                    <ArrowRight className="w-4 h-4 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-100 bg-gray-50/30 flex justify-end">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}
