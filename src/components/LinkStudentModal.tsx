import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import clsx from 'clsx';
import { useLinkStudent } from '../hooks/useParentStudents';
import toast from 'react-hot-toast';

const linkSchema = z.object({
    first_name: z.string().min(1, 'First name is required'),
    last_name: z.string().min(1, 'Last name is required'),
    class: z.string().min(1, 'Class is required'),
    section: z.string().min(1, 'Section is required'),
});

type LinkFormValues = z.infer<typeof linkSchema>;

interface LinkStudentModalProps {
    isOpen: boolean;
    onClose: () => void;
    parentId: string;
}

export function LinkStudentModal({ isOpen, onClose, parentId }: LinkStudentModalProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<LinkFormValues>({
        resolver: zodResolver(linkSchema),
    });

    const { mutateAsync: linkStudent } = useLinkStudent();

    if (!isOpen) return null;

    const onSubmit = async (data: LinkFormValues) => {
        try {
            await linkStudent({
                parentId,
                firstName: data.first_name,
                lastName: data.last_name,
                studentClass: data.class,
                section: data.section,
            });
            toast.success('Child successfully linked to your profile!');
            reset();
            onClose();
        } catch (error: any) {
            toast.error(error.message || 'Failed to link child. Please check the details.');
        }
    };

    return (
        <div className="relative z-50 pointer-events-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-gray-500/75 transition-opacity backdrop-blur-sm" onClick={onClose} />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <div className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md border border-gray-100">
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4 border-b border-gray-100">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-semibold leading-6 text-gray-900">
                                    Link My Child
                                </h3>
                                <button onClick={onClose} className="text-gray-400 hover:text-gray-500 transition-colors rounded-full hover:bg-gray-100 p-1">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <p className="mt-2 text-sm text-gray-500">
                                Enter your child's exact details as provided to the school to link their records.
                            </p>
                        </div>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="px-4 py-5 sm:p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">First Name</label>
                                        <input
                                            {...register('first_name')}
                                            className={clsx(
                                                "mt-1 block w-full rounded-md border text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors",
                                                errors.first_name ? "border-red-300 ring-red-100" : "border-gray-300 ring-teal-50"
                                            )}
                                            placeholder="e.g. Liam"
                                        />
                                        {errors.first_name && <p className="mt-1 text-xs text-red-500">{errors.first_name.message}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Last Name</label>
                                        <input
                                            {...register('last_name')}
                                            className={clsx(
                                                "mt-1 block w-full rounded-md border text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors",
                                                errors.last_name ? "border-red-300 ring-red-100" : "border-gray-300 ring-teal-50"
                                            )}
                                            placeholder="e.g. Johnson"
                                        />
                                        {errors.last_name && <p className="mt-1 text-xs text-red-500">{errors.last_name.message}</p>}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Class</label>
                                        <input
                                            {...register('class')}
                                            className={clsx(
                                                "mt-1 block w-full rounded-md border text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors",
                                                errors.class ? "border-red-300 ring-red-100" : "border-gray-300 ring-teal-50"
                                            )}
                                            placeholder="e.g. 10"
                                        />
                                        {errors.class && <p className="mt-1 text-xs text-red-500">{errors.class.message}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Section</label>
                                        <input
                                            {...register('section')}
                                            className={clsx(
                                                "mt-1 block w-full rounded-md border text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors",
                                                errors.section ? "border-red-300 ring-red-100" : "border-gray-300 ring-teal-50"
                                            )}
                                            placeholder="e.g. C"
                                        />
                                        {errors.section && <p className="mt-1 text-xs text-red-500">{errors.section.message}</p>}
                                    </div>
                                </div>
                            </div>
                            <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 rounded-b-xl border-t border-gray-100">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex w-full justify-center rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 sm:ml-3 sm:w-auto transition-colors disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Linking...' : 'Link Child'}
                                </button>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="mt-3 inline-flex w-full justify-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto transition-colors"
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
