import { X, UserPlus, Mail, Phone, Building2, ShieldCheck, Info } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useSchools } from '../../hooks/useSchools';
import { useAddWorkerMutation } from '../../hooks/admin/useAdminWorkers';
import { toast } from 'react-hot-toast';
import clsx from 'clsx';

const workerSchema = z.object({
    full_name: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    school_id: z.string().min(1, 'Please select a school'),
    role: z.enum(['health_worker', 'admin', 'ent_doctor']),
});

type WorkerFormValues = z.infer<typeof workerSchema>;

interface AddWorkerModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AddWorkerModal({ isOpen, onClose }: AddWorkerModalProps) {
    const { data: schools = [] } = useSchools();
    const addWorker = useAddWorkerMutation();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<WorkerFormValues>({
        resolver: zodResolver(workerSchema),
        defaultValues: {
            role: 'health_worker'
        }
    });

    const onSubmit = async (data: WorkerFormValues) => {
        try {
            await addWorker.mutateAsync({
                name: data.full_name,
                email: data.email,
                phone: data.phone,
                schoolId: data.school_id,
                role: data.role
            });
            toast.success('Health worker added successfully!');
            reset();
            onClose();
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || 'Failed to add worker');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-gray-100"
                    >
                        {/* Header */}
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-indigo-50/30">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200">
                                    <UserPlus className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Add New Worker</h2>
                                    <p className="text-sm text-gray-500 font-medium">Register a new healthcare professional</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-white rounded-xl text-gray-400 hover:text-gray-600 transition-all border border-transparent hover:border-gray-100"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
                            {/* Role Select */}
                            <div className="grid grid-cols-2 gap-3 mb-2">
                                <label className="col-span-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Professional Role</label>
                                {[
                                    { id: 'health_worker', label: 'Health Worker', icon: ShieldCheck },
                                    { id: 'ent_doctor', label: 'ENT Doctor', icon: Info },
                                ].map((role) => (
                                    <label
                                        key={role.id}
                                        className={clsx(
                                            'relative flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all',
                                            'hover:bg-gray-50',
                                            // Since we use register, we can't easily style the parent based on radio state without controlled component,
                                            // but for simplicity we'll just use a standard select or handle it here.
                                            // Let's use a standard select for now to avoid styling complexity with react-hook-form.
                                        )}
                                    >
                                        <input
                                            type="radio"
                                            value={role.id}
                                            {...register('role')}
                                            className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                                        />
                                        <span className="text-sm font-semibold text-gray-700">{role.label}</span>
                                    </label>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide px-1 flex items-center gap-2">
                                        Full Name
                                    </label>
                                    <div className="relative">
                                        <UserPlus className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            {...register('full_name')}
                                            placeholder="Dr. John Doe"
                                            className={clsx(
                                                "w-full pl-10 pr-4 py-2.5 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all",
                                                errors.full_name ? "border-red-300 focus:ring-red-100" : "border-gray-200 focus:ring-indigo-100"
                                            )}
                                        />
                                    </div>
                                    {errors.full_name && <p className="text-[11px] font-bold text-red-500 px-1">{errors.full_name.message}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide px-1 flex items-center gap-2">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            {...register('email')}
                                            type="email"
                                            placeholder="john.doe@hearsafe.com"
                                            className={clsx(
                                                "w-full pl-10 pr-4 py-2.5 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all",
                                                errors.email ? "border-red-300 focus:ring-red-100" : "border-gray-200 focus:ring-indigo-100"
                                            )}
                                        />
                                    </div>
                                    {errors.email && <p className="text-[11px] font-bold text-red-500 px-1">{errors.email.message}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide px-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            {...register('phone')}
                                            placeholder="+91 98765 43210"
                                            className={clsx(
                                                "w-full pl-10 pr-4 py-2.5 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all",
                                                errors.phone ? "border-red-300 focus:ring-red-100" : "border-gray-200 focus:ring-indigo-100"
                                            )}
                                        />
                                    </div>
                                    {errors.phone && <p className="text-[11px] font-bold text-red-500 px-1">{errors.phone.message}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide px-1">Primary School / Location</label>
                                    <div className="relative">
                                        <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <select
                                            {...register('school_id')}
                                            className={clsx(
                                                "w-full pl-10 pr-4 py-2.5 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none transition-all",
                                                errors.school_id ? "border-red-300 focus:ring-red-100" : "border-gray-200 focus:ring-indigo-100"
                                            )}
                                        >
                                            <option value="">Select a school...</option>
                                            {(schools as any[]).map((school) => (
                                                <option key={school.id} value={school.id}>
                                                    {school.name} ({school.city})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {errors.school_id && <p className="text-[11px] font-bold text-red-500 px-1">{errors.school_id.message}</p>}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={clsx(
                                    "w-full py-3.5 rounded-xl text-sm font-bold transition-all shadow-lg active:scale-[0.98] mt-2",
                                    isSubmitting
                                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200"
                                )}
                            >
                                {isSubmitting ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Adding Worker...</span>
                                    </div>
                                ) : (
                                    "Create Worker Account"
                                )}
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
