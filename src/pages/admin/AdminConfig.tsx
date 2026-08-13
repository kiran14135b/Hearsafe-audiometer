import { useEffect, useState } from 'react';
import {
    Settings, Shield, Globe, Key, Zap, ToggleLeft, ToggleRight,
    Copy, RotateCcw, Eye, EyeOff, CheckCircle, Server, Lock,
} from 'lucide-react';
import RolePermissionMatrix from '../../components/admin/RolePermissionMatrix';
import { adminService } from '../../services/adminService';

// Default values to use as fallback if DB table doesn't exist Yet
const DEFAULT_FEATURE_FLAGS = [
    { key: 'audio_screening', label: 'Audiometry Screening', desc: 'Enable multi-frequency audiometry tests', enabled: true, risk: 'low' },
    { key: 'ent_referrals', label: 'ENT Referral System', desc: 'Automatic referral workflow to ENT specialists', enabled: true, risk: 'low' },
    { key: 'parent_portal', label: 'Parent Portal', desc: 'Allow parents to view child screening results', enabled: true, risk: 'medium' },
    { key: 'student_portal', label: 'Student Portal', desc: 'Age-appropriate student health dashboard', enabled: true, risk: 'low' },
    { key: 'real_time_alerts', label: 'Real-Time Alerts', desc: 'WebSocket-based push notifications', enabled: true, risk: 'medium' },
    { key: 'ai_analysis', label: 'AI-Assisted Analysis', desc: 'Machine learning scoring assistance (beta)', enabled: false, risk: 'high' },
    { key: 'offline_mode', label: 'Offline Mode', desc: 'Service worker caching for low-connectivity areas', enabled: true, risk: 'low' },
    { key: 'bulk_export', label: 'Bulk Data Export', desc: 'Allow bulk CSV/PDF data export', enabled: false, risk: 'medium' },
];

const DEFAULT_INTEGRATIONS = [
    { name: 'Supabase', desc: 'PostgreSQL database + auth + realtime', status: 'connected', logo: '🟢' },
    { name: 'SendGrid', desc: 'Email delivery & transactional emails', status: 'connected', logo: '🟢' },
    { name: 'Twilio', desc: 'SMS OTP & appointment reminders', status: 'disconnected', logo: '🔴' },
    { name: 'Google Analytics', desc: 'Usage analytics & user tracking', status: 'connected', logo: '🟢' },
];

const apiKeys = [
    { name: 'Supabase API Key', key: 'sbp_a3f2...9d81', type: 'Database', created: '2024-08-01', lastUsed: '2m ago' },
    { name: 'SendGrid Email API', key: 'SG.k3x...m9p4', type: 'Notifications', created: '2024-08-01', lastUsed: '1h ago' },
    { name: 'Twilio SMS API', key: 'SK4d9...3c7f', type: 'SMS', created: '2024-09-01', lastUsed: '3d ago' },
];

export default function AdminConfig() {
    const [features, setFeatures] = useState<Record<string, boolean>>(
        Object.fromEntries(DEFAULT_FEATURE_FLAGS.map(f => [f.key, f.enabled]))
    );
    const [integrations, setIntegrations] = useState(DEFAULT_INTEGRATIONS);
    const [security, setSecurity] = useState({
        mfa_enforced: false,
        strong_passwords: true,
        hipaa_logging: true,
        min_password_length: 8,
        max_login_attempts: 5
    });
    const [platform, setPlatform] = useState({
        app_name: 'HearSafe',
        support_email: 'support@hearsafe.app',
        data_region: 'Asia-South1 (Mumbai)',
        timezone: 'Asia/Kolkata (IST +05:30)',
        session_timeout: 30
    });
    const [apiKeysState, setApiKeysState] = useState(apiKeys);

    const [loading, setLoading] = useState(true);
    const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const settings = await adminService.getSystemSettings();
                if (settings) {
                    settings.forEach((s: any) => {
                        if (s.id === 'feature_flags') setFeatures(s.value);
                        if (s.id === 'integrations') setIntegrations(s.value);
                        if (s.id === 'security_settings') setSecurity(s.value);
                        if (s.id === 'platform_settings') setPlatform(s.value);
                        if (s.id === 'api_keys') setApiKeysState(s.value);
                    });
                }
            } catch (err) {
                console.warn('Could not load persistent settings, using defaults');
            } finally {
                setLoading(false);
            }
        };
        loadSettings();
    }, []);

    const handleSave = async () => {
        setSaved(true);
        try {
            await Promise.all([
                adminService.updateSystemSetting('feature_flags', features),
                adminService.updateSystemSetting('integrations', integrations),
                adminService.updateSystemSetting('security_settings', security),
                adminService.updateSystemSetting('platform_settings', platform),
                adminService.updateSystemSetting('api_keys', apiKeysState),
            ]);
        } catch (err) {
            console.error('Failed to save settings:', err);
        }
        setTimeout(() => setSaved(false), 2000);
    };

    const toggleSecurity = (key: string) => {
        setSecurity(prev => ({ ...prev, [key]: !(prev as any)[key] }));
    };

    const toggleIntegration = (name: string) => {
        setIntegrations(prev => prev.map(intg => 
            intg.name === name 
                ? { ...intg, status: intg.status === 'connected' ? 'disconnected' : 'connected', logo: intg.status === 'connected' ? '🔴' : '🟢' }
                : intg
        ));
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading system configuration...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">System Configuration</h1>
                <p className="text-sm text-gray-500 mt-0.5">Platform settings, feature flags, security, integrations, and API management</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Platform Settings */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
                        <Globe className="w-4 h-4 text-indigo-500" />Platform Settings
                    </h2>
                    {[
                        { label: 'Application Name', key: 'app_name', value: platform.app_name },
                        { label: 'Support Email', key: 'support_email', value: platform.support_email },
                        { label: 'Data Region', key: 'data_region', value: platform.data_region },
                        { label: 'Timezone', key: 'timezone', value: platform.timezone },
                        { label: 'Session Timeout (minutes)', key: 'session_timeout', value: platform.session_timeout.toString() },
                    ].map(({ label, key, value }) => (
                        <div key={label}>
                            <label className="text-xs font-semibold text-gray-500 block mb-1">{label}</label>
                            <input 
                                value={value} 
                                onChange={(e) => setPlatform(p => ({ ...p, [key]: key === 'session_timeout' ? parseInt(e.target.value) || 0 : e.target.value }))}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" 
                            />
                        </div>
                    ))}
                    <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition">
                        {saved ? <><CheckCircle className="w-4 h-4" />Saved!</> : <><Settings className="w-4 h-4" />Save Settings</>}
                    </button>
                </div>

                {/* Security */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
                        <Shield className="w-4 h-4 text-indigo-500" />Security Configuration
                    </h2>
                    <div>
                        <label className="text-xs font-semibold text-gray-500 block mb-1">Minimum Password Length</label>
                        <input 
                            type="number" 
                            value={security.min_password_length} 
                            onChange={(e) => setSecurity(s => ({ ...s, min_password_length: parseInt(e.target.value) || 0 }))}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" 
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-500 block mb-1">Max Login Attempts</label>
                        <input 
                            type="number" 
                            value={security.max_login_attempts} 
                            onChange={(e) => setSecurity(s => ({ ...s, max_login_attempts: parseInt(e.target.value) || 0 }))}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" 
                        />
                    </div>
                    {[
                        { label: 'Enforce 2FA for all admin users', key: 'mfa_enforced' },
                        { label: 'Require strong passwords (uppercase + symbols)', key: 'strong_passwords' },
                        { label: 'Enable HIPAA audit logging', key: 'hipaa_logging' },
                    ].map(({ label, key }) => (
                        <div key={key} className="flex items-center justify-between py-2 border-t border-gray-50">
                            <p className="text-sm text-gray-700">{label}</p>
                            <button onClick={() => toggleSecurity(key)}
                                className={`relative w-11 h-6 rounded-full transition-colors ${(security as any)[key] ? 'bg-indigo-500' : 'bg-gray-200'}`}>
                                <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${(security as any)[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Feature Flags */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4 text-sm">
                    <Zap className="w-4 h-4 text-indigo-500" />Feature Flags
                </h2>
                <div className="grid md:grid-cols-2 gap-3">
                    {DEFAULT_FEATURE_FLAGS.map((f: any) => (
                        <div key={f.key} className={`flex items-start gap-3 p-3 border rounded-xl ${features[f.key] ? 'border-indigo-100 bg-indigo-50/40' : 'border-gray-100 bg-gray-50'}`}>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <p className="text-sm font-semibold text-gray-800">{f.label}</p>
                                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${f.risk === 'low' ? 'bg-emerald-100 text-emerald-700' : f.risk === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                                        {f.risk}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-400 mt-0.5">{f.desc}</p>
                            </div>
                            <button onClick={() => setFeatures(prev => ({ ...prev, [f.key]: !prev[f.key] }))}
                                className={`flex-shrink-0 transition ${features[f.key] ? 'text-indigo-600' : 'text-gray-300'}`}>
                                {features[f.key] ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Integrations */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4 text-sm">
                    <Server className="w-4 h-4 text-indigo-500" />Integration Status
                </h2>
                <div className="grid md:grid-cols-2 gap-3">
                    {integrations.map(intg => (
                        <div key={intg.name} className="flex items-center gap-3 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition relative group">
                            <div className="flex-shrink-0 text-xl">{intg.logo}</div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-800 text-sm">{intg.name}</p>
                                <p className="text-xs text-gray-400 truncate">{intg.desc}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${intg.status === 'connected' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                    {intg.status}
                                </span>
                                <button 
                                    onClick={() => toggleIntegration(intg.name)}
                                    className="opacity-0 group-hover:opacity-100 text-[10px] bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded transition ml-2"
                                >
                                    {intg.status === 'connected' ? 'Disconnect' : 'Connect'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* API Keys */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
                        <Key className="w-4 h-4 text-indigo-500" />API Key Management
                    </h2>
                    <button className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg font-semibold hover:bg-indigo-100 transition">+ Generate Key</button>
                </div>
                <div className="space-y-3">
                    {apiKeysState.map((api, idx) => (
                        <div key={api.name} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl">
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-800 text-sm">{api.name}</p>
                                <p className="text-xs text-gray-400">{api.type} · Created {api.created} · Last used {api.lastUsed}</p>
                            </div>
                            <div className="flex-1 max-w-sm">
                                <input 
                                    type={showKeys[api.name] ? 'text' : 'password'}
                                    value={api.key}
                                    onChange={(e) => setApiKeysState(prev => prev.map((item, i) => i === idx ? { ...item, key: e.target.value } : item))}
                                    className="w-full bg-gray-100 px-2.5 py-1.5 rounded font-mono text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                                />
                            </div>
                            <div className="flex items-center gap-1">
                                <button onClick={() => setShowKeys(p => ({ ...p, [api.name]: !p[api.name] }))} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition">
                                    {showKeys[api.name] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                                <button onClick={() => { navigator.clipboard.writeText(api.key); }} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition"><Copy className="w-4 h-4" /></button>
                                <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition"><RotateCcw className="w-4 h-4" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Access Control & Permissions */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                    <Lock className="w-4 h-4 text-indigo-500" />
                    <h2 className="font-semibold text-gray-800 text-sm">Access Control & Role Capabilities</h2>
                </div>
                <RolePermissionMatrix />
            </div>
        </div>
    );
}
