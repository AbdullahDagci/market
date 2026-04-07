import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboardApi';

export function useDashboardKPIs() {
  return useQuery({
    queryKey: ['dashboard', 'kpis'],
    queryFn: () => dashboardApi.getKPIs(),
    staleTime: 60 * 1000,
  });
}

export function useSalesTrend(days?: number) {
  return useQuery({
    queryKey: ['dashboard', 'sales-trend', days],
    queryFn: () => dashboardApi.getSalesTrend(days),
    staleTime: 5 * 60 * 1000,
  });
}

export function useHourlySales() {
  return useQuery({
    queryKey: ['dashboard', 'hourly-sales'],
    queryFn: () => dashboardApi.getHourlySales(),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePaymentDistribution() {
  return useQuery({
    queryKey: ['dashboard', 'payment-distribution'],
    queryFn: () => dashboardApi.getPaymentDistribution(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCategorySales() {
  return useQuery({
    queryKey: ['dashboard', 'category-sales'],
    queryFn: () => dashboardApi.getCategorySales(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useRecentSales() {
  return useQuery({
    queryKey: ['dashboard', 'recent-sales'],
    queryFn: () => dashboardApi.getRecentSales(),
    staleTime: 60 * 1000,
  });
}

export function useCriticalAlerts() {
  return useQuery({
    queryKey: ['dashboard', 'critical-alerts'],
    queryFn: () => dashboardApi.getCriticalAlerts(),
    staleTime: 60 * 1000,
  });
}

export function useExpiringProducts() {
  return useQuery({
    queryKey: ['dashboard', 'expiring-products'],
    queryFn: () => dashboardApi.getExpiringProducts(),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePendingRequests() {
  return useQuery({
    queryKey: ['dashboard', 'pending-requests'],
    queryFn: () => dashboardApi.getPendingRequests(),
    staleTime: 60 * 1000,
  });
}
