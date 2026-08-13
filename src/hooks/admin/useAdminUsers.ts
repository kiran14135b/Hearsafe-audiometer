import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';

export function useAdminUsers() {
    return useQuery({
        queryKey: ['adminUsers'],
        queryFn: () => adminService.getUsers(),
        staleTime: 30_000,
    });
}

export function useUpdateUserStatusMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ userId, isApproved }: { userId: string, isApproved: boolean }) =>
            adminService.updateUserStatus(userId, isApproved),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
            toast.success('User status updated');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to update user status');
        }
    });
}
export function useInviteUserMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { full_name: string, email: string, role: string, school_id?: string }) =>
            adminService.inviteUser(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
            toast.success('User invited successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to invite user');
        }
    });
}
