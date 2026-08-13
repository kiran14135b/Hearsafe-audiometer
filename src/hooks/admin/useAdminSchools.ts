import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService, type AdminSchool } from '../../services/adminService';
import { useSupabaseRealtime } from '../useSupabaseRealtime';

export type { AdminSchool };

export function useAdminSchools() {
    useSupabaseRealtime('schools', [['adminSchools']]);

    return useQuery({
        queryKey: ['adminSchools'],
        queryFn: () => adminService.getAdminSchools(),
        staleTime: 30 * 1000,
    });
}

export function useAdminSchoolMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ schoolId, isActive }: { schoolId: string; isActive: boolean }) => 
            adminService.updateSchoolStatus(schoolId, isActive),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminSchools'] });
        },
    });
}

export function useRegisterSchoolMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (school: { name: string; city: string; contactName: string; contactEmail: string; contactPhone: string }) =>
            adminService.registerSchool(school),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminSchools'] });
            queryClient.invalidateQueries({ queryKey: ['adminStats'] });
        },
    });
}
