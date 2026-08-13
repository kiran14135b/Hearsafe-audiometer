import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Lock, Mail, Loader2, HeartPulse, Eye, EyeOff, Stethoscope, BookOpen, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import Logo from '../../components/common/Logo';

const loginSchema = z.object({
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    remember: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;



const FEATURES = [
    { icon: HeartPulse, text: 'WHO-aligned audiometry screening' },
    { icon: ShieldCheck, text: 'Reliable early hearing detection' },
    { icon: Stethoscope, text: 'Direct specialist referral workflows' },
    { icon: BookOpen, text: 'Integrated educator reporting' },
];

export default function Login() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { remember: true },
    });

    const onSubmit = async (data: LoginFormValues) => {
        setIsLoading(true);
        try {
            const { error } = await supabase.auth.signInWithPassword({ email: data.email, password: data.password });
            if (error) throw error;
            navigate('/');
        } catch (error: any) {
            toast.error(error.message || 'Failed to sign in');
        } finally {
            setIsLoading(false);
        }
    };

    const handleOAuthLogin = async (provider: 'google' | 'microsoft') => {
        toast.error(`${provider} login is not fully configured in this MVP environment.`);
    };



    return (
        <div className="min-h-screen flex">
            {/* ── Left Brand Panel ── */}
            <div className="hidden lg:flex lg:w-[46%] bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700 flex-col justify-between p-12 relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/5 rounded-full" />
                <div className="absolute -bottom-32 -left-20 w-96 h-96 bg-white/5 rounded-full" />
                <div className="absolute top-1/2 right-8 w-40 h-40 bg-white/5 rounded-full" />

                {/* Logo */}
                {/* Logo */}
                <div className="relative z-10">
                    <Logo showText={true} dark={true} className="h-12" />
                </div>

                {/* Hero copy */}
                <div className="relative z-10 space-y-6">
                    <div>
                        <h1 className="text-4xl font-black text-white leading-tight">
                            Protecting hearing,<br />one student<br />at a time.
                        </h1>
                        <p className="mt-4 text-indigo-200 text-base leading-relaxed max-w-sm">
                            The all-in-one school hearing health platform — from screenings to specialist referrals.
                        </p>
                    </div>

                    <div className="space-y-3">
                        {FEATURES.map(({ icon: Icon, text }) => (
                            <div key={text} className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                                    <Icon className="w-3.5 h-3.5 text-white" />
                                </div>
                                <p className="text-indigo-100 text-sm font-medium">{text}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <p className="text-indigo-300 text-xs relative z-10">© 2025 HearSafe. Built for schools.</p>
            </div>

            {/* ── Right Form Panel ── */}
            <div className="flex-1 flex flex-col justify-center py-12 px-6 sm:px-12 lg:px-16 bg-white">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                    className="w-full max-w-md mx-auto space-y-8">

                    {/* Mobile logo */}
                    {/* Mobile logo */}
                    <div className="lg:hidden">
                        <Logo showText={true} dark={false} className="mb-6" />
                    </div>

                    <div>
                        <h2 className="text-2xl font-black text-gray-900">Welcome back</h2>
                        <p className="mt-1 text-gray-400 text-sm">Sign in to continue to HearSafe.</p>
                    </div>

                    {/* Email/Password form */}
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input {...register('email')} type="email" placeholder="name@school.edu"
                                    className="w-full pl-10 pr-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50 transition" />
                            </div>
                            {errors.email && <p className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1">⚠ {errors.email.message}</p>}
                        </div>

                        {/* Password */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-sm font-semibold text-gray-700">Password</label>
                                <Link to="/forgot-password" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors">Forgot password?</Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input {...register('password')} type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password" placeholder="••••••••"
                                    className="w-full pl-10 pr-11 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-gray-50/50 transition" />
                                <button type="button" onClick={() => setShowPassword(v => !v)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {errors.password && <p className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1">⚠ {errors.password.message}</p>}
                        </div>

                        {/* Remember me */}
                        <div className="flex items-center gap-2">
                            <input {...register('remember')} id="remember-me" type="checkbox"
                                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" />
                            <label htmlFor="remember-me" className="text-sm text-gray-600 cursor-pointer">Keep me signed in</label>
                        </div>

                        <button type="submit" disabled={isLoading}
                            className="w-full py-3.5 px-4 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all shadow-lg shadow-indigo-200 disabled:opacity-60 flex items-center justify-center gap-2">
                            {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" />Signing in...</> : 'Sign In →'}
                        </button>
                    </form>

                    <div className="space-y-6 pt-2">
                        <div className="flex items-center gap-3">
                            <div className="flex-1 h-px bg-gray-200" />
                            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">or sign in with</span>
                            <div className="flex-1 h-px bg-gray-200" />
                        </div>

                        {/* OAuth buttons */}
                        <div className="grid grid-cols-2 gap-3">
                            <button type="button" onClick={() => handleOAuthLogin('google')}
                                className="flex items-center justify-center gap-2.5 py-2.5 px-4 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-300 transition shadow-sm">
                                <img className="h-4 w-4" src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" />
                                Google
                            </button>
                            <button type="button" onClick={() => handleOAuthLogin('microsoft')}
                                className="flex items-center justify-center gap-2.5 py-2.5 px-4 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-300 transition shadow-sm">
                                <img className="h-4 w-4" src="https://www.svgrepo.com/show/448234/microsoft.svg" alt="Microsoft" />
                                Microsoft
                            </button>
                        </div>

                        {/* Sign up link */}
                        <p className="text-center text-sm text-gray-500">
                            Don't have an account?{' '}
                            <Link to="/signup" className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">Sign up free</Link>
                        </p>
                    </div>


                </motion.div>
            </div>
        </div>
    );
}
