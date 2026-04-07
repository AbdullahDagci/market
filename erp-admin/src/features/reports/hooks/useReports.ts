import { useQuery } from '@tanstack/react-query';
import type { ReportFilters } from '../types/reports';
import {
  salesReportsApi,
  inventoryReportsApi,
  procurementReportsApi,
  transferReportsApi,
  cardReportsApi,
  wasteReportsApi,
  countReportsApi,
} from '../api/reportsApi';

const STALE_TIME = 5 * 60 * 1000;

function filterKey(filters?: ReportFilters) {
  return filters ? [filters.startDate, filters.endDate, filters.storeId, filters.categoryId] : [];
}

// ===================== Satış =====================
export function useSalesSummary(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'sales', 'summary', ...filterKey(filters)],
    queryFn: () => salesReportsApi.getSummary(filters),
    staleTime: STALE_TIME,
  });
}

export function useSalesByStore(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'sales', 'by-store', ...filterKey(filters)],
    queryFn: () => salesReportsApi.getByStore(filters),
    staleTime: STALE_TIME,
  });
}

export function useSalesByProduct(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'sales', 'by-product', ...filterKey(filters)],
    queryFn: () => salesReportsApi.getByProduct(filters),
    staleTime: STALE_TIME,
  });
}

export function useSalesByCategory(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'sales', 'by-category', ...filterKey(filters)],
    queryFn: () => salesReportsApi.getByCategory(filters),
    staleTime: STALE_TIME,
  });
}

export function useSalesByCashier(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'sales', 'by-cashier', ...filterKey(filters)],
    queryFn: () => salesReportsApi.getByCashier(filters),
    staleTime: STALE_TIME,
  });
}

export function useSalesByPaymentMethod(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'sales', 'by-payment-method', ...filterKey(filters)],
    queryFn: () => salesReportsApi.getByPaymentMethod(filters),
    staleTime: STALE_TIME,
  });
}

export function useHourlySalesReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'sales', 'hourly', ...filterKey(filters)],
    queryFn: () => salesReportsApi.getHourly(filters),
    staleTime: STALE_TIME,
  });
}

export function useProfitabilityReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'sales', 'profitability', ...filterKey(filters)],
    queryFn: () => salesReportsApi.getProfitability(filters),
    staleTime: STALE_TIME,
  });
}

export function useBundleSalesReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'sales', 'bundles', ...filterKey(filters)],
    queryFn: () => salesReportsApi.getBundles(filters),
    staleTime: STALE_TIME,
  });
}

// ===================== Stok =====================
export function useInventorySummary(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'summary', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getSummary(filters),
    staleTime: STALE_TIME,
  });
}

export function useStockStatus(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'stock-status', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getStockStatus(filters),
    staleTime: STALE_TIME,
  });
}

export function useStockValuation(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'valuation', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getValuation(filters),
    staleTime: STALE_TIME,
  });
}

export function useStockAging(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'aging', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getAging(filters),
    staleTime: STALE_TIME,
  });
}

export function useAbcAnalysis(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'abc', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getAbcAnalysis(filters),
    staleTime: STALE_TIME,
  });
}

export function useCriticalStockReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'critical', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getCriticalStock(filters),
    staleTime: STALE_TIME,
  });
}

export function useExpiryReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'expiry', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getExpiryReport(filters),
    staleTime: STALE_TIME,
  });
}

export function useTransitStockReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'transit', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getTransitStock(filters),
    staleTime: STALE_TIME,
  });
}

export function useInactiveStockReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'inactive', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getInactiveStock(filters),
    staleTime: STALE_TIME,
  });
}

export function useConsignmentReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'inventory', 'consignment', ...filterKey(filters)],
    queryFn: () => inventoryReportsApi.getConsignment(filters),
    staleTime: STALE_TIME,
  });
}

// ===================== Satın Alma =====================
export function useProcurementSummary(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'procurement', 'summary', ...filterKey(filters)],
    queryFn: () => procurementReportsApi.getSummary(filters),
    staleTime: STALE_TIME,
  });
}

export function usePurchaseOrderReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'procurement', 'orders', ...filterKey(filters)],
    queryFn: () => procurementReportsApi.getPurchaseOrders(filters),
    staleTime: STALE_TIME,
  });
}

export function useSupplierPerformance(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'procurement', 'supplier-performance', ...filterKey(filters)],
    queryFn: () => procurementReportsApi.getSupplierPerformance(filters),
    staleTime: STALE_TIME,
  });
}

export function useSpendingAnalysis(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'procurement', 'spending', ...filterKey(filters)],
    queryFn: () => procurementReportsApi.getSpendingAnalysis(filters),
    staleTime: STALE_TIME,
  });
}

// ===================== Transfer =====================
export function useTransferSummary(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'transfers', 'summary', ...filterKey(filters)],
    queryFn: () => transferReportsApi.getSummary(filters),
    staleTime: STALE_TIME,
  });
}

export function useTransferReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'transfers', 'list', ...filterKey(filters)],
    queryFn: () => transferReportsApi.getTransfers(filters),
    staleTime: STALE_TIME,
  });
}

export function useTransferDiscrepancies(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'transfers', 'discrepancies', ...filterKey(filters)],
    queryFn: () => transferReportsApi.getDiscrepancies(filters),
    staleTime: STALE_TIME,
  });
}

export function useStoreRequestFrequency(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'transfers', 'request-frequency', ...filterKey(filters)],
    queryFn: () => transferReportsApi.getRequestFrequency(filters),
    staleTime: STALE_TIME,
  });
}

export function useWaybillReport(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'transfers', 'waybills', ...filterKey(filters)],
    queryFn: () => transferReportsApi.getWaybills(filters),
    staleTime: STALE_TIME,
  });
}

// ===================== Kart =====================
export function useCardSummary(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'cards', 'summary', ...filterKey(filters)],
    queryFn: () => cardReportsApi.getSummary(filters),
    staleTime: STALE_TIME,
  });
}

export function useCardBalances(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'cards', 'balances', ...filterKey(filters)],
    queryFn: () => cardReportsApi.getBalances(filters),
    staleTime: STALE_TIME,
  });
}

export function useCardMovements(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'cards', 'movements', ...filterKey(filters)],
    queryFn: () => cardReportsApi.getMovements(filters),
    staleTime: STALE_TIME,
  });
}

export function useExpiringCards(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'cards', 'expiring', ...filterKey(filters)],
    queryFn: () => cardReportsApi.getExpiring(filters),
    staleTime: STALE_TIME,
  });
}

export function useCategoryUsage(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'cards', 'category-usage', ...filterKey(filters)],
    queryFn: () => cardReportsApi.getCategoryUsage(filters),
    staleTime: STALE_TIME,
  });
}

// ===================== Fire =====================
export function useWasteSummary(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'waste', 'summary', ...filterKey(filters)],
    queryFn: () => wasteReportsApi.getSummary(filters),
    staleTime: STALE_TIME,
  });
}

export function useWasteList(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'waste', 'list', ...filterKey(filters)],
    queryFn: () => wasteReportsApi.getWasteList(filters),
    staleTime: STALE_TIME,
  });
}

export function useWasteByType(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'waste', 'by-type', ...filterKey(filters)],
    queryFn: () => wasteReportsApi.getByType(filters),
    staleTime: STALE_TIME,
  });
}

export function useWasteRate(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'waste', 'rate', ...filterKey(filters)],
    queryFn: () => wasteReportsApi.getWasteRate(filters),
    staleTime: STALE_TIME,
  });
}

// ===================== Sayım =====================
export function useCountSummary(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'counts', 'summary', ...filterKey(filters)],
    queryFn: () => countReportsApi.getSummary(filters),
    staleTime: STALE_TIME,
  });
}

export function useCountResults(filters?: ReportFilters) {
  return useQuery({
    queryKey: ['reports', 'counts', 'results', ...filterKey(filters)],
    queryFn: () => countReportsApi.getResults(filters),
    staleTime: STALE_TIME,
  });
}
