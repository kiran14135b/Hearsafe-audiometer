import { X, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import clsx from 'clsx';
import type { Database } from '../types/database';
import { useSchools, useAddSchool } from '../hooks/useSchools';
import toast from 'react-hot-toast';

type QueuedStudent = Omit<Database['public']['Tables']['students']['Row'], 'id' | 'created_at' | 'updated_at'>;

const studentSchema = z.object({
    first_name: z.string().min(1, 'First name is required').max(50),
    last_name: z.string().min(1, 'Last name is required').max(50),
    class: z.string().min(1, 'Class is required'),
    section: z.string().min(1, 'Section is required'),
    academic_year: z.string().min(1, 'Academic year is required'),
    school_name: z.string().min(1, 'School name is required'),
    school_location: z.string().optional(),
    age: z.string().optional(),
    gender: z.string().optional(),
});

type StudentFormValues = z.infer<typeof studentSchema>;

interface AddStudentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (student: QueuedStudent) => Promise<void>;
    schoolId: string;
    schoolName?: string;
    schoolCity?: string;
}

export function AddStudentModal({ isOpen, onClose, onAdd, schoolId, schoolName, schoolCity }: AddStudentModalProps) {
    const { data: schools = [] } = useSchools();
    const { mutateAsync: addSchool } = useAddSchool();
    const [keepOpen, setKeepOpen] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        getValues,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<StudentFormValues>({
        resolver: zodResolver(studentSchema),
        defaultValues: {
            school_name: schoolName || '',
            school_location: schoolCity || '',
            academic_year: '2025-26',
        }
    });

    const watchedSchoolName = watch('school_name');

    // Auto-fill location if school exists
    useEffect(() => {
        if (watchedSchoolName) {
            const existingSchool = (schools as any[]).find(s => s.name?.toLowerCase() === watchedSchoolName.toLowerCase());
            if (existingSchool?.city) {
                setValue('school_location', existingSchool.city);
            }
        }
    }, [watchedSchoolName, schools]);

    if (!isOpen) return null;

    const onSubmit = async (data: StudentFormValues) => {
        try {
            let sid = schoolId;
            const trimmedName = data.school_name.trim();
            const trimmedLocation = data.school_location?.trim() || 'Unknown';
            const schoolsList = (schools || []) as any[];
            const selectedSchool = schoolsList.find(s => s.name?.trim().toLowerCase() === trimmedName.toLowerCase());

            if (selectedSchool) {
                sid = (selectedSchool as any).id;
            } else if (trimmedName) {
                // If school doesn't exist, create it if location is provided
                if (trimmedLocation && trimmedLocation !== 'Unknown') {
                    const newSchool = await addSchool({ name: trimmedName, city: trimmedLocation }) as any;
                    sid = newSchool.id;
                    toast.success(`Registered new school: ${trimmedName}`);
                } else {
                    toast.error('School not found. Please provide a location/city to register this as a new school.');
                    return;
                }
            }

            const studentData = {
                first_name: data.first_name,
                last_name: data.last_name,
                class: data.class,
                section: data.section,
                age: data.age && !isNaN(parseInt(data.age, 10)) ? parseInt(data.age, 10) : null,
                gender: data.gender || null,
                school_id: sid,
                academic_year: data.academic_year,
                parent_id: null,
                profile_id: null,
            };

            await onAdd(studentData);
            
            if (keepOpen) {
                const currentVals = getValues();
                reset({
                    first_name: '',
                    last_name: '',
                    age: '',
                    gender: '',
                    school_name: currentVals.school_name,
                    school_location: currentVals.school_location,
                    class: currentVals.class,
                    section: currentVals.section,
                    academic_year: currentVals.academic_year,
                });
                toast.success(`Added ${data.first_name}!`);
            } else {
                reset();
                onClose();
            }
        } catch (error) {
            console.error('Failed to add student:', error);
            toast.error('Failed to add student.');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Add New Student</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Enter details to enroll a student.</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto">
                    <div className="p-6 space-y-5">
                        {/* Name Section */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 focus-within:text-indigo-600 transition-colors">First Name</label>
                                <input type="text" {...register('first_name')} autoFocus className={clsx("block w-full rounded-xl border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50/30 px-4 py-2.5", errors.first_name && "border-red-300")} placeholder="e.g. Liam" />
                                {errors.first_name && <p className="mt-1 text-[10px] font-bold text-red-500 uppercase">{errors.first_name.message}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Last Name</label>
                                <input type="text" {...register('last_name')} className={clsx("block w-full rounded-xl border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50/30 px-4 py-2.5", errors.last_name && "border-red-300")} placeholder="Johnson" />
                                {errors.last_name && <p className="mt-1 text-[10px] font-bold text-red-500 uppercase">{errors.last_name.message}</p>}
                            </div>
                        </div>

                        {/* Info Section */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Age</label>
                                <input type="text" inputMode="numeric" {...register('age')} className="block w-full rounded-xl border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50/30 px-4 py-2.5" placeholder="e.g. 10" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Gender</label>
                                <select {...register('gender')} className="block w-full rounded-xl border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50/30 px-4 py-2.5 appearance-none">
                                    <option value="">Select...</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>

                        <div className="h-px bg-gray-100 my-2" />

                        {/* School Section */}
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 focus-within:text-indigo-600 transition-colors">School Name</label>
                                    <input list="schools-list" {...register('school_name')} className={clsx("block w-full rounded-xl border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50/30 px-4 py-2.5", errors.school_name && "border-red-300")} placeholder="Type school name..." />
                                    <datalist id="schools-list">
                                        {(schools as any[]).map((s: any) => (
                                            <option key={s.id} value={s.name} />
                                        ))}
                                    </datalist>
                                    {errors.school_name && <p className="mt-1 text-[10px] font-bold text-red-500 uppercase">{errors.school_name.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 focus-within:text-indigo-600 transition-colors">School Location (City)</label>
                                    <input type="text" {...register('school_location')} className="block w-full rounded-xl border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50/30 px-4 py-2.5" placeholder="e.g. Mumbai" />
                                </div>
                            </div>

                            {/* Class Section */}
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Grade/Class</label>
                                    <input type="text" {...register('class')} className="block w-full rounded-xl border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50/30 px-4 py-2.5" placeholder="4th" />
                                    {errors.class && <p className="mt-1 text-[10px] font-bold text-red-500 uppercase">{errors.class.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Section</label>
                                    <input type="text" {...register('section')} className="block w-full rounded-xl border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50/30 px-4 py-2.5" placeholder="A" />
                                    {errors.section && <p className="mt-1 text-[10px] font-bold text-red-500 uppercase">{errors.section.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Year</label>
                                    <input type="text" {...register('academic_year')} className="block w-full rounded-xl border-gray-200 text-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50/30 px-4 py-2.5" placeholder="2025-26" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-6 bg-gray-50 border-t border-gray-100">
                        <div className="flex items-center justify-between mb-4">
                            <label className="flex items-center gap-2.5 cursor-pointer group">
                                <div className="relative">
                                    <input type="checkbox" checked={keepOpen} onChange={(e) => setKeepOpen(e.target.checked)} className="sr-only peer" />
                                    <div className="w-10 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-indigo-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                                </div>
                                <span className="text-sm font-semibold text-gray-600 group-hover:text-gray-900 transition-colors">Keep modal open to add more</span>
                            </label>
                        </div>
                        <div className="flex gap-3">
                            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-50 transition-all active:scale-95">Cancel</button>
                            <button type="submit" disabled={isSubmitting} className="flex-[2] flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 active:scale-[0.98]">
                                {isSubmitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" />{keepOpen ? 'Save & Add Next' : 'Save Student'}</>}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
