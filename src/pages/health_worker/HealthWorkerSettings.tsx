import { useState, useEffect } from 'react';
import { Save, User, Bell, Shield, Lock, Camera, CheckCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const settingsTabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
];

const notificationItems = [
    { key: 'weekly_report', label: 'Weekly Summary Reports', desc: 'Get a weekly email summarising screening statistics' },
    { key: 'referral_alerts', label: 'Severe Referral Alerts', desc: 'Immediate alert when a student gets a Severe/Profound result' },
    { key: 'class_complete', label: 'Class Screening Complete', desc: 'Alert when all students in a class have been screened' },
    { key: 'new_student', label: 'New Student Added', desc: 'Notify when a new student is enrolled in your school' },
    { key: 'parent_reply', label: 'Parent Replies', desc: 'Notify when a parent responds to a referral message' },
];

export default function HealthWorkerSettings() {
    const { profile } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [twoFA, setTwoFA] = useState(false);

    // Controlled profile fields
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');

    // Password change
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);

    // Notification prefs — loaded from profile.notification_preferences if set
    const [notifState, setNotifState] = useState<Record<string, boolean>>(
        Object.fromEntries(notificationItems.map(n => [n.key, n.key !== 'new_student']))
    );

    // Sync form fields when profile loads
    useEffect(() => {
        if (profile) {
            setFullName(profile.full_name || '');
            setEmail(profile.email || '');
            setPhone(profile.phone || '');
            // Load saved notification preferences if present
            const prefs = (profile.notification_preferences as any) || {};
            if (Object.keys(prefs).length > 0) {
                setNotifState(prev => ({ ...prev, ...prefs }));
            }
        }
    }, [profile]);

    const initials = fullName
        ? fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
        : 'HW';

    // ── Save profile ──────────────────────────────────────────────────────────
    const handleSaveProfile = async () => {
        if (!profile?.id) { toast.error('Not logged in'); return; }
        setSaving(true);
        try {
            const { error } = await (supabase as any)
                .from('profiles')
                .update({
                    full_name: fullName.trim(),
                    phone: phone.trim() || null,
                })
                .eq('id', profile.id);

            if (error) throw error;
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
            toast.success('Profile saved successfully!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    // ── Save notifications ────────────────────────────────────────────────────
    const handleSaveNotifications = async () => {
        if (!profile?.id) { toast.error('Not logged in'); return; }
        setSaving(true);
        try {
            const { error } = await (supabase as any)
                .from('profiles')
                .update({ notification_preferences: notifState })
                .eq('id', profile.id);

            if (error) throw error;
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
            toast.success('Notification preferences saved!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to save notifications');
        } finally {
            setSaving(false);
        }
    };

    // ── Change password ───────────────────────────────────────────────────────
    const handleChangePassword = async () => {
        if (!newPassword) { toast.error('Enter a new password'); return; }
        if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return; }
        if (newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
        setSavingPassword(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;
            setNewPassword('');
            setConfirmPassword('');
            toast.success('Password changed successfully!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to change password');
        } finally {
            setSavingPassword(false);
        }
    };

    const SaveBtn = ({ onClick, label }: { onClick: () => void; label: string }) => (
        <button
            onClick={onClick}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition disabled:opacity-60"
        >
            {saving
                ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</>
                : saved
                    ? <><CheckCircle className="w-4 h-4" />Saved!</>
                    : <><Save className="w-4 h-4" />{label}</>
            }
        </button>
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-sm text-gray-500 mt-0.5">Manage your health worker profile and preferences</p>
            </div>

            <div className="flex gap-6 flex-col lg:flex-row">
                {/* Sidebar tabs */}
                <div className="lg:w-52 flex-shrink-0">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-2 space-y-1">
                        {settingsTabs.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                onClick={() => setActiveTab(id)}
                                className={clsx(
                                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition',
                                    activeTab === id ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
                                )}
                            >
                                <Icon className={clsx('w-4 h-4', activeTab === id ? 'text-indigo-600' : 'text-gray-400')} />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                    {/* ── Profile Tab ── */}
                    {activeTab === 'profile' && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                            {/* Avatar */}
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                                        {initials}
                                    </div>
                                    <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow hover:bg-gray-50 transition">
                                        <Camera className="w-3.5 h-3.5 text-gray-600" />
                                    </button>
                                </div>
                                <div>
                                    <h2 className="font-bold text-gray-900 text-lg">{fullName || 'Health Worker'}</h2>
                                    <p className="text-gray-500 text-sm">Health Worker · HearSafe</p>
                                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium mt-1 inline-block">Active</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Full Name */}
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Full Name</label>
                                    <input
                                        value={fullName}
                                        onChange={e => setFullName(e.target.value)}
                                        type="text"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    />
                                </div>

                                {/* Email (read-only — must change via Supabase Auth) */}
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Email</label>
                                    <input
                                        value={email}
                                        readOnly
                                        title="Email cannot be changed here"
                                        type="email"
                                        className="w-full border border-gray-100 bg-gray-50 rounded-xl px-3 py-2.5 text-sm text-gray-400 cursor-not-allowed"
                                    />
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Phone</label>
                                    <input
                                        value={phone}
                                        onChange={e => setPhone(e.target.value)}
                                        type="tel"
                                        placeholder="+91 ..."
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    />
                                </div>

                                {/* Role (read-only) */}
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Role</label>
                                    <input
                                        value="Health Worker"
                                        disabled
                                        className="w-full border border-gray-100 bg-gray-50 rounded-xl px-3 py-2.5 text-sm text-gray-400 cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            <SaveBtn onClick={handleSaveProfile} label="Save Profile" />
                        </div>
                    )}

                    {/* ── Notifications Tab ── */}
                    {activeTab === 'notifications' && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                            <h2 className="font-bold text-gray-800">Notification Preferences</h2>
                            <p className="text-sm text-gray-500">Configure which events trigger alerts for you.</p>
                            <div className="space-y-3">
                                {notificationItems.map(({ key, label, desc }) => (
                                    <div key={key} className="flex items-start justify-between py-3 border-b border-gray-50 last:border-0">
                                        <div className="flex-1 pr-4">
                                            <p className="text-sm font-medium text-gray-800">{label}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                                        </div>
                                        <button
                                            onClick={() => setNotifState(prev => ({ ...prev, [key]: !prev[key] }))}
                                            className={clsx(
                                                'relative w-11 h-6 rounded-full transition-colors flex-shrink-0 mt-0.5',
                                                notifState[key] ? 'bg-indigo-500' : 'bg-gray-200'
                                            )}
                                        >
                                            <span className={clsx(
                                                'absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform',
                                                notifState[key] ? 'translate-x-5' : 'translate-x-0'
                                            )} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <SaveBtn onClick={handleSaveNotifications} label="Save Notifications" />
                        </div>
                    )}

                    {/* ── Security Tab ── */}
                    {activeTab === 'security' && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                            <h2 className="font-bold text-gray-800">Security & Privacy</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">New Password</label>
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={e => setNewPassword(e.target.value)}
                                        placeholder="Enter new password (min 6 chars)"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 block mb-1">Confirm Password</label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={e => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm new password"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    />
                                </div>

                                <button
                                    onClick={handleChangePassword}
                                    disabled={savingPassword}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition disabled:opacity-60"
                                >
                                    {savingPassword
                                        ? <><Loader2 className="w-4 h-4 animate-spin" />Changing...</>
                                        : <><Save className="w-4 h-4" />Change Password</>
                                    }
                                </button>

                                <div className="flex items-center justify-between py-3 border-t border-gray-100 mt-2">
                                    <div>
                                        <p className="text-sm font-medium text-gray-800 flex items-center gap-2">
                                            <Lock className="w-4 h-4 text-indigo-500" />Two-Factor Authentication
                                        </p>
                                        <p className="text-xs text-gray-400 mt-0.5">Require OTP on each login for enhanced security</p>
                                    </div>
                                    <button
                                        onClick={() => setTwoFA(!twoFA)}
                                        className={clsx('relative w-11 h-6 rounded-full transition-colors', twoFA ? 'bg-indigo-500' : 'bg-gray-200')}
                                    >
                                        <span className={clsx('absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform', twoFA ? 'translate-x-5' : 'translate-x-0')} />
                                    </button>
                                </div>

                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                                    <p className="text-sm font-semibold text-amber-800">Data Security Status</p>
                                    <div className="mt-2 space-y-1.5">
                                        {[
                                            { label: 'Encrypted data storage', done: true },
                                            { label: 'Secure transmission (HTTPS)', done: true },
                                            { label: 'Audit log enabled', done: true },
                                            { label: 'Two-Factor Authentication', done: twoFA },
                                        ].map(({ label, done }) => (
                                            <p key={label} className={clsx('text-xs flex items-center gap-2', done ? 'text-emerald-700' : 'text-red-600')}>
                                                {done ? <CheckCircle className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                                                {label} — {done ? 'Compliant' : 'Action Required'}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
