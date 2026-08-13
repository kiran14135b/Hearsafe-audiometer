import { useQuery } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';

export function useAdminAnalytics() {
    const kpis = useQuery({
        queryKey: ['adminAnalyticsKPIs'],
        queryFn: () => adminService.getAnalyticsKPIs(),
        staleTime: 5 * 60 * 1000,
    });

    const trends = useQuery({
        queryKey: ['adminAnalyticsTrends'],
        queryFn: () => adminService.getMonthlyTrends(),
        staleTime: 5 * 60 * 1000,
    });

    const compliance = useQuery({
        queryKey: ['adminAnalyticsCompliance'],
        queryFn: () => adminService.getComplianceRanks(),
        staleTime: 5 * 60 * 1000,
    });

    const financials = useQuery({
        queryKey: ['adminAnalyticsFinancials'],
        queryFn: () => adminService.getFinancialData(),
        staleTime: 5 * 60 * 1000,
    });

    return {
        kpis: kpis.data || [],
        trends: trends.data || [],
        compliance: compliance.data || [],
        financials: financials.data || [],
        isLoading: kpis.isLoading || trends.isLoading || compliance.isLoading || financials.isLoading,
        isError: kpis.isError || trends.isError || compliance.isError || financials.isError,
    };
}
