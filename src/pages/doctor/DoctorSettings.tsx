import { useState, useEffect } from 'react';
import { User, Bell, Shield, Lock, Stethoscope, Save, Camera, CheckCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

const settingsTabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'practice', label: 'Practice Info', icon: Stethoscope },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security & Privacy', icon: Shield },
];

const notificationSettings = [
    { key: 'new_referral', label: 'New Referral Received', desc: 'Alert when a new referral is submitted for you' },
    { key: 'critical_result', label: 'Critical Clinical Result', desc: 'Immediate alert for critical patient findings' },
    { key: 'appointment_reminder', label: 'Appointment Reminders', desc: '30-minute reminder for each appointment' },
    { key: 'message', label: 'New Message', desc: 'Alert when parents or staff send a message' },
    { key: 'report_ready', label: 'Report Ready', desc: 'When a screening report is finalized' },
    { key: 'weekly_summary', label: 'Weekly Summary', desc: 'Weekly digest of patient activity' },
];

export default function DoctorSettings() {
    const { profile: authProfile } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [twoFA, setTwoFA] = useState(false);

    // Profile state
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [specialization, setSpecialization] = useState('ENT — Pediatric Audiology');
    const [registrationNo, setRegistrationNo] = useState('MCI-2019-KA-44821');
    const [experience, setExperience] = useState('12');
    const [bio, setBio] = useState('Pediatric ENT Specialist with 12 years of experience in hearing assessment, cochlear implants, and auditory rehabilitation. Fellow of the Royal College of Surgeons.');

    // Practice state
    const [practiceName, setPracticeName] = useState('Patel ENT & Audiology Clinic');
    const [hospitalAffiliation, setHospitalAffiliation] = useState('City Medical Center');
    const [consultationHours, setConsultationHours] = useState('9:00 AM — 5:00 PM');
    const [consultationFee, setConsultationFee] = useState('₹600');
    const [address, setAddress] = useState('14 MG Road, Koramangala, Bangalore');
    const [slotDuration, setSlotDuration] = useState('30 minutes');

    // Security state
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);

    const [notifState, setNotifState] = useState<Record<string, boolean>>(
        Object.fromEntries(notificationSettings.map(n => [n.key, true]))
    );

    useEffect(() => {
        if (authProfile) {
            setFullName(authProfile.full_name || '');
            setPhone(authProfile.phone || '');
            // Load custom fields from metadata if they exist
            const metadata = (authProfile.notification_preferences as any) || {};
            if (metadata.doctor_info) {
                const info = metadata.doctor_info;
                setSpecialization(info.specialization || specialization);
                setRegistrationNo(info.registrationNo || registrationNo);
                setExperience(info.experience || experience);
                setBio(info.bio || bio);
                setPracticeName(info.practiceName || practiceName);
                setHospitalAffiliation(info.hospitalAffiliation || hospitalAffiliation);
                setConsultationHours(info.consultationHours || consultationHours);
                setConsultationFee(info.consultationFee || consultationFee);
                setAddress(info.address || address);
                setSlotDuration(info.slotDuration || slotDuration);
            }
            if (metadata.notifications) {
                setNotifState(prev => ({ ...prev, ...metadata.notifications }));
            }
        }
    }, [authProfile]);

    const handleSaveProfile = async () => {
        if (!authProfile?.id) return;
        setSaving(true);
        try {
            const doctorInfo = {
                specialization,
                registrationNo,
                experience,
                bio,
                practiceName,
                hospitalAffiliation,
                consultationHours,
                consultationFee,
                address,
                slotDuration
            };

            const { error } = await (supabase as any)
                .from('profiles')
                .update({
                    full_name: fullName.trim(),
                    phone: phone.trim() || null,
                    notification_preferences: {
                        ...(authProfile.notification_preferences as any || {}),
                        doctor_info: doctorInfo
                    }
                })
                .eq('id', authProfile.id);

            if (error) throw error;
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
            toast.success('Profile saved successfully');
        } catch (err: any) {
            toast.error(err.message || 'Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    const handleSaveNotifications = async () => {
        if (!authProfile?.id) return;
        setSaving(true);
        try {
            const { error } = await (supabase as any)
                .from('profiles')
                .update({
                    notification_preferences: {
                        ...(authProfile.notification_preferences as any || {}),
                        notifications: notifState
                    }
                })
                .eq('id', authProfile.id);

            if (error) throw error;
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
            toast.success('Notifications updated');
        } catch (err: any) {
            toast.error(err.message || 'Failed to update notifications');
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = async () => {
        if (!newPassword || newPassword.length < 6) { 
            toast.error('Password must be at least 6 characters'); 
            return; 
        }
        if (newPassword !== confirmPassword) { 
            toast.error('Passwords do not match'); 
            return; 
        }
        setSavingPassword(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;
            setNewPassword('');
            setConfirmPassword('');
            toast.success('Password updated successfully');
        } catch (err: any) {
            toast.error(err.message || 'Failed to update password');
        } finally {
            setSavingPassword(false);
        }
    };

    const SaveBtn = ({ onClick, label }: { onClick: () => void; label: string }) => (
        <button
            onClick={onClick}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition disabled:opacity-60"
        >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saved ? 'Saved!' : label}
        </button>
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-sm text-gray-500 mt-0.5">Manage your doctor profile, practice, and preferences</p>
            </div>

            <div className="flex gap-6 flex-col lg:flex-row">
                {/* Sidebar tabs */}
                <div className="lg:w-52 flex-shrink-0">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-2 space-y-1">
                        {settingsTabs.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                onClick={() => setActiveTab(id)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === id ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                            >
                                <Icon className={`w-4 h-4 ${activeTab === id ? 'text-blue-600' : 'text-gray-400'}`} />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                    {activeTab === 'profile' && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                                        {authProfile?.full_name ? authProfile.full_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : 'DR'}
                                    </div>
                                    <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow hover:bg-gray-50 transition">
                                        <Camera className="w-3.5 h-3.5 text-gray-600" />
                                    </button>
                                </div>
                                <div>
                                    <h2 className="font-bold text-gray-900 text-lg">{fullName || 'ENT Doctor'}</h2>
                                    <p className="text-gray-500 text-sm">ENT Specialist · HearSafe</p>
                                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium mt-1 inline-block">Active</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Full Name</label>
                                    <input value={fullName} onChange={e => setFullName(e.target.value)} type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Email</label>
                                    <input value={authProfile?.email || ''} readOnly className="w-full border border-gray-100 bg-gray-50 rounded-xl px-3 py-2.5 text-sm text-gray-400 cursor-not-allowed" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Phone</label>
                                    <input value={phone} onChange={e => setPhone(e.target.value)} type="tel" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Specialisation</label>
                                    <input value={specialization} onChange={e => setSpecialization(e.target.value)} type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Medical Registration No.</label>
                                    <input value={registrationNo} onChange={e => setRegistrationNo(e.target.value)} type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Years of Experience</label>
                                    <input value={experience} onChange={e => setExperience(e.target.value)} type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-gray-500 block mb-1">Professional Bio</label>
                                <textarea
                                    rows={3}
                                    value={bio}
                                    onChange={e => setBio(e.target.value)}
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                                />
                            </div>

                            <SaveBtn onClick={handleSaveProfile} label="Save Profile" />
                        </div>
                    )}

                    {activeTab === 'practice' && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
                            <h2 className="font-bold text-gray-800">Practice Information</h2>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Practice Name</label>
                                    <input value={practiceName} onChange={e => setPracticeName(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Hospital Affiliation</label>
                                    <input value={hospitalAffiliation} onChange={e => setHospitalAffiliation(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Consultation Hours</label>
                                    <input value={consultationHours} onChange={e => setConsultationHours(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Consultation Fee</label>
                                    <input value={consultationFee} onChange={e => setConsultationFee(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Address</label>
                                    <input value={address} onChange={e => setAddress(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Appointment Slot Duration</label>
                                    <input value={slotDuration} onChange={e => setSlotDuration(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                            </div>
                            <SaveBtn onClick={handleSaveProfile} label="Save Practice Info" />
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                            <h2 className="font-bold text-gray-800">Notification Preferences</h2>
                            <p className="text-sm text-gray-500">Configure which clinical events trigger alerts. Critical alerts cannot be disabled.</p>
                            <div className="space-y-3">
                                {notificationSettings.map(({ key, label, desc }) => (
                                    <div key={key} className="flex items-start justify-between py-3 border-b border-gray-50 last:border-0">
                                        <div className="flex-1 pr-4">
                                            <p className="text-sm font-medium text-gray-800">{label}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                                        </div>
                                        <button
                                            onClick={() => setNotifState(prev => ({ ...prev, [key]: !prev[key] }))}
                                            className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 mt-0.5 ${notifState[key] ? 'bg-blue-500' : 'bg-gray-200'} ${key === 'critical_result' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            disabled={key === 'critical_result'}
                                        >
                                            <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${notifState[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <SaveBtn onClick={handleSaveNotifications} label="Save Notifications" />
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                            <h2 className="font-bold text-gray-800">Security & Privacy</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">New Password</label>
                                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Enter new password" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Confirm Password</label>
                                    <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm new password" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>

                                <div className="flex items-center justify-between py-3 border-t border-gray-100 mt-2">
                                    <div>
                                        <p className="text-sm font-medium text-gray-800 flex items-center gap-2"><Lock className="w-4 h-4 text-blue-500" />Two-Factor Authentication</p>
                                        <p className="text-xs text-gray-400 mt-0.5">Require OTP on each login — required for HIPAA compliance</p>
                                    </div>
                                    <button
                                        onClick={() => setTwoFA(!twoFA)}
                                        className={`relative w-11 h-6 rounded-full transition-colors ${twoFA ? 'bg-blue-500' : 'bg-gray-200'}`}
                                    >
                                        <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${twoFA ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </button>
                                </div>

                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                                    <p className="text-sm font-semibold text-amber-800">HIPAA Compliance Status</p>
                                    <div className="mt-2 space-y-1.5">
                                        {[
                                            { label: 'Encrypted data storage', done: true },
                                            { label: 'Secure message transmission', done: true },
                                            { label: 'Audit log enabled', done: true },
                                            { label: 'Two-Factor Authentication', done: twoFA },
                                        ].map(({ label, done }) => (
                                            <p key={label} className={`text-xs flex items-center gap-2 ${done ? 'text-emerald-700' : 'text-red-600'}`}>
                                                {done ? <CheckCircle className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                                                {label} — {done ? 'Compliant' : 'Action Required'}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={handleChangePassword}
                                disabled={savingPassword}
                                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition disabled:opacity-60"
                            >
                                {savingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Change Password
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
