import { useState, useEffect } from 'react';
import {
    User,
    Bell,
    Shield,
    CreditCard,
    Users,
    Save,
    Eye,
    EyeOff,
    ChevronRight,
    CheckCircle,
    Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

type Section = 'profile' | 'notifications' | 'children' | 'insurance' | 'privacy';

const sections: { id: Section; icon: typeof User; label: string; description: string }[] = [
    { id: 'profile', icon: User, label: 'Profile', description: 'Manage your personal information' },
    { id: 'notifications', icon: Bell, label: 'Notifications', description: 'Control how you receive updates' },
    { id: 'children', icon: Users, label: 'Children', description: 'Manage enrolled children' },
    { id: 'insurance', icon: CreditCard, label: 'Insurance & Payment', description: 'Insurance and billing info' },
    { id: 'privacy', icon: Shield, label: 'Privacy & Data', description: 'Control your data and consent' },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
    return (
        <button
            onClick={onChange}
            className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${checked ? 'bg-teal-500' : 'bg-gray-200'}`}
        >
            <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`}
            />
        </button>
    );
}

export default function ParentSettings() {
    const { profile: authProfile } = useAuth();
    const [active, setActive] = useState<Section>('profile');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Profile state
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    
    // Security state
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);

    const [notifs, setNotifs] = useState({
        screeningResults: true,
        referrals: true,
        messages: true,
        appointments: true,
        newsletters: false,
        pushNotifications: true,
        smsAlerts: true,
        emailDigest: false,
    });

    const [privacy, setPrivacy] = useState({
        shareAnonymousData: true,
        allowResearch: false,
        marketingEmails: false,
        dataRetention: true,
    });

    useEffect(() => {
        if (authProfile) {
            setFullName(authProfile.full_name || '');
            setPhone(authProfile.phone || '');
            const metadata = (authProfile.notification_preferences as any) || {};
            if (metadata.notifications) {
                setNotifs(prev => ({ ...prev, ...metadata.notifications }));
            }
            if (metadata.privacy) {
                setPrivacy(prev => ({ ...prev, ...metadata.privacy }));
            }
        }
    }, [authProfile]);

    const handleSave = async () => {
        if (!authProfile?.id) return;
        setSaving(true);
        try {
            const { error } = await (supabase as any)
                .from('profiles')
                .update({
                    full_name: fullName.trim(),
                    phone: phone.trim() || null,
                    notification_preferences: {
                        ...(authProfile.notification_preferences as any || {}),
                        notifications: notifs,
                        privacy: privacy
                    }
                })
                .eq('id', authProfile.id);

            if (error) throw error;
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
            toast.success('Settings saved successfully');
        } catch (err: any) {
            toast.error(err.message || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = async () => {
        if (!password || password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }
        setSavingPassword(true);
        try {
            const { error } = await supabase.auth.updateUser({ password });
            if (error) throw error;
            setPassword('');
            setConfirmPassword('');
            toast.success('Password updated successfully');
        } catch (err: any) {
            toast.error(err.message || 'Failed to update password');
        } finally {
            setSavingPassword(false);
        }
    };

    const children = [
        { name: 'Emma Johnson', age: 9, class: 'Class 4', school: 'Sunridge Primary', color: 'from-emerald-400 to-teal-500' },
        { name: 'Liam Johnson', age: 12, class: 'Class 7', school: 'Sunridge Middle', color: 'from-amber-400 to-orange-400' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-sm text-gray-500 mt-0.5">Manage your account and preferences</p>
            </div>

            <div className="flex gap-6">
                {/* Sidebar */}
                <div className="w-56 flex-shrink-0 space-y-1">
                    {sections.map(({ id, icon: Icon, label }) => (
                        <button
                            key={id}
                            onClick={() => setActive(id)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${active === id
                                ? 'bg-teal-50 text-teal-700 border border-teal-200'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            <Icon className={`w-4 h-4 ${active === id ? 'text-teal-600' : 'text-gray-400'}`} />
                            {label}
                            {active === id && <ChevronRight className="w-4 h-4 ml-auto text-teal-400" />}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <motion.div
                        key={active}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
                    >
                        {/* Profile */}
                        {active === 'profile' && (
                            <div className="space-y-5">
                                <h2 className="font-semibold text-gray-900 text-lg">Profile Information</h2>

                                {/* Avatar */}
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 text-white text-2xl font-bold flex items-center justify-center shadow">
                                        {fullName.charAt(0).toUpperCase() || 'P'}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-800">{fullName || 'Parent'}</p>
                                        <p className="text-sm text-gray-400">Guardian Account</p>
                                        <button className="text-xs text-teal-600 hover:underline mt-1 font-medium">Change photo</button>
                                    </div>
                                </div>

                                <div className="grid gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                        <input
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 bg-gray-50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                        <input
                                            type="email"
                                            value={authProfile?.email || ''}
                                            readOnly
                                            className="w-full px-4 py-2.5 text-sm border border-gray-100 rounded-xl bg-gray-100 text-gray-400 cursor-not-allowed"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 bg-gray-50"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="Enter new password"
                                                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 bg-gray-50 pr-24"
                                            />
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                                <button
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="text-gray-400 hover:text-gray-600"
                                                >
                                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                                <button 
                                                    onClick={handleChangePassword}
                                                    disabled={savingPassword || !password}
                                                    className="text-xs bg-teal-600 text-white px-2 py-1 rounded-lg hover:bg-teal-700 disabled:opacity-50"
                                                >
                                                    {savingPassword ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Update'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    {password && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                            <input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                placeholder="Confirm new password"
                                                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 bg-gray-50"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Notifications */}
                        {active === 'notifications' && (
                            <div className="space-y-5">
                                <h2 className="font-semibold text-gray-900 text-lg">Notification Preferences</h2>
                                <div className="space-y-1">
                                    {(Object.entries(notifs) as [keyof typeof notifs, boolean][]).map(([key, value]) => {
                                        const labels: Record<string, string> = {
                                            screeningResults: 'Screening Results',
                                            referrals: 'Doctor Referrals',
                                            messages: 'New Messages',
                                            appointments: 'Appointment Updates',
                                            newsletters: 'Health Newsletters',
                                            pushNotifications: 'Push Notifications',
                                            smsAlerts: 'SMS Alerts',
                                            emailDigest: 'Weekly Email Digest',
                                        };
                                        return (
                                            <div key={key} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700">{labels[key]}</p>
                                                    <p className="text-xs text-gray-400">
                                                        {key === 'screeningResults' && 'Get notified when screening results are available'}
                                                        {key === 'referrals' && 'Immediate alerts for new doctor referrals'}
                                                        {key === 'messages' && 'Notifications for new messages from care team'}
                                                        {key === 'appointments' && 'Updates on appointment bookings and changes'}
                                                        {key === 'newsletters' && 'Monthly hearing health tips and news'}
                                                        {key === 'pushNotifications' && 'Browser and mobile push notifications'}
                                                        {key === 'smsAlerts' && 'SMS text message alerts for urgent updates'}
                                                        {key === 'emailDigest' && 'Weekly summary of all activity'}
                                                    </p>
                                                </div>
                                                <Toggle checked={value} onChange={() => setNotifs((n) => ({ ...n, [key]: !value }))} />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Children */}
                        {active === 'children' && (
                            <div className="space-y-5">
                                <div className="flex items-center justify-between">
                                    <h2 className="font-semibold text-gray-900 text-lg">Enrolled Children</h2>
                                    <button className="text-sm bg-teal-600 text-white px-3 py-1.5 rounded-xl font-semibold hover:bg-teal-700 transition">
                                        + Add Child
                                    </button>
                                </div>
                                <div className="space-y-3">
                                    {children.map((child) => (
                                        <div key={child.name} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                                            <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${child.color} text-white font-bold flex items-center justify-center text-lg flex-shrink-0`}>
                                                {child.name.charAt(0)}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-gray-900">{child.name}</p>
                                                <p className="text-sm text-gray-500">Age {child.age} · Class {child.class} · {child.school}</p>
                                            </div>
                                            <button className="text-xs text-blue-600 hover:underline font-medium">Edit</button>
                                            <button className="text-xs text-red-500 hover:underline font-medium">Remove</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Insurance */}
                        {active === 'insurance' && (
                            <div className="space-y-5">
                                <h2 className="font-semibold text-gray-900 text-lg">Insurance & Payment</h2>
                                <div className="space-y-4">
                                    {[
                                        { label: 'Primary Insurance Provider', value: 'Star Health Insurance', type: 'text' },
                                        { label: 'Policy Number', value: 'STH-98765432', type: 'text' },
                                        { label: 'Group/Member ID', value: 'MEM-001-2026', type: 'text' },
                                        { label: 'Coverage Type', value: 'Family Floater — ₹5L', type: 'text' },
                                    ].map(({ label, value }) => (
                                        <div key={label}>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                                            <input
                                                defaultValue={value}
                                                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 bg-gray-50"
                                            />
                                        </div>
                                    ))}
                                    <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                                            <span className="text-sm text-emerald-800 font-medium">Insurance verified and active</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Privacy */}
                        {active === 'privacy' && (
                            <div className="space-y-5">
                                <h2 className="font-semibold text-gray-900 text-lg">Privacy & Data Controls</h2>
                                <div className="space-y-1">
                                    {(Object.entries(privacy) as [keyof typeof privacy, boolean][]).map(([key, value]) => {
                                        const labels: Record<string, { title: string; desc: string }> = {
                                            shareAnonymousData: { title: 'Share Anonymous Data', desc: 'Help improve screening programs by sharing anonymized data' },
                                            allowResearch: { title: 'Research Participation', desc: 'Allow your data to be used in hearing health research' },
                                            marketingEmails: { title: 'Marketing Communications', desc: 'Receive product updates and promotional messages' },
                                            dataRetention: { title: 'Extended Data Retention', desc: 'Keep screening records for 10 years instead of 5' },
                                        };
                                        return (
                                            <div key={key} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700">{labels[key].title}</p>
                                                    <p className="text-xs text-gray-400">{labels[key].desc}</p>
                                                </div>
                                                <Toggle checked={value} onChange={() => setPrivacy((p) => ({ ...p, [key]: !value }))} />
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="pt-2 space-y-2">
                                    <button className="text-sm text-red-500 hover:underline font-medium">Request data deletion</button>
                                    <p className="text-xs text-gray-400">Your data is securely stored and never sold to third parties.</p>
                                </div>
                            </div>
                        )}

                        {/* Save button */}
                        <div className="mt-6 flex items-center gap-3 pt-4 border-t border-gray-100">
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-xl font-semibold text-sm hover:bg-teal-700 transition disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                {saved ? 'Saved!' : 'Save Changes'}
                            </button>
                            {saved && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex items-center gap-1.5 text-emerald-600 text-sm font-medium"
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    Saved successfully!
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
