import { useState, useEffect } from 'react';
import { User, BookOpen, Bell, MessageSquare, Save, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';
import clsx from 'clsx';

type Tab = 'profile' | 'classes' | 'notifications' | 'templates';

const CLASS_OPTIONS = ['4A', '4B', '5A', '5B', '6A', '6B', '7A', '7B'];
const DEFAULT_TEMPLATES = [
    { id: '1', title: 'Screening Complete Notification', body: 'Dear Parent/Guardian,\n\nYour child [STUDENT_NAME] has completed their hearing screening at our school.\n\nResult: [STATUS]\nHealth Score: [SCORE]/100\n\nIf you have any questions, please contact the school health office.\n\nBest regards,\n[EDUCATOR_NAME]' },
    { id: '2', title: 'Follow-up Required', body: 'Dear Parent/Guardian,\n\nWe would like to inform you that [STUDENT_NAME] has been flagged for a follow-up hearing assessment.\n\nCurrent Status: [STATUS]\n\nWe recommend scheduling an appointment with an ENT specialist. Please contact us to discuss next steps.\n\nBest regards,\n[EDUCATOR_NAME]' },
    { id: '3', title: 'Screening Reminder', body: 'Dear Parent/Guardian,\n\nThis is a reminder that [STUDENT_NAME] is scheduled for a hearing screening on [DATE].\n\nNo preparation is needed. The screening takes approximately 10-15 minutes.\n\nBest regards,\n[EDUCATOR_NAME]' },
];

export default function EducatorSettings() {
    const { profile } = useAuth();
    const [activeTab, setActiveTab] = useState<Tab>('profile');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [assignedClasses, setAssignedClasses] = useState<string[]>([]);
    const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
    const [editingTemplate, setEditingTemplate] = useState<string | null>(null);
    const [notifSettings, setNotifSettings] = useState({
        emailAlerts: true,
        severeAlerts: true,
        weeklyDigest: true,
        screeningReminders: false,
        parentMessages: true,
    });

    const { register, handleSubmit, reset } = useForm({
        defaultValues: {
            full_name: profile?.full_name ?? '',
            email: profile?.email ?? '',
            phone: profile?.phone ?? '',
        }
    });

    useEffect(() => {
        if (profile) {
            reset({
                full_name: profile.full_name ?? '',
                email: profile.email ?? '',
                phone: profile.phone ?? '',
            });
            const metadata = (profile.notification_preferences as any) || {};
            if (metadata.assigned_classes) setAssignedClasses(metadata.assigned_classes);
            if (metadata.notifications) setNotifSettings(prev => ({ ...prev, ...metadata.notifications }));
            if (metadata.templates) setTemplates(metadata.templates);
        }
    }, [profile, reset]);

    const updateMetadata = async (key: string, value: any) => {
        if (!profile?.id) return;
        setSaving(true);
        try {
            const { error } = await (supabase as any)
                .from('profiles')
                .update({
                    notification_preferences: {
                        ...(profile.notification_preferences as any || {}),
                        [key]: value
                    }
                })
                .eq('id', profile.id);

            if (error) throw error;
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
            toast.success('Settings updated successfully');
        } catch (err: any) {
            toast.error(err.message || 'Failed to update settings');
        } finally {
            setSaving(false);
        }
    };

    const onSaveProfile = async (data: any) => {
        if (!profile?.id) return;
        setSaving(true);
        try {
            const { error } = await (supabase as any)
                .from('profiles')
                .update({
                    full_name: data.full_name.trim(),
                    phone: data.phone.trim() || null,
                })
                .eq('id', profile.id);

            if (error) throw error;
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
            toast.success('Profile updated successfully!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'classes', label: 'Classes', icon: BookOpen },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'templates', label: 'Templates', icon: MessageSquare },
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">Settings</h1>
                <p className="mt-1 text-sm text-gray-500">Manage your profile, class preferences, and communication settings.</p>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 gap-1">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={clsx(
                            'flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
                            activeTab === tab.id
                                ? 'border-emerald-600 text-emerald-700'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        )}
                    >
                        <tab.icon className="h-4 w-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 max-w-xl">
                    <h2 className="text-base font-semibold text-gray-900 mb-6">Profile Information</h2>
                    <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
                        {/* Avatar */}
                        <div className="flex items-center gap-5 mb-6">
                            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-2xl">
                                {profile?.full_name?.substring(0, 2) ?? 'ED'}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-800">{profile?.full_name ?? 'Educator'}</p>
                                <p className="text-xs text-gray-400">Educator · {profile?.school_id ?? 'School'}</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Full Name</label>
                            <input {...register('full_name')} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email Address</label>
                            <input {...register('email')} type="email" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Phone Number</label>
                            <input {...register('phone')} type="tel" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="+91 ..." />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Role</label>
                            <input value="Educator" disabled className="w-full rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5 text-sm text-gray-400" />
                        </div>
                        <button 
                            type="submit" 
                            disabled={saving}
                            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors disabled:opacity-60"
                        >
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                            {saved ? 'Saved!' : 'Save Changes'}
                        </button>
                    </form>
                </div>
            )}

            {/* Classes Tab */}
            {activeTab === 'classes' && (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 max-w-xl">
                    <h2 className="text-base font-semibold text-gray-900 mb-2">Class Assignments</h2>
                    <p className="text-sm text-gray-500 mb-6">Select the classes you are responsible for monitoring.</p>

                    <div className="grid grid-cols-4 gap-3 mb-6">
                        {CLASS_OPTIONS.map(cls => (
                            <button
                                key={cls}
                                onClick={() => {
                                    setAssignedClasses(prev =>
                                        prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]
                                    );
                                }}
                                className={clsx(
                                    'rounded-xl py-4 text-sm font-semibold border-2 transition-all',
                                    assignedClasses.includes(cls)
                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                        : 'border-gray-100 bg-gray-50 text-gray-400 hover:border-gray-200'
                                )}
                            >
                                {cls}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-100 mb-4">
                        <BookOpen className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                        <p className="text-sm text-emerald-700">
                            <span className="font-semibold">{assignedClasses.length} classes</span> assigned — {assignedClasses.join(', ')}
                        </p>
                    </div>

                    <button
                        onClick={() => updateMetadata('assigned_classes', assignedClasses)}
                        disabled={saving}
                        className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors disabled:opacity-60"
                    >
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        {saved ? 'Saved!' : 'Save Preferences'}
                    </button>
                </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 max-w-xl">
                    <h2 className="text-base font-semibold text-gray-900 mb-6">Notification Preferences</h2>
                    <div className="space-y-5">
                        {([
                            { key: 'emailAlerts', label: 'Email Alerts', desc: 'Receive all notifications via email' },
                            { key: 'severeAlerts', label: 'Urgent Case Alerts', desc: 'Immediate alerts for severe hearing loss cases' },
                            { key: 'weeklyDigest', label: 'Weekly Digest', desc: 'Summary of screening results every Monday' },
                            { key: 'screeningReminders', label: 'Screening Reminders', desc: 'Reminders before scheduled screenings' },
                            { key: 'parentMessages', label: 'Parent Message Replies', desc: 'Notify when parents respond to messages' },
                        ] as { key: keyof typeof notifSettings; label: string; desc: string }[]).map(item => (
                            <div key={item.key} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{item.label}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                                </div>
                                <button
                                    onClick={() => setNotifSettings(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                                    className={clsx(
                                        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none',
                                        notifSettings[item.key] ? 'bg-emerald-600' : 'bg-gray-200'
                                    )}
                                >
                                    <span className={clsx(
                                        'inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm',
                                        notifSettings[item.key] ? 'translate-x-6' : 'translate-x-1'
                                    )} />
                                </button>
                            </div>
                        ))}
                    </div>
                    <button
                        onClick={() => updateMetadata('notifications', notifSettings)}
                        disabled={saving}
                        className="mt-6 flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors disabled:opacity-60"
                    >
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        {saved ? 'Saved!' : 'Save Settings'}
                    </button>
                </div>
            )}

            {/* Templates Tab */}
            {activeTab === 'templates' && (
                <div className="max-w-2xl space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-semibold text-gray-900">Communication Templates</h2>
                            <p className="text-sm text-gray-500 mt-0.5">Pre-written messages for parent communications.</p>
                        </div>
                    </div>

                    {templates.map(tmpl => (
                        <div key={tmpl.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                                {editingTemplate === tmpl.id ? (
                                    <input
                                        value={tmpl.title}
                                        onChange={e => setTemplates(prev => prev.map(t => t.id === tmpl.id ? { ...t, title: e.target.value } : t))}
                                        className="flex-1 text-sm font-semibold border-0 focus:outline-none focus:ring-0 p-0 bg-transparent"
                                    />
                                ) : (
                                    <h3 className="text-sm font-semibold text-gray-800">{tmpl.title}</h3>
                                )}
                                <div className="flex gap-2">
                                    {editingTemplate === tmpl.id ? (
                                        <button 
                                            onClick={() => {
                                                setEditingTemplate(null);
                                                updateMetadata('templates', templates);
                                            }}
                                            disabled={saving}
                                            className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
                                        >
                                            {saving && <Loader2 className="w-3 h-3 animate-spin" />}
                                            Save
                                        </button>
                                    ) : (
                                        <button onClick={() => setEditingTemplate(tmpl.id)}
                                            className="text-xs text-gray-400 hover:text-gray-600">Edit</button>
                                    )}
                                </div>
                            </div>
                            <div className="p-5">
                                {editingTemplate === tmpl.id ? (
                                    <textarea
                                        value={tmpl.body}
                                        onChange={e => setTemplates(prev => prev.map(t => t.id === tmpl.id ? { ...t, body: e.target.value } : t))}
                                        rows={6}
                                        className="w-full text-sm text-gray-700 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none font-mono"
                                    />
                                ) : (
                                    <pre className="text-xs text-gray-600 whitespace-pre-wrap font-sans leading-relaxed">{tmpl.body}</pre>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
