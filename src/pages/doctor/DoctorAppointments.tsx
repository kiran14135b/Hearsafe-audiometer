import { useState, useMemo } from 'react';
import {
    Calendar,
    Clock,
    User,
    ChevronLeft,
    ChevronRight,
    Plus,
    CheckCircle,
    AlertCircle,
    XCircle,
    Edit,
    Trash2,
    Video,
    MapPin,
    Phone,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorProfile } from '../../hooks/doctor/useDoctorProfile';
import { useDoctorAppointments, useUpdateAppointment, useAddAppointment } from '../../hooks/doctor/useDoctorAppointments';
import { useDoctorReferrals } from '../../hooks/doctor/useDoctorReferrals';
import { format } from 'date-fns';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const today = new Date(); // Use actual today
today.setHours(0, 0, 0, 0);

// appointments array is now fetched dynamically

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function getDaysInMonth(year: number, month: number) {
    return new Date(year, month + 1, 0).getDate();
}

const statusCfg = {
    scheduled: { icon: Clock, label: 'Scheduled', color: 'text-blue-600 bg-blue-50', dot: 'bg-blue-500' },
    pending: { icon: AlertCircle, label: 'Pending', color: 'text-amber-600 bg-amber-50', dot: 'bg-amber-500' },
    upcoming: { icon: Clock, label: 'Upcoming', color: 'text-gray-500 bg-gray-50', dot: 'bg-gray-300' },
    completed: { icon: CheckCircle, label: 'Completed', color: 'text-emerald-600 bg-emerald-50', dot: 'bg-emerald-500' },
    cancelled: { icon: XCircle, label: 'Cancelled', color: 'text-red-600 bg-red-50', dot: 'bg-red-400' },
    no_show: { icon: XCircle, label: 'No Show', color: 'text-amber-600 bg-amber-50', dot: 'bg-amber-400' },
};

export default function DoctorAppointments() {
    const { data: doctor } = useDoctorProfile();
    const { data: dbAppointments } = useDoctorAppointments((doctor as any)?.id);
    const { data: referrals } = useDoctorReferrals((doctor as any)?.id);
    const updateAppointment = useUpdateAppointment();
    const addAppointment = useAddAppointment();

    const appointments = useMemo(() => {
        if (!dbAppointments) return [];
        return (dbAppointments as any[]).map(appt => ({
            id: appt.id,
            patient: (appt.profiles as any)?.full_name || 'Unknown Patient',
            age: 0,
            time: new Date(appt.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            date: appt.appointment_date,
            duration: 30, // Default duration
            type: appt.reason || 'Consultation',
            status: appt.status === 'scheduled' ? 'upcoming' : appt.status,
            room: 'Clinic',
            mode: 'in-person',
            avatar: (appt.profiles as any)?.full_name?.[0] || '?',
            color: 'from-blue-400 to-indigo-500',
            school: (appt.profiles as any)?.students?.[0]?.schools?.name || 'Unknown School',
            checklist: appt.notes ? [appt.notes] : []
        }));
    }, [dbAppointments]);

    const [view, setView] = useState<'day' | 'week' | 'month'>('day');
    const [currentDate, setCurrentDate] = useState(today);
    const [selectedDate, setSelectedDate] = useState(today);
    const [selectedAppt, setSelectedAppt] = useState<any>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Form state for new appointment
    const [newApptForm, setNewApptForm] = useState({
        patient_id: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        time: '10:00',
        reason: 'Consultation',
        notes: ''
    });

    const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const handleUpdateStatus = async (id: string, status: 'scheduled' | 'completed' | 'cancelled' | 'no_show') => {
        try {
            await updateAppointment.mutateAsync({ id, status });
            toast.success(`Appointment marked as ${status}`);
            setSelectedAppt(null);
        } catch (err) {
            toast.error('Failed to update appointment status');
        }
    };

    const handleReschedule = (appt: any) => {
        // For baseline, we just mark it as upcoming again if it was cancelled
        handleUpdateStatus(appt.id, 'scheduled');
    };

    const handleCancel = (id: string) => {
        handleUpdateStatus(id, 'cancelled');
    };

    const handleAddAppointment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!doctor?.id || !newApptForm.patient_id) {
            toast.error('Please select a patient');
            return;
        }

        try {
            const dateObj = new Date(`${newApptForm.date}T${newApptForm.time}:00`);
            const appointment_date = dateObj.toISOString();
            
            await addAppointment.mutateAsync({
                doctor_id: (doctor as any).id,
                patient_id: newApptForm.patient_id,
                appointment_date,
                reason: newApptForm.reason,
                notes: newApptForm.notes,
                status: 'scheduled'
            });
            toast.success('Appointment scheduled successfully');
            setIsAddModalOpen(false);
            setNewApptForm({
                patient_id: '',
                date: format(new Date(), 'yyyy-MM-dd'),
                time: '10:00',
                reason: 'Consultation',
                notes: ''
            });
        } catch (err: any) {
            console.error('Appointment error:', err);
            toast.error(err.message || 'Failed to schedule appointment');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Appointment Scheduling</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {appointments.filter(a => a.status !== 'cancelled').length} total · {appointments.filter(a => new Date(a.date) >= today && a.status === 'upcoming').length} upcoming
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {/* View switcher */}
                    <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
                        {(['day', 'week', 'month'] as const).map(v => (
                            <button
                                key={v}
                                onClick={() => setView(v)}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition ${view === v ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                {v}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition"
                    >
                        <Plus className="w-4 h-4" />New Appointment
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-5 gap-4">
                {[
                    { label: 'Selected Day', value: appointments.filter(a => format(new Date(a.date), 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')).length, color: 'text-blue-700 bg-blue-50 border-blue-200' },
                    { label: 'Pending', value: appointments.filter(a => a.status === 'pending').length, color: 'text-amber-700 bg-amber-50 border-amber-200' },
                    { label: 'Completed', value: appointments.filter(a => a.status === 'completed').length, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
                    { label: 'Cancelled', value: appointments.filter(a => a.status === 'cancelled').length, color: 'text-red-700 bg-red-50 border-red-200' },
                    { label: 'Total Active', value: appointments.filter(a => a.status !== 'cancelled').length, color: 'text-gray-700 bg-gray-50 border-gray-200' },
                ].map(({ label, value, color }) => (
                    <div key={label} className={`${color} border rounded-xl p-3 text-center`}>
                        <p className="text-2xl font-bold">{value}</p>
                        <p className="text-xs font-medium mt-0.5">{label}</p>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Calendar */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-gray-800">{months[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
                        <div className="flex gap-1">
                            <button
                                onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
                                className="p-1.5 hover:bg-gray-100 rounded-lg transition"
                            >
                                <ChevronLeft className="w-4 h-4 text-gray-500" />
                            </button>
                            <button
                                onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
                                className="p-1.5 hover:bg-gray-100 rounded-lg transition"
                            >
                                <ChevronRight className="w-4 h-4 text-gray-500" />
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {weekDays.map(d => <p key={d} className="text-center text-xs font-semibold text-gray-400">{d}</p>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`} />)}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;
                            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                            const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                            const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                            const hasAppt = appointments.some(a => format(new Date(a.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'));
                            
                            return (
                                <button
                                    key={day}
                                    onClick={() => setSelectedDate(date)}
                                    className={clsx(
                                        "aspect-square flex flex-col items-center justify-center rounded-lg text-sm font-medium transition relative",
                                        isSelected ? "bg-blue-600 text-white hover:bg-blue-700" : 
                                        isToday ? "bg-blue-50 text-blue-600 hover:bg-blue-100" : "text-gray-700 hover:bg-gray-100"
                                    )}
                                >
                                    {day}
                                    {hasAppt && <span className={clsx("w-1 h-1 rounded-full mt-0.5", isSelected ? "bg-white" : "bg-blue-500")} />}
                                </button>
                            );
                        })}
                    </div>

                    {/* Upcoming */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                        <p className="text-xs font-semibold text-gray-500 mb-2">UPCOMING THIS WEEK</p>
                        {Array.from({ length: 7 }).map((_, i) => {
                            const date = new Date();
                            date.setDate(date.getDate() + i + 1);
                            const count = appointments.filter(a => format(new Date(a.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')).length;
                            if (count === 0) return null;
                            return (
                                <div key={i} className="flex items-center justify-between py-1.5 text-xs">
                                    <span className="text-gray-600">{format(date, 'EEE MMM d')}</span>
                                    <span className="bg-blue-50 text-blue-600 font-semibold px-2 py-0.5 rounded-full">{count} appts</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Day Timeline */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-500" />
                            {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                        </h2>
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" />Scheduled</div>
                            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" />Completed</div>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-50 min-h-[400px]">
                        {appointments.filter(a => format(new Date(a.date), 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')).length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                                <Calendar className="w-12 h-12 mb-3 opacity-20" />
                                <p className="text-sm">No appointments for this day</p>
                            </div>
                        ) : appointments
                            .filter(a => format(new Date(a.date), 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd'))
                            .sort((a, b) => a.time.localeCompare(b.time))
                            .map((appt, idx, arr) => {
                                const cfg = statusCfg[appt.status as keyof typeof statusCfg] || statusCfg.upcoming;
                                const StatusIcon = cfg.icon;
                                return (
                                    <motion.div
                                        key={appt.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: idx * 0.04 }}
                                        className="flex items-start gap-4 px-6 py-4 hover:bg-gray-50 cursor-pointer transition text-left"
                                        onClick={() => setSelectedAppt(appt)}
                                    >
                                        <div className="w-20 flex-shrink-0 text-right">
                                            <p className="text-xs font-bold text-gray-700">{appt.time}</p>
                                            <p className="text-xs text-gray-400">{appt.duration}min</p>
                                        </div>
                                        <div className="flex flex-col items-center flex-shrink-0">
                                            <div className={`w-3 h-3 rounded-full ${cfg.dot} ring-4 ring-white`} />
                                            {idx < arr.length - 1 && <div className="w-0.5 flex-1 bg-gray-100 mt-1" style={{ minHeight: 20 }} />}
                                        </div>
                                        <div className="flex-1 min-w-0 pb-2">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${appt.color} text-white font-bold text-xs flex items-center justify-center flex-shrink-0`}>
                                                    {appt.avatar}
                                                </div>
                                                <p className="font-semibold text-gray-800 text-sm">{appt.patient}</p>
                                                <span className="text-xs text-gray-400">{appt.school}</span>
                                                <span className={`ml-auto flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.color}`}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {appt.status === 'in-progress' ? 'In Progress' : appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-1">{appt.type}</p>
                                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                                                <span className="flex items-center gap-1">
                                                    {appt.mode === 'video' ? <Video className="w-3 h-3 text-purple-500" /> : <MapPin className="w-3 h-3" />}
                                                    {appt.mode === 'video' ? 'Video Call' : appt.room}
                                                </span>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                    </div>
                </div>
            </div>

            {/* Appointment Detail Modal */}
            <AnimatePresence>
                {selectedAppt && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                        onClick={() => setSelectedAppt(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-5 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${selectedAppt.color} text-white font-bold text-xl flex items-center justify-center shadow`}>
                                        {selectedAppt.avatar}
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-gray-900">{selectedAppt.patient}</h2>
                                        <p className="text-sm text-gray-500">Age {selectedAppt.age} · {selectedAppt.school} · {selectedAppt.type}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-5 space-y-4">
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="flex items-center gap-2 text-gray-600"><Clock className="w-4 h-4 text-blue-500" />{selectedAppt.time} ({selectedAppt.duration} min)</div>
                                    <div className="flex items-center gap-2 text-gray-600"><User className="w-4 h-4 text-purple-500" />{selectedAppt.room}</div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        {selectedAppt.mode === 'video' ? <Video className="w-4 h-4 text-purple-500" /> : <MapPin className="w-4 h-4 text-gray-400" />}
                                        {selectedAppt.mode === 'video' ? 'Video Consultation' : 'In-person'}
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600"><Phone className="w-4 h-4 text-green-500" />+91 98765 00001</div>
                                </div>

                                {/* Pre-visit checklist */}
                                <div>
                                    <p className="text-sm font-semibold text-gray-700 mb-2">Pre-visit Checklist</p>
                                    <div className="space-y-2">
                                        {selectedAppt.checklist.map((item: string, i: number) => (
                                            <label key={i} className="flex items-center gap-2 cursor-pointer">
                                                <input type="checkbox" defaultChecked={i < 2} className="rounded text-blue-600" />
                                                <span className="text-sm text-gray-700">{item}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="px-5 py-4 border-t border-gray-100 flex gap-2 flex-wrap">
                                {selectedAppt.status === 'pending' && (
                                    <button
                                        onClick={() => handleUpdateStatus(selectedAppt.id, 'scheduled')}
                                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition"
                                    >
                                        <CheckCircle className="w-3.5 h-3.5" />Accept Appointment
                                    </button>
                                )}
                                {selectedAppt.status !== 'completed' && selectedAppt.status !== 'pending' && (
                                    <button
                                        onClick={() => handleUpdateStatus(selectedAppt.id, 'completed')}
                                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition"
                                    >
                                        <CheckCircle className="w-3.5 h-3.5" />Mark Complete
                                    </button>
                                )}
                                <button
                                    onClick={() => handleReschedule(selectedAppt)}
                                    className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition"
                                >
                                    <Edit className="w-3.5 h-3.5" />Reschedule
                                </button>
                                <button onClick={() => handleCancel(selectedAppt.id)} className="flex items-center gap-1.5 px-3 py-2 bg-red-100 text-red-700 text-sm font-semibold rounded-xl hover:bg-red-200 transition">
                                    <Trash2 className="w-3.5 h-3.5" />Cancel
                                </button>
                                <button
                                    onClick={() => handleUpdateStatus(selectedAppt.id, 'no_show')}
                                    className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition"
                                >
                                    <XCircle className="w-3.5 h-3.5" />No Show
                                </button>
                                {selectedAppt.mode === 'video' && (
                                    <button className="flex items-center gap-1.5 px-3 py-2 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 transition">
                                        <Video className="w-3.5 h-3.5" />Join Call
                                    </button>
                                )}
                                <button onClick={() => setSelectedAppt(null)} className="ml-auto px-3 py-2 text-gray-500 text-sm hover:bg-gray-100 rounded-xl transition">Close</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Add Appointment Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
                        >
                            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-gray-900">New Appointment</h3>
                                <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">×</button>
                            </div>
                            <form onSubmit={handleAddAppointment} className="p-6 space-y-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Select Patient</label>
                                    <select
                                        required
                                        value={newApptForm.patient_id}
                                        onChange={(e) => setNewApptForm(p => ({ ...p, patient_id: e.target.value }))}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    >
                                        <option value="">Choose a patient...</option>
                                        {referrals?.map((ref: any) => {
                                            const patientId = ref.students?.profile_id || ref.students?.parent_id;
                                            const isLinked = !!ref.students?.profile_id;
                                            return (
                                                <option key={ref.id} value={patientId || ''} disabled={!patientId}>
                                                    {ref.students?.first_name} {ref.students?.last_name}
                                                    {!patientId ? ' (No account found)' : (!isLinked ? ' (Parent Account)' : '')}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                                        <input
                                            type="date"
                                            required
                                            value={newApptForm.date}
                                            onChange={(e) => setNewApptForm(p => ({ ...p, date: e.target.value }))}
                                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-500 uppercase">Time</label>
                                        <input
                                            type="time"
                                            required
                                            value={newApptForm.time}
                                            onChange={(e) => setNewApptForm(p => ({ ...p, time: e.target.value }))}
                                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Reason</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g., Hearing Checkup"
                                        value={newApptForm.reason}
                                        onChange={(e) => setNewApptForm(p => ({ ...p, reason: e.target.value }))}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Internal Notes</label>
                                    <textarea
                                        rows={3}
                                        placeholder="Any clinical notes..."
                                        value={newApptForm.notes}
                                        onChange={(e) => setNewApptForm(p => ({ ...p, notes: e.target.value }))}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                                    />
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsAddModalOpen(false)}
                                        className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={addAppointment.isPending}
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition shadow-md shadow-blue-100"
                                    >
                                        {addAppointment.isPending ? 'Scheduling...' : 'Schedule'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
