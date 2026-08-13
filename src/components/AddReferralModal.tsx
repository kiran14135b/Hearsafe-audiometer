import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import clsx from 'clsx';
import { useStudents } from '../hooks/useStudents';
import { useDoctors } from '../hooks/useDoctors';


const referralSchema = z.object({
    student_id: z.string().min(1, 'Student is required'),
    receiving_doctor_id: z.string().min(1, 'Doctor is required'),
});

type ReferralFormValues = z.infer<typeof referralSchema>;

interface AddReferralModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (referral: { student_id: string; receiving_doctor_id: string; screening_id: string | null }) => Promise<void>;
    schoolId: string;
    initialStudentId?: string;
    initialScreeningId?: string | null;
}


export function AddReferralModal({ isOpen, onClose, onAdd, schoolId, initialStudentId, initialScreeningId }: AddReferralModalProps) {
    const { data: students, isLoading: studentsLoading } = useStudents(schoolId);
    const { data: doctors, isLoading: doctorsLoading } = useDoctors();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ReferralFormValues>({
        resolver: zodResolver(referralSchema),
        defaultValues: {
            student_id: initialStudentId || '',
        }
    });

    if (!isOpen) return null;

    const onSubmit = async (data: ReferralFormValues) => {
        try {
            const selectedStudent = students?.find(s => s.id === data.student_id);
            const screeningId = (data.student_id === initialStudentId && initialScreeningId) 
                ? initialScreeningId 
                : (selectedStudent as any)?.screening_id || null;

            await onAdd({
                student_id: data.student_id,
                receiving_doctor_id: data.receiving_doctor_id,
                screening_id: screeningId
            });
            reset();
            onClose();
        } catch (error) {
            console.error('Failed to add referral:', error);
            throw error; // Let the parent handle toast
        }
    };

    return (
        <div className="relative z-50 pointer-events-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-gray-500/75 transition-opacity backdrop-blur-sm" onClick={onClose} />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <div className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg border border-gray-100">
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4 border-b border-gray-100">
                            <div className="sm:flex sm:items-start">
                                <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                                    <div className="flex justify-between items-center w-full">
                                        <h3 className="text-lg font-semibold leading-6 text-gray-900" id="modal-title">
                                            Create New Referral
                                        </h3>
                                        <button onClick={onClose} className="text-gray-400 hover:text-gray-500 transition-colors rounded-full hover:bg-gray-100 p-1">
                                            <X className="h-5 w-5" />
                                        </button>
                                    </div>
                                    <div className="mt-2 text-sm text-gray-500 text-left">
                                        Select a student to refer to a specialist.
                                    </div>
                                </div>
                            </div>
                        </div>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="px-4 py-5 sm:p-6 space-y-6">
                                <div>
                                    <label htmlFor="student_id" className="block text-sm font-medium leading-6 text-gray-900">
                                        Student
                                    </label>
                                    <div className="mt-2">
                                        <select
                                            id="student_id"
                                            {...register('student_id')}
                                            className={clsx(
                                                "block w-full rounded-md border-0 py-2 pl-3 pr-10 text-gray-900 ring-1 ring-inset sm:text-sm sm:leading-6",
                                                errors.student_id ? "ring-red-500 focus:ring-red-600" : "ring-gray-300 focus:ring-indigo-600"
                                            )}
                                        >
                                            <option value="">-- Select Student --</option>
                                            {studentsLoading ? (
                                                <option disabled>Loading students...</option>
                                            ) : (
                                                students?.map(s => (
                                                    <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.class})</option>
                                                ))
                                            )}
                                        </select>
                                        {errors.student_id && <p className="mt-1 text-sm text-red-500">{errors.student_id.message}</p>}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="receiving_doctor_id" className="block text-sm font-medium leading-6 text-gray-900">
                                        Specialist / Doctor
                                    </label>
                                    <div className="mt-2">
                                        <select
                                            id="receiving_doctor_id"
                                            {...register('receiving_doctor_id')}
                                            className={clsx(
                                                "block w-full rounded-md border-0 py-2 pl-3 pr-10 text-gray-900 ring-1 ring-inset sm:text-sm sm:leading-6",
                                                errors.receiving_doctor_id ? "ring-red-500 focus:ring-red-600" : "ring-gray-300 focus:ring-indigo-600"
                                            )}
                                        >
                                            <option value="">-- Select Specialist --</option>
                                            {doctorsLoading ? (
                                                <option disabled>Loading doctors...</option>
                                            ) : (
                                                (doctors as any[])?.map(d => (
                                                    <option key={d.id} value={d.id}>
                                                        {d.name || 'Unknown Doctor'} 
                                                        {d.profile_id ? ' (✓ Verified Provider)' : ` (${d.clinic_name || d.practice_name || 'System Account'})`}
                                                    </option>
                                                ))
                                            )}
                                        </select>
                                        {errors.receiving_doctor_id && <p className="mt-1 text-sm text-red-500">{errors.receiving_doctor_id.message}</p>}
                                    </div>
                                </div>
                            </div>
                            <div className="bg-gray-50/50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 border-t border-gray-100">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex w-full justify-center rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 sm:ml-3 sm:w-auto transition-colors disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Creating...' : 'Create Referral'}
                                </button>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="mt-3 inline-flex w-full justify-center rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
