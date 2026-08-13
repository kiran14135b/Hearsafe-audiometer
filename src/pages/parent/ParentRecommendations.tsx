import { useState } from 'react';
import {
    AlertTriangle,
    Clock,
    ChevronDown,
    ChevronUp,
    Download,
    Phone,
    Calendar,
    CheckCircle,
    FileText,
    Star,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useReferrals } from '../../hooks/useReferrals';
import { useCreateAppointment } from '../../hooks/useParentAppointments';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const priorityConfig = {
    urgent: {
        bg: 'bg-red-50',
        border: 'border-red-300',
        badge: 'bg-red-100 text-red-700',
        icon: AlertTriangle,
        iconColor: 'text-red-500',
        label: 'Urgent',
    },
    followup: {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        badge: 'bg-amber-100 text-amber-700',
        icon: Clock,
        iconColor: 'text-amber-500',
        label: 'Follow-up',
    },
    routine: {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        badge: 'bg-blue-100 text-blue-700',
        icon: CheckCircle,
        iconColor: 'text-blue-500',
        label: 'Routine',
    },
};

const statusBadge = {
    pending: 'bg-amber-100 text-amber-700',
    completed: 'bg-emerald-100 text-emerald-700',
    booked: 'bg-teal-100 text-teal-700',
};

// Use `referral` as prop name — `ref` is reserved by React and cannot be used
function ReferralCard({ referral }: { referral: any }) {
    const { profile } = useAuth();
    const parentId = profile?.id;

    const [expanded, setExpanded] = useState(false);
    const [booked, setBooked] = useState(false);

    // Map database status/priority if needed, for now assume compatible or default to routine
    const priority = referral.screenings?.overall_status === 'Severe' ? 'urgent' :
        referral.screenings?.overall_status === 'Moderate' ? 'followup' : 'routine';
    const pcfg = (priorityConfig as any)[priority] || priorityConfig.routine;
    const PIcon = pcfg.icon;

    const childName = referral.students ? `${referral.students.first_name} ${referral.students.last_name}` : 'Unknown Student';
    const initials = referral.students?.first_name?.[0] || '?';

    const createAppointment = useCreateAppointment();

    const handleBook = async () => {
        try {
            if (!parentId) throw new Error('You must be logged in to book an appointment.');

            await createAppointment.mutateAsync({
                patient_id: parentId,
                doctor_id: referral.receiving_doctor_id,
                clinic_id: referral.ent_doctors?.clinic_id,
                appointment_date: new Date(Date.now() + 86400000 * 2), // Mock 2 days from now
                reason: `Follow-up for ${referral.screenings?.overall_status || 'screening'} result`,
                status: 'pending'
            });
            setBooked(true);
            toast.success('Appointment request sent!');
        } catch (err: any) {
            toast.error('Failed to book: ' + err.message);
        }
    };

    return (
        <motion.div
            layout
            className={`${pcfg.bg} border ${pcfg.border} rounded-2xl overflow-hidden shadow-sm`}
        >
            <div className="p-5">
                {/* Header */}
                <div className="flex items-start gap-3">
                    <div className={`w-11 h-11 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 text-white font-bold flex items-center justify-center text-lg flex-shrink-0 shadow`}>
                        {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-gray-900">{childName}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${pcfg.badge} flex items-center gap-1`}>
                                <PIcon className={`w-3 h-3 ${pcfg.iconColor}`} />
                                {pcfg.label}
                            </span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-auto ${statusBadge[referral.status as keyof typeof statusBadge] || 'bg-gray-100 text-gray-700'}`}>
                                {referral.status.charAt(0).toUpperCase() + referral.status.slice(1)}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-0.5">
                            <span className="font-medium">ENT Specialist</span> · {referral.ent_doctors?.name || 'Dr. Assigned'}
                        </p>
                        <p className="text-xs text-gray-400">Clinic: {referral.ent_doctors?.clinic_name || 'Clinic Information Unavailable'}</p>

                        <div className="flex items-center gap-1 mt-1">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={`w-3 h-3 ${i < 4 ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
                                />
                            ))}
                            <span className="text-xs text-gray-500 ml-0.5">4.5</span>
                        </div>
                    </div>
                </div>

                {/* Reason summary */}
                <p className="text-sm text-gray-600 mt-3 pl-14">
                    Recommendation based on screening result: <span className="font-semibold text-teal-700">{referral.screenings?.overall_status || 'Referral Issued'}</span>.
                </p>

                {/* Actions */}
                <div className="flex flex-wrap gap-2 mt-4 pl-14">
                    {referral.status !== 'completed' && (
                        <button
                            onClick={handleBook}
                            disabled={booked || createAppointment.isPending}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${booked
                                ? 'bg-emerald-100 text-emerald-700 cursor-default'
                                : 'bg-teal-600 text-white hover:bg-teal-700'
                                }`}
                        >
                            <Calendar className="w-4 h-4" />
                            {booked ? 'Appointment Booked!' : 'Book Appointment'}
                        </button>
                    )}
                    <a
                        href={`tel:${referral.ent_doctors?.practice_phone || '# '}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
                    >
                        <Phone className="w-4 h-4 text-teal-500" />
                        Call Doctor
                    </a>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition">
                        <Download className="w-4 h-4 text-blue-500" />
                        Download Letter
                    </button>
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-teal-600 hover:bg-teal-50 transition"
                    >
                        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        {expanded ? 'Less' : 'Clinical details'}
                    </button>
                </div>

                {/* Expanded clinical notes */}
                <AnimatePresence>
                    {expanded && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="mt-4 ml-14 p-4 bg-white/70 rounded-xl border border-gray-100 text-sm text-gray-700 space-y-2">
                                <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                                    <FileText className="w-4 h-4 text-blue-500" />
                                    Clinical Notes
                                </p>
                                <p>{referral.screenings?.notes || 'No additional notes provided.'}</p>
                                <p className="text-xs text-gray-400">
                                    Issued: {format(new Date(referral.created_at), 'PPP')} · Ref ID: {referral.id.slice(0, 8).toUpperCase()}
                                </p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}

export default function ParentRecommendations() {
    const { profile } = useAuth();
    const parentId = profile?.id;
    const { data: referrals, isLoading } = useReferrals({ parentId });

    const urgentCount = referrals?.filter((r: any) => r.screenings?.overall_status === 'Severe').length || 0;
    const pendingCount = referrals?.filter((r: any) => r.status === 'pending').length || 0;
    const completedCount = referrals?.filter((r: any) => r.status === 'completed').length || 0;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Doctor Recommendations</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Active referrals and clinical recommendations</p>
                </div>
                {urgentCount > 0 && (
                    <div className="flex gap-2">
                        <span className="text-xs bg-red-100 text-red-700 font-semibold px-3 py-1.5 rounded-full flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {urgentCount} Urgent
                        </span>
                    </div>
                )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Total Referrals', value: referrals?.length || 0, color: 'text-blue-600 bg-blue-50' },
                    { label: 'Pending Action', value: pendingCount, color: 'text-amber-600 bg-amber-50' },
                    { label: 'Completed', value: completedCount, color: 'text-emerald-600 bg-emerald-50' },
                ].map(({ label, value, color }) => (
                    <div key={label} className={`${color} rounded-xl p-4 text-center border border-white`}>
                        <p className="text-2xl font-bold">{value}</p>
                        <p className="text-xs font-medium mt-0.5">{label}</p>
                    </div>
                ))}
            </div>

            {/* Referral cards */}
            <div className="space-y-4">
                {isLoading ? (
                    <div className="text-center py-10 text-gray-400">
                        <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                        Loading recommendations...
                    </div>
                ) : !referrals || referrals.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">All Clear!</h3>
                        <p className="text-gray-500 max-w-xs mx-auto mt-1">No doctor referrals or recommendations found for your children at this time.</p>
                    </div>
                ) : (
                    referrals.map((r) => (
                        <ReferralCard key={r.id} referral={r} />
                    ))
                )}
            </div>
        </div>
    );
}
