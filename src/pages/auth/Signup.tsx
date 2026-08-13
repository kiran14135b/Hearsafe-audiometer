import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import {
    User, Stethoscope, BookOpen, Users, GraduationCap,
    ArrowRight, ArrowLeft, Loader2, HeartPulse, Building2,
    Lock, Mail, Eye, EyeOff, CheckCircle2, ShieldCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import Logo from '../../components/common/Logo';

type UserRole = 'admin' | 'health_worker' | 'educator' | 'student' | 'parent' | 'ent_doctor';

const ROLES = [
    { id: 'health_worker', title: 'Health Worker', icon: HeartPulse, desc: 'Conduct screenings & manage referrals', color: 'from-indigo-500 to-purple-600' },
    { id: 'educator', title: 'Educator', icon: BookOpen, desc: 'View student data & generate reports', color: 'from-violet-500 to-indigo-600' },
    { id: 'parent', title: 'Parent', icon: Users, desc: "Monitor children's hearing health", color: 'from-amber-500 to-orange-500' },
    { id: 'student', title: 'Student', icon: GraduationCap, desc: 'View your personal dashboard', color: 'from-emerald-500 to-teal-600' },
    { id: 'ent_doctor', title: 'ENT Doctor', icon: Stethoscope, desc: 'Manage referred patients', color: 'from-rose-500 to-pink-600' },
    { id: 'admin', title: 'System Admin', icon: Building2, desc: 'Full platform administration', color: 'from-slate-600 to-gray-800' },
] as const;

const accountSchema = z.object({
    full_name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

const contextSchema = z.object({
    school_access_code: z.string().optional(),
    parent_connection_code: z.string().optional(),
    student_id: z.string().optional(),
    npi_number: z.string().optional(),
    license_number: z.string().optional(),
    practice_name: z.string().optional(),
}).superRefine((_data, _ctx) => { });

type AccountFormValues = z.infer<typeof accountSchema>;
type ContextFormValues = z.infer<typeof contextSchema>;

const STEPS = ['Your Role', 'Account', 'Verify'];

const BRAND_COPY = [
    { step: 1, headline: 'Choose your role', sub: 'Personalise your HearSafe experience from day one.' },
    { step: 2, headline: 'Set up login', sub: 'Your credentials stay secure — we use industry-standard encryption.' },
    { step: 3, headline: 'One last step', sub: 'Provide context so we can verify and activate your account.' },
];

// Floating shapes for the brand panel
const SHAPES = [
    { top: '-top-20', right: '-right-20', size: 'w-64 h-64' },
    { top: 'bottom-0', right: '-right-16', size: 'w-80 h-80' },
    { top: 'top-1/2', right: 'right-4', size: 'w-36 h-36' },
];

export default function Signup() {
    const navigate = useNavigate();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
    const [accountData, setAccountData] = useState<AccountFormValues | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const accountForm = useForm<AccountFormValues>({ resolver: zodResolver(accountSchema) });
    const contextForm = useForm<ContextFormValues>({ resolver: zodResolver(contextSchema) });

    const copyData = BRAND_COPY.find(c => c.step === step)!;

    const handleNextToAccount = () => {
        if (!selectedRole) { toast.error('Please select a role to continue.'); return; }
        setStep(2);
    };

    const handleAccountSubmit = (data: AccountFormValues) => {
        setAccountData(data);
        setStep(3);
    };

    const handleFinalSubmit = async (contextData: ContextFormValues) => {
        if (!selectedRole || !accountData) return;
        setIsLoading(true);
        try {
            if ((selectedRole === 'health_worker' || selectedRole === 'educator') && !contextData.school_access_code) {
                toast.error('School access code is required for this role.'); setIsLoading(false); return;
            }
            if (selectedRole === 'ent_doctor' && (!contextData.npi_number || !contextData.practice_name)) {
                toast.error('NPI and Practice Name are required for doctors.'); setIsLoading(false); return;
            }
            const { error: authError } = await supabase.auth.signUp({
                email: accountData.email,
                password: accountData.password,
                options: { data: { full_name: accountData.full_name, role: selectedRole, ...contextData } },
            });
            if (authError) throw authError;
            toast.success('Account created! You can now sign in.');
            navigate('/login');
        } catch (error: any) {
            toast.error(error.message || 'Failed to create account.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* ── Left Brand Panel ── */}
            <div className="hidden lg:flex lg:w-[42%] bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700 flex-col justify-between p-12 relative overflow-hidden">
                {SHAPES.map((s, i) => (
                    <div key={i} className={`absolute ${s.top} ${s.right || ''} ${s.size} bg-white/5 rounded-full`} />
                ))}

                {/* Logo */}
                {/* Logo */}
                <div className="relative z-10">
                    <Logo showText={true} dark={true} className="h-12" />
                </div>

                {/* Dynamic copy per step */}
                <AnimatePresence mode="wait">
                    <motion.div key={step} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.3 }} className="relative z-10 space-y-5">
                        {/* Step indicator dots */}
                        <div className="flex gap-2">
                            {STEPS.map((s, i) => (
                                <div key={s} className={`h-1.5 rounded-full transition-all ${i + 1 <= step ? 'bg-white w-8' : 'bg-white/25 w-4'}`} />
                            ))}
                        </div>
                        <div>
                            <p className="text-indigo-200 text-sm font-semibold uppercase tracking-widest mb-2">Step {step} of 3</p>
                            <h2 className="text-3xl font-black text-white leading-tight">{copyData.headline}</h2>
                            <p className="mt-3 text-indigo-200 text-sm leading-relaxed">{copyData.sub}</p>
                        </div>

                        {/* Role preview badge */}
                        {selectedRole && (
                            <div className="flex items-center gap-2.5 bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2.5 w-fit">
                                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                                <span className="text-white text-sm font-semibold">
                                    {ROLES.find(r => r.id === selectedRole)?.title}
                                </span>
                            </div>
                        )}

                        {/* Platform perks */}
                        <div className="space-y-2.5 pt-2">
                            {[
                                'Free to use for schools & health workers',
                                'Data stored securely with Supabase',
                                'WHO-aligned hearing protocols',
                            ].map(text => (
                                <div key={text} className="flex items-center gap-2.5">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
                                    <p className="text-indigo-100 text-xs font-medium">{text}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </AnimatePresence>

                <p className="text-indigo-300 text-xs relative z-10">© 2025 HearSafe. Built for schools.</p>
            </div>

            {/* ── Right Form Panel ── */}
            <div className="flex-1 flex flex-col py-10 px-6 sm:px-12 lg:px-14 bg-white overflow-y-auto">
                <div className="w-full max-w-xl mx-auto flex flex-col gap-6 flex-1">
                    {/* Mobile logo */}
                    {/* Mobile logo */}
                    <div className="lg:hidden mb-4">
                        <Logo showText={true} dark={false} />
                    </div>

                    {/* Header */}
                    <div>
                        <h2 className="text-2xl font-black text-gray-900">Create your account</h2>
                        <p className="mt-1.5 text-gray-500 text-sm">
                            Already have one?{' '}
                            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">Sign in</Link>
                        </p>
                    </div>

                    {/* Step progress */}
                    <div className="flex items-center gap-2">
                        {STEPS.map((label, idx) => {
                            const s = idx + 1;
                            const done = s < step;
                            const active = s === step;
                            return (
                                <div key={label} className="flex items-center gap-2 flex-1 last:flex-none">
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <div className={clsx(
                                            'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                                            done ? 'bg-emerald-500 text-white' :
                                                active ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' :
                                                    'bg-gray-100 text-gray-400'
                                        )}>
                                            {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : s}
                                        </div>
                                        <span className={clsx('text-xs font-semibold hidden sm:block', active ? 'text-indigo-600' : done ? 'text-emerald-600' : 'text-gray-400')}>
                                            {label}
                                        </span>
                                    </div>
                                    {idx < STEPS.length - 1 && (
                                        <div className={`flex-1 h-0.5 rounded-full mx-1 ${s < step ? 'bg-emerald-400' : 'bg-gray-100'}`} />
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Step panels */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <AnimatePresence mode="wait">

                            {/* STEP 1 — Role */}
                            {step === 1 && (
                                <motion.div key="step1" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}
                                    className="p-6 sm:p-8">
                                    <h3 className="font-bold text-gray-900 mb-1">How will you use HearSafe?</h3>
                                    <p className="text-gray-500 text-sm mb-5">Select your role to customise your experience.</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {ROLES.map((role) => {
                                            const Icon = role.icon;
                                            const isSelected = selectedRole === role.id;
                                            return (
                                                <div key={role.id} onClick={() => setSelectedRole(role.id as UserRole)}
                                                    className={clsx(
                                                        'cursor-pointer p-4 rounded-2xl border-2 transition-all group relative overflow-hidden',
                                                        isSelected
                                                            ? 'border-indigo-500 bg-indigo-50/70 shadow-md shadow-indigo-100'
                                                            : 'border-gray-100 hover:border-indigo-200 hover:bg-gray-50'
                                                    )}>
                                                    {/* Gradient accent */}
                                                    {isSelected && (
                                                        <div className={`absolute inset-0 bg-gradient-to-br ${role.color} opacity-5 rounded-2xl`} />
                                                    )}
                                                    <div className="flex items-start gap-3 relative z-10">
                                                        <div className={clsx(
                                                            'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all',
                                                            isSelected ? `bg-gradient-to-br ${role.color}` : 'bg-gray-100 group-hover:bg-indigo-50'
                                                        )}>
                                                            <Icon className={`w-4.5 h-4.5 ${isSelected ? 'text-white' : 'text-gray-400 group-hover:text-indigo-500'}`} style={{ width: 18, height: 18 }} />
                                                        </div>
                                                        <div>
                                                            <h4 className={`font-bold text-sm ${isSelected ? 'text-indigo-900' : 'text-gray-900'}`}>{role.title}</h4>
                                                            <p className={`text-xs mt-0.5 ${isSelected ? 'text-indigo-600' : 'text-gray-400'}`}>{role.desc}</p>
                                                        </div>
                                                        {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-500 ml-auto flex-shrink-0" />}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="flex justify-end mt-6">
                                        <button onClick={handleNextToAccount} disabled={!selectedRole}
                                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 disabled:opacity-40 disabled:shadow-none">
                                            Continue <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {/* STEP 2 — Account Details */}
                            {step === 2 && (
                                <motion.div key="step2" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}
                                    className="p-6 sm:p-8">
                                    <h3 className="font-bold text-gray-900 mb-1">Personal details</h3>
                                    <p className="text-gray-500 text-sm mb-5">Set up your login credentials.</p>
                                    <form className="space-y-4" onSubmit={accountForm.handleSubmit(handleAccountSubmit)}>
                                        {/* Full name */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                                            <div className="relative">
                                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <input {...accountForm.register('full_name')} type="text" placeholder="Dr. Jane Doe"
                                                    className="w-full pl-10 pr-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50 transition" />
                                            </div>
                                            {accountForm.formState.errors.full_name && (
                                                <p className="mt-1.5 text-xs text-red-600 font-medium">⚠ {accountForm.formState.errors.full_name.message}</p>
                                            )}
                                        </div>
                                        {/* Email */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <input {...accountForm.register('email')} type="email" placeholder="jane@school.edu"
                                                    className="w-full pl-10 pr-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50 transition" />
                                            </div>
                                            {accountForm.formState.errors.email && (
                                                <p className="mt-1.5 text-xs text-red-600 font-medium">⚠ {accountForm.formState.errors.email.message}</p>
                                            )}
                                        </div>
                                        {/* Password */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                                            <div className="relative">
                                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <input {...accountForm.register('password')} type={showPassword ? 'text' : 'password'} placeholder="Min. 6 characters"
                                                    className="w-full pl-10 pr-11 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50 transition" />
                                                <button type="button" onClick={() => setShowPassword(v => !v)}
                                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            </div>
                                            {accountForm.formState.errors.password && (
                                                <p className="mt-1.5 text-xs text-red-600 font-medium">⚠ {accountForm.formState.errors.password.message}</p>
                                            )}
                                        </div>
                                        <div className="flex gap-3 pt-2">
                                            <button type="button" onClick={() => setStep(1)}
                                                className="flex flex-1 justify-center items-center gap-2 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold text-sm hover:bg-gray-200 transition">
                                                <ArrowLeft className="w-4 h-4" />Back
                                            </button>
                                            <button type="submit"
                                                className="flex flex-[2] justify-center items-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition shadow-md shadow-indigo-200">
                                                Continue <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            )}

                            {/* STEP 3 — Role Verification */}
                            {step === 3 && (
                                <motion.div key="step3" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}
                                    className="p-6 sm:p-8">
                                    <div className="flex items-center gap-3 mb-5">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
                                            <ShieldCheck className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900 capitalize">{selectedRole?.replace('_', ' ')} Verification</h3>
                                            <p className="text-gray-500 text-xs">Provide credentials to activate your account</p>
                                        </div>
                                    </div>

                                    <form className="space-y-4" onSubmit={contextForm.handleSubmit(handleFinalSubmit)}>
                                        {(selectedRole === 'health_worker' || selectedRole === 'educator') && (
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">School Access Code <span className="text-red-500">*</span></label>
                                                <input {...contextForm.register('school_access_code')} type="text" placeholder="e.g. HEAR-1234"
                                                    className="w-full uppercase py-3 px-4 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50 tracking-widest" />
                                                <p className="mt-1.5 text-xs text-gray-400">Provided by your school administrator.</p>
                                            </div>
                                        )}
                                        {selectedRole === 'student' && (
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Parent Connection Code <span className="text-gray-400 font-normal">(optional)</span></label>
                                                <input {...contextForm.register('parent_connection_code')} type="text" placeholder="e.g. P12345"
                                                    className="w-full py-3 px-4 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50" />
                                            </div>
                                        )}
                                        {selectedRole === 'parent' && (
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Student ID <span className="text-gray-400 font-normal">(optional)</span></label>
                                                <input {...contextForm.register('student_id')} type="text" placeholder="e.g. STU-9876"
                                                    className="w-full py-3 px-4 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50" />
                                            </div>
                                        )}
                                        {selectedRole === 'ent_doctor' && (
                                            <>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">NPI Number <span className="text-red-500">*</span></label>
                                                    <input {...contextForm.register('npi_number')} type="text" placeholder="10-digit NPI"
                                                        className="w-full py-3 px-4 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">License Number</label>
                                                    <input {...contextForm.register('license_number')} type="text"
                                                        className="w-full py-3 px-4 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Primary Practice Name <span className="text-red-500">*</span></label>
                                                    <input {...contextForm.register('practice_name')} type="text"
                                                        className="w-full py-3 px-4 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50" />
                                                </div>
                                            </>
                                        )}
                                        {selectedRole === 'admin' && (
                                            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-start gap-3">
                                                <ShieldCheck className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                                                <p className="text-sm text-indigo-800">
                                                    SysAdmin accounts require manual approval by the existing HearSafe security team. Verification may take up to 24 hours after signup.
                                                </p>
                                            </div>
                                        )}

                                        <div className="flex gap-3 pt-2">
                                            <button type="button" onClick={() => setStep(2)}
                                                className="flex flex-1 justify-center items-center gap-2 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold text-sm hover:bg-gray-200 transition">
                                                <ArrowLeft className="w-4 h-4" />Back
                                            </button>
                                            <button type="submit" disabled={isLoading}
                                                className="flex flex-[2] justify-center items-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition shadow-md shadow-indigo-200 disabled:opacity-60">
                                                {isLoading
                                                    ? <><Loader2 className="w-4 h-4 animate-spin" />Creating account...</>
                                                    : <><CheckCircle2 className="w-4 h-4" />Complete Setup</>
                                                }
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            )}

                        </AnimatePresence>
                    </div>

                    <p className="text-center text-xs text-gray-400 mt-auto pt-6">
                        By creating an account, you agree to our{' '}
                        <a href="#" className="underline underline-offset-2 hover:text-gray-600">Terms of Service</a> &{' '}
                        <a href="#" className="underline underline-offset-2 hover:text-gray-600">Privacy Policy</a>.
                    </p>
                </div>
            </div>
        </div>
    );
}
