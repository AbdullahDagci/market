import apiClient from '../../../lib/api/client';
import type { ApiResponse } from '../../../lib/api/types';
import type {
  ReportFilters,
  SalesReportSummary,
  StoreSalesRow,
  ProductSalesRow,
  CategorySalesRow,
  CashierPerformanceRow,
  PaymentMethodRow,
  HourlySalesRow,
  ProfitabilityRow,
  BundleSalesRow,
  InventoryReportSummary,
  StockStatusRow,
  StockValuationRow,
  StockAgingRow,
  AbcAnalysisRow,
  CriticalStockRow,
  ExpiryReportRow,
  TransitStockRow,
  InactiveStockRow,
  ConsignmentStockRow,
  ProcurementReportSummary,
  PurchaseOrderSummaryRow,
  SupplierPerformanceRow,
  SpendingAnalysisRow,
  TransferReportSummary,
  TransferSummaryRow,
  TransferDiscrepancyRow,
  StoreRequestFrequencyRow,
  WaybillReportRow,
  CardReportSummary,
  CardBalanceSummaryRow,
  CardMovementRow,
  ExpiringCardRow,
  CategoryUsageRow,
  WasteReportSummary,
  WasteSummaryRow,
  WasteByTypeRow,
  WasteRateRow,
  CountReportSummary,
  CountResultRow,
} from '../types/reports';

function unwrap<T>(res: unknown): T {
  const envelope = res as ApiResponse<T>;
  return envelope.data as T;
}

function buildParams(filters?: ReportFilters) {
  const params: Record<string, string> = {};
  if (filters?.startDate) params.startDate = filters.startDate;
  if (filters?.endDate) params.endDate = filters.endDate;
  if (filters?.storeId) params.storeId = filters.storeId;
  if (filters?.categoryId) params.categoryId = filters.categoryId;
  return params;
}

// ===================== Satış Raporları =====================
export const salesReportsApi = {
  getSummary: (filters?: ReportFilters) =>
    apiClient.get('/reports/sales/summary', { params: buildParams(filters) }).then((r) => unwrap<SalesReportSummary>(r)),
  getByStore: (filters?: ReportFilters) =>
    apiClient.get('/reports/sales/by-store', { params: buildParams(filters) }).then((r) => unwrap<StoreSalesRow[]>(r)),
  getByProduct: (filters?: ReportFilters) =>
    apiClient.get('/reports/sales/by-product', { params: buildParams(filters) }).then((r) => unwrap<ProductSalesRow[]>(r)),
  getByCategory: (filters?: ReportFilters) =>
    apiClient.get('/reports/sales/by-category', { params: buildParams(filters) }).then((r) => unwrap<CategorySalesRow[]>(r)),
  getByCashier: (filters?: ReportFilters) =>
    apiClient.get('/reports/sales/by-cashier', { params: buildParams(filters) }).then((r) => unwrap<CashierPerformanceRow[]>(r)),
  getByPaymentMethod: (filters?: ReportFilters) =>
    apiClient.get('/reports/sales/by-payment-method', { params: buildParams(filters) }).then((r) => unwrap<PaymentMethodRow[]>(r)),
  getHourly: (filters?: ReportFilters) =>
    apiClient.get('/reports/sales/hourly', { params: buildParams(filters) }).then((r) => unwrap<HourlySalesRow[]>(r)),
  getProfitability: (filters?: ReportFilters) =>
    apiClient.get('/reports/sales/profitability', { params: buildParams(filters) }).then((r) => unwrap<ProfitabilityRow[]>(r)),
  getBundles: (filters?: ReportFilters) =>
    apiClient.get('/reports/sales/bundles', { params: buildParams(filters) }).then((r) => unwrap<BundleSalesRow[]>(r)),
};

// ===================== Stok Raporları =====================
export const inventoryReportsApi = {
  getSummary: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/summary', { params: buildParams(filters) }).then((r) => unwrap<InventoryReportSummary>(r)),
  getStockStatus: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/stock-status', { params: buildParams(filters) }).then((r) => unwrap<StockStatusRow[]>(r)),
  getValuation: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/valuation', { params: buildParams(filters) }).then((r) => unwrap<StockValuationRow[]>(r)),
  getAging: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/aging', { params: buildParams(filters) }).then((r) => unwrap<StockAgingRow[]>(r)),
  getAbcAnalysis: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/abc-analysis', { params: buildParams(filters) }).then((r) => unwrap<AbcAnalysisRow[]>(r)),
  getCriticalStock: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/critical', { params: buildParams(filters) }).then((r) => unwrap<CriticalStockRow[]>(r)),
  getExpiryReport: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/expiry', { params: buildParams(filters) }).then((r) => unwrap<ExpiryReportRow[]>(r)),
  getTransitStock: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/transit', { params: buildParams(filters) }).then((r) => unwrap<TransitStockRow[]>(r)),
  getInactiveStock: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/inactive', { params: buildParams(filters) }).then((r) => unwrap<InactiveStockRow[]>(r)),
  getConsignment: (filters?: ReportFilters) =>
    apiClient.get('/reports/inventory/consignment', { params: buildParams(filters) }).then((r) => unwrap<ConsignmentStockRow[]>(r)),
};

// ===================== Satın Alma Raporları =====================
export const procurementReportsApi = {
  getSummary: (filters?: ReportFilters) =>
    apiClient.get('/reports/procurement/summary', { params: buildParams(filters) }).then((r) => unwrap<ProcurementReportSummary>(r)),
  getPurchaseOrders: (filters?: ReportFilters) =>
    apiClient.get('/reports/procurement/orders', { params: buildParams(filters) }).then((r) => unwrap<PurchaseOrderSummaryRow[]>(r)),
  getSupplierPerformance: (filters?: ReportFilters) =>
    apiClient.get('/reports/procurement/supplier-performance', { params: buildParams(filters) }).then((r) => unwrap<SupplierPerformanceRow[]>(r)),
  getSpendingAnalysis: (filters?: ReportFilters) =>
    apiClient.get('/reports/procurement/spending', { params: buildParams(filters) }).then((r) => unwrap<SpendingAnalysisRow[]>(r)),
};

// ===================== Transfer Raporları =====================
export const transferReportsApi = {
  getSummary: (filters?: ReportFilters) =>
    apiClient.get('/reports/transfers/summary', { params: buildParams(filters) }).then((r) => unwrap<TransferReportSummary>(r)),
  getTransfers: (filters?: ReportFilters) =>
    apiClient.get('/reports/transfers/list', { params: buildParams(filters) }).then((r) => unwrap<TransferSummaryRow[]>(r)),
  getDiscrepancies: (filters?: ReportFilters) =>
    apiClient.get('/reports/transfers/discrepancies', { params: buildParams(filters) }).then((r) => unwrap<TransferDiscrepancyRow[]>(r)),
  getRequestFrequency: (filters?: ReportFilters) =>
    apiClient.get('/reports/transfers/request-frequency', { params: buildParams(filters) }).then((r) => unwrap<StoreRequestFrequencyRow[]>(r)),
  getWaybills: (filters?: ReportFilters) =>
    apiClient.get('/reports/transfers/waybills', { params: buildParams(filters) }).then((r) => unwrap<WaybillReportRow[]>(r)),
};

// ===================== Kart Raporları =====================
export const cardReportsApi = {
  getSummary: (filters?: ReportFilters) =>
    apiClient.get('/reports/cards/summary', { params: buildParams(filters) }).then((r) => unwrap<CardReportSummary>(r)),
  getBalances: (filters?: ReportFilters) =>
    apiClient.get('/reports/cards/balances', { params: buildParams(filters) }).then((r) => unwrap<CardBalanceSummaryRow[]>(r)),
  getMovements: (filters?: ReportFilters) =>
    apiClient.get('/reports/cards/movements', { params: buildParams(filters) }).then((r) => unwrap<CardMovementRow[]>(r)),
  getExpiring: (filters?: ReportFilters) =>
    apiClient.get('/reports/cards/expiring', { params: buildParams(filters) }).then((r) => unwrap<ExpiringCardRow[]>(r)),
  getCategoryUsage: (filters?: ReportFilters) =>
    apiClient.get('/reports/cards/category-usage', { params: buildParams(filters) }).then((r) => unwrap<CategoryUsageRow[]>(r)),
};

// ===================== Fire Raporları =====================
export const wasteReportsApi = {
  getSummary: (filters?: ReportFilters) =>
    apiClient.get('/reports/waste/summary', { params: buildParams(filters) }).then((r) => unwrap<WasteReportSummary>(r)),
  getWasteList: (filters?: ReportFilters) =>
    apiClient.get('/reports/waste/list', { params: buildParams(filters) }).then((r) => unwrap<WasteSummaryRow[]>(r)),
  getByType: (filters?: ReportFilters) =>
    apiClient.get('/reports/waste/by-type', { params: buildParams(filters) }).then((r) => unwrap<WasteByTypeRow[]>(r)),
  getWasteRate: (filters?: ReportFilters) =>
    apiClient.get('/reports/waste/rate', { params: buildParams(filters) }).then((r) => unwrap<WasteRateRow[]>(r)),
};

// ===================== Sayım Raporları =====================
export const countReportsApi = {
  getSummary: (filters?: ReportFilters) =>
    apiClient.get('/reports/counts/summary', { params: buildParams(filters) }).then((r) => unwrap<CountReportSummary>(r)),
  getResults: (filters?: ReportFilters) =>
    apiClient.get('/reports/counts/results', { params: buildParams(filters) }).then((r) => unwrap<CountResultRow[]>(r)),
};
