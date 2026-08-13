import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Link2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';

// Avatar options
const AVATAR_EMOJIS = ['😊', '🦁', '🐯', '🦊', '🐼', '🐸', '🦄', '🐳', '🦋', '🐶', '🐱', '🦉'];
const AVATAR_GRADIENTS = [
    { label: 'Purple', value: 'from-violet-400 to-purple-600' },
    { label: 'Pink', value: 'from-pink-400 to-rose-600' },
    { label: 'Blue', value: 'from-blue-400 to-indigo-600' },
    { label: 'Orange', value: 'from-amber-400 to-orange-600' },
    { label: 'Green', value: 'from-green-400 to-emerald-600' },
    { label: 'Teal', value: 'from-teal-400 to-cyan-600' },
];

const THEMES = [
    { key: 'default', label: 'HearSafe Purple', swatch: 'bg-gradient-to-r from-violet-500 to-purple-600' },
    { key: 'ocean', label: 'Ocean Blue', swatch: 'bg-gradient-to-r from-blue-500 to-cyan-500' },
    { key: 'forest', label: 'Forest Green', swatch: 'bg-gradient-to-r from-green-500 to-emerald-600' },
    { key: 'sunset', label: 'Sunset Orange', swatch: 'bg-gradient-to-r from-orange-500 to-pink-500' },
];

const SECTION_TABS = [
    { key: 'avatar', label: 'Avatar', emoji: '🎨' },
    { key: 'theme', label: 'Theme', emoji: '🌈' },
    { key: 'accessibility', label: 'Accessibility', emoji: '♿' },
    { key: 'parent', label: 'Parent Link', emoji: '👪' },
    { key: 'privacy', label: 'Privacy', emoji: '🔒' },
];

export default function StudentSettings() {
    useAuth();
    const [activeTab, setActiveTab] = useState<string>('avatar');

    // Avatar state
    const [selectedEmoji, setSelectedEmoji] = useState(0);
    const [selectedGradient, setSelectedGradient] = useState(0);

    // Theme state
    const [selectedTheme, setSelectedTheme] = useState('default');

    // Accessibility state
    const [fontSize, setFontSize] = useState('medium');
    const [highContrast, setHighContrast] = useState(false);
    const [reduceMotion, setReduceMotion] = useState(false);
    const [soundEffects, setSoundEffects] = useState(true);
    const [notifications, setNotifications] = useState(true);

    // Parent connection state
    const [parentEmail, setParentEmail] = useState('');
    const [parentCode, setParentCode] = useState('');
    const [linkSent, setLinkSent] = useState(false);

    // Privacy state
    const [leaderboardVisible, setLeaderboardVisible] = useState(true);
    const [shareWithTeacher, setShareWithTeacher] = useState(true);
    const [shareWithParent, setShareWithParent] = useState(true);

    const handleSave = () => {
        toast.success('Settings saved! ✅', { duration: 3000 });
    };

    const handleSendParentInvite = () => {
        if (!parentEmail) { toast.error('Enter parent email first!'); return; }
        setLinkSent(true);
        toast.success(`Invite sent to ${parentEmail} 📧`, { duration: 4000 });
    };

    const avatar = AVATAR_EMOJIS[selectedEmoji];
    const gradient = AVATAR_GRADIENTS[selectedGradient].value;

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold text-gray-900">⚙️ Settings</h1>
                <p className="text-sm text-gray-500 mt-1">Customize your HearSafe experience.</p>
            </motion.div>

            <div className="flex gap-6 flex-col lg:flex-row">
                {/* Sidebar tabs */}
                <div className="flex lg:flex-col gap-2 flex-wrap lg:w-48 shrink-0">
                    {SECTION_TABS.map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex items-center gap-3 px-5 py-3.5 rounded-xl text-sm font-bold uppercase tracking-widest transition-all duration-200 text-left relative overflow-hidden group
                                ${activeTab === tab.key
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'bg-white text-gray-500 border border-gray-100 hover:border-indigo-200 hover:text-indigo-600'}`}
                        >
                            <span className="text-xl relative z-10">{tab.emoji}</span>
                            <span className="relative z-10">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-8 relative overflow-hidden min-h-[500px]"
                        >
                            <div className="relative z-10">
                                {/* ── AVATAR ── */}
                            {activeTab === 'avatar' && (
                                <div className="space-y-8">
                                    <h2 className="text-xl font-bold text-gray-800 tracking-tight flex items-center gap-3">
                                        <span className="bg-indigo-50 p-2 rounded-xl text-indigo-600 border border-indigo-100">🎨</span>
                                        Create Your Avatar
                                    </h2>
                                    {/* Preview */}
                                    <div className="flex justify-center mb-10">
                                        <motion.div
                                            key={`${selectedEmoji}-${selectedGradient}`}
                                            initial={{ scale: 0.95, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            className={`w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-6xl md:text-7xl shadow-md border-4 border-white relative group overflow-hidden`}
                                        >
                                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            <div className="drop-shadow-sm">
                                                {avatar}
                                            </div>
                                        </motion.div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {/* Emoji chooser */}
                                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                            <p className="text-[10px] font-bold tracking-widest text-gray-400 mb-4 uppercase flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-gray-300" /> Character
                                            </p>
                                            <div className="grid grid-cols-4 md:grid-cols-4 gap-3">
                                                {AVATAR_EMOJIS.map((emoji, i) => (
                                                    <motion.button
                                                        key={i}
                                                        whileHover={{ scale: 1.15, rotate: 5 }}
                                                        whileTap={{ scale: 0.9 }}
                                                        onClick={() => setSelectedEmoji(i)}
                                                        className={`aspect-square text-3xl md:text-4xl rounded-[1.2rem] border-[3px] transition-all flex items-center justify-center bg-white ${selectedEmoji === i ? 'border-violet-500 bg-violet-50/50 shadow-[0_8px_20px_rgba(139,92,246,0.2)]' : 'border-transparent shadow-sm hover:shadow-md'}`}
                                                    >
                                                        {emoji}
                                                    </motion.button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Background chooser */}
                                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                            <p className="text-[10px] font-bold tracking-widest text-gray-400 mb-4 uppercase flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-gray-300" /> Background
                                            </p>
                                            <div className="grid grid-cols-3 gap-3">
                                                {AVATAR_GRADIENTS.map((g, i) => (
                                                    <motion.button
                                                        key={i}
                                                        whileHover={{ scale: 1.05, y: -2 }}
                                                        onClick={() => setSelectedGradient(i)}
                                                        className={`h-16 rounded-[1.2rem] bg-gradient-to-br ${g.value} border-4 transition-all relative overflow-hidden ${selectedGradient === i ? 'border-white shadow-[0_8px_20px_rgba(0,0,0,0.15)] ring-4 ring-violet-500/30' : 'border-transparent shadow-sm'}`}
                                                        title={g.label}
                                                    >
                                                        {selectedGradient === i && (
                                                            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                                <span className="text-white text-xl drop-shadow-md">✓</span>
                                                            </div>
                                                        )}
                                                    </motion.button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ── THEME ── */}
                            {activeTab === 'theme' && (
                                <div className="space-y-6">
                                    <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                                        <span className="bg-blue-100 p-2 rounded-xl text-blue-600 shadow-inner">🌈</span>
                                        Choose Your Theme
                                    </h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {THEMES.map(theme => (
                                            <motion.button
                                                key={theme.key}
                                                whileHover={{ scale: 1.02, y: -2 }}
                                                onClick={() => setSelectedTheme(theme.key)}
                                                className={`p-5 rounded-[1.5rem] border-2 text-left transition-all duration-300 bg-white shadow-sm hover:shadow-md relative overflow-hidden ${selectedTheme === theme.key ? 'border-violet-500 ring-4 ring-violet-500/10' : 'border-slate-100 hover:border-violet-200'}`}
                                            >
                                                {selectedTheme === theme.key && <div className="absolute top-0 right-0 w-32 h-32 bg-violet-100 rounded-full blur-3xl transform translate-x-10 -translate-y-10 pointer-events-none" />}
                                                <div className={`h-12 border border-white/40 shadow-inner rounded-xl mb-4 ${theme.swatch} relative z-10`} />
                                                <div className="flex justify-between items-center relative z-10">
                                                    <p className="text-base font-black text-slate-800">{theme.label}</p>
                                                    {selectedTheme === theme.key && (
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-violet-600 bg-violet-100 px-2 py-1 rounded-md">Active</span>
                                                    )}
                                                </div>
                                            </motion.button>
                                        ))}
                                    </div>
                                    <div className="inline-block bg-slate-50 border border-slate-100 px-4 py-2 rounded-lg">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">* Theme changes will apply globally after saving.</p>
                                    </div>
                                </div>
                            )}

                            {/* ── ACCESSIBILITY ── */}
                            {activeTab === 'accessibility' && (
                                <div className="space-y-8">
                                    <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                                        <span className="bg-emerald-100 p-2 rounded-xl text-emerald-600 shadow-inner">♿</span>
                                        Accessibility Options
                                    </h2>

                                    {/* Font size */}
                                    <div className="bg-slate-50 p-6 rounded-[1.5rem] border border-slate-100 shadow-inner">
                                        <p className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                                            <span className="text-sm">📝</span> Text Size
                                        </p>
                                        <div className="flex gap-3">
                                            {['small', 'medium', 'large'].map(size => (
                                                <button
                                                    key={size}
                                                    onClick={() => setFontSize(size)}
                                                    className={`flex-1 py-4 rounded-[1.2rem] border-2 bg-white capitalize text-sm font-black transition-all shadow-sm
                                                        ${fontSize === size ? 'border-violet-500 text-violet-700 bg-violet-50/50 shadow-[0_4px_15px_rgba(139,92,246,0.15)] ring-4 ring-violet-500/10' : 'border-slate-100 text-slate-500 hover:border-violet-200 hover:text-violet-600'}`}
                                                >
                                                    {size === 'small' ? 'Aa' : size === 'medium' ? 'AA' : 'A̋A̋'}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Toggles */}
                                    <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-100">
                                        {[
                                            { label: 'High Contrast Mode', desc: 'Stronger color contrast for better readability', state: highContrast, set: setHighContrast, emoji: '🌗' },
                                            { label: 'Reduce Motion', desc: 'Minimize animations and transitions', state: reduceMotion, set: setReduceMotion, emoji: '🐢' },
                                            { label: 'Sound Effects', desc: 'Play audio feedback in games and quizzes', state: soundEffects, set: setSoundEffects, emoji: '🔊' },
                                            { label: 'Notifications', desc: 'Get alerts for new results and achievements', state: notifications, set: setNotifications, emoji: '🔔' },
                                        ].map(opt => (
                                            <div key={opt.label} className="flex items-center justify-between p-5 md:p-6 hover:bg-slate-50 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <span className="text-2xl bg-slate-100 p-2.5 rounded-xl shadow-inner">{opt.emoji}</span>
                                                    <div>
                                                        <p className="text-sm md:text-base font-black text-slate-800">{opt.label}</p>
                                                        <p className="text-xs font-bold text-slate-500">{opt.desc}</p>
                                                    </div>
                                                </div>
                                                <motion.button
                                                    onClick={() => opt.set(!opt.state)}
                                                    className={`relative h-8 w-14 rounded-full transition-colors flex-shrink-0 border-2 ${opt.state ? 'bg-emerald-500 border-emerald-500' : 'bg-slate-200 border-slate-200'}`}
                                                >
                                                    <motion.span
                                                        animate={{ x: opt.state ? 24 : 2 }}
                                                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                                        className="absolute top-[2px] h-6 w-6 rounded-full bg-white shadow-md flex items-center justify-center text-[10px]"
                                                    >
                                                        {opt.state && '✓'}
                                                    </motion.span>
                                                </motion.button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* ── PARENT LINK ── */}
                            {activeTab === 'parent' && (
                                <div className="space-y-8">
                                    <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                                        <span className="bg-rose-100 p-2 rounded-xl text-rose-600 shadow-inner">👪</span>
                                        Connect With Parent
                                    </h2>
                                    <div className="bg-slate-50 border border-slate-100 rounded-[1.5rem] p-6 shadow-inner relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-100 rounded-full blur-3xl transform translate-x-10 -translate-y-10" />
                                        <p className="text-sm font-bold text-slate-600 relative z-10">Your parent can see your health reports and lend support. Enter their email to send an invite.</p>
                                    </div>

                                    {!linkSent ? (
                                        <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-6 md:p-8 space-y-6 relative overflow-hidden">
                                            <div>
                                                <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 block mb-2">Parent / Guardian Email</label>
                                                <input
                                                    type="email"
                                                    value={parentEmail}
                                                    onChange={e => setParentEmail(e.target.value)}
                                                    placeholder="parent@email.com"
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-[1.2rem] px-5 py-4 text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-violet-500/20 focus:border-violet-400 transition-all shadow-inner"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 block mb-2">School Connection Code <span className="text-slate-400 font-medium normal-case ml-1">(Optional)</span></label>
                                                <input
                                                    type="text"
                                                    value={parentCode}
                                                    onChange={e => setParentCode(e.target.value.toUpperCase())}
                                                    placeholder="e.g. SCHOOL123"
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-[1.2rem] px-5 py-4 text-sm font-black text-slate-800 placeholder:text-slate-400 placeholder:font-bold focus:outline-none focus:ring-4 focus:ring-violet-500/20 focus:border-violet-400 transition-all shadow-inner uppercase uppercase tracking-wider"
                                                />
                                            </div>
                                            <motion.button
                                                whileHover={{ scale: 1.02, y: -2 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={handleSendParentInvite}
                                                className="w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-violet-600 to-rose-500 text-white rounded-[1.2rem] text-sm font-black uppercase tracking-widest shadow-[0_8px_30px_rgba(139,92,246,0.3)] hover:shadow-[0_8px_30px_rgba(244,63,94,0.4)] transition-all"
                                            >
                                                <Link2 className="h-5 w-5" /> Send Invite
                                            </motion.button>
                                        </div>
                                    ) : (
                                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                            className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-[1.5rem] p-8 text-center shadow-sm relative overflow-hidden"
                                        >
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-200/40 rounded-full blur-2xl transform translate-x-10 -translate-y-10" />
                                            <div className="relative z-10">
                                                <p className="text-6xl mb-4 drop-shadow-sm">📧</p>
                                                <p className="font-black text-emerald-800 text-xl tracking-tight leading-tight">Invite sent to {parentEmail}!</p>
                                                <p className="text-sm font-bold text-emerald-600 mt-2 mb-6">Your parent will receive an email with instructions to connect.</p>
                                                <button onClick={() => setLinkSent(false)} className="px-4 py-2 bg-white/60 text-emerald-700 hover:bg-white border border-emerald-200 rounded-xl text-xs font-black uppercase tracking-widest transition-colors shadow-sm">Send to a different email</button>
                                            </div>
                                        </motion.div>
                                    )}

                                    <div className="bg-blue-50/80 border border-blue-100 rounded-[1.5rem] p-6 shadow-sm flex gap-4 items-start">
                                        <div className="text-3xl shrink-0">🛡️</div>
                                        <div>
                                            <p className="text-sm font-black text-blue-800 tracking-tight mb-2">What can parents see?</p>
                                            <ul className="text-xs font-bold text-blue-700/80 space-y-1 list-disc list-inside">
                                                <li>Your hearing health reports</li>
                                                <li>Test dates and results</li>
                                                <li>Messages from your school nurse</li>
                                            </ul>
                                            <p className="text-[10px] uppercase font-black tracking-widest text-blue-500 mt-4 bg-blue-100/50 inline-block px-3 py-1.5 rounded-lg border border-blue-200">Parents cannot see your games, achievements, or chats.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ── PRIVACY ── */}
                            {activeTab === 'privacy' && (
                                <div className="space-y-8">
                                    <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                                        <span className="bg-slate-100 p-2 rounded-xl text-slate-600 shadow-inner">🔒</span>
                                        Privacy Controls
                                    </h2>
                                    <div className="bg-slate-50 border border-slate-100 rounded-[1.5rem] p-6 shadow-inner relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-slate-200/50 rounded-full blur-3xl transform translate-x-10 -translate-y-10" />
                                        <p className="text-sm font-bold text-slate-600 relative z-10 w-2/3">Control who can see your information and progress in HearSafe.</p>
                                    </div>

                                    <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-100">
                                        {[
                                            {
                                                label: 'Show on Leaderboard',
                                                desc: 'Your name (privacy-shortened) appears in class rankings',
                                                state: leaderboardVisible,
                                                set: setLeaderboardVisible,
                                                icon: '🏆',
                                            },
                                            {
                                                label: 'Share Results with Teacher',
                                                desc: 'Your educator can see your screening history and health score',
                                                state: shareWithTeacher,
                                                set: setShareWithTeacher,
                                                icon: '👩‍🏫',
                                            },
                                            {
                                                label: 'Share Results with Parent',
                                                desc: 'Connected parents can view your health reports',
                                                state: shareWithParent,
                                                set: setShareWithParent,
                                                icon: '👨‍👩‍👧',
                                            },
                                        ].map(pref => (
                                            <div key={pref.label} className="flex items-center justify-between p-5 md:p-6 hover:bg-slate-50 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <span className="text-2xl bg-slate-100 p-2.5 rounded-xl shadow-inner">{pref.icon}</span>
                                                    <div>
                                                        <p className="text-sm md:text-base font-black text-slate-800">{pref.label}</p>
                                                        <p className="text-xs font-bold text-slate-500">{pref.desc}</p>
                                                    </div>
                                                </div>
                                                <motion.button
                                                    onClick={() => pref.set(!pref.state)}
                                                    className={`relative h-8 w-14 rounded-full transition-colors flex-shrink-0 border-2 ${pref.state ? 'bg-violet-500 border-violet-500' : 'bg-slate-200 border-slate-200'}`}
                                                >
                                                    <motion.span
                                                        animate={{ x: pref.state ? 24 : 2 }}
                                                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                                        className="absolute top-[2px] h-6 w-6 rounded-full bg-white shadow-md flex items-center justify-center text-[10px]"
                                                    >
                                                        {pref.state && <span className="text-violet-500">✓</span>}
                                                    </motion.span>
                                                </motion.button>
                                            </div>
                                        ))}
                                    </div>

                                    {!shareWithTeacher && (
                                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                                            className="flex items-center gap-4 bg-amber-50 border border-amber-200 rounded-[1.5rem] p-6 shadow-sm"
                                        >
                                            <span className="text-3xl shrink-0">⚠️</span>
                                            <div>
                                                <p className="text-sm font-black text-amber-800 mb-1">Teacher Sharing is Off</p>
                                                <p className="text-xs font-bold text-amber-700/80">Turning off teacher sharing may affect support you receive at school. Talk to your parents before changing this.</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </div>
                            )}
                            {/* </motion.div> wrapper from above */}
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Save button */}
                    <div className="mt-8 flex justify-end pb-8">
                        <motion.button
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSave}
                            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-[1.2rem] text-sm font-black uppercase tracking-widest shadow-[0_8px_30px_rgba(0,0,0,0.15)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-all border border-slate-700"
                        >
                            <Save className="h-5 w-5" />
                            Save Configuration
                        </motion.button>
                    </div>
                </div>
            </div>
        </div>
    );
}
