import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged, toSelectOptions } from '../../../lib/api/helpers';
import type {
  StockBalanceDto,
  StockBalanceFilter,
  MovementDto,
  MovementFilter,
  LotDto,
  LotFilter,
  TransitStockDto,
  TransitFilter,
  ConsignmentStockDto,
  ConsignmentFilter,
  StockAlertDto,
  AlertFilter,
  ReorderSuggestionDto,
  ReorderFilter,
  StockValuationDto,
  ValuationFilter,
  ValuationSummary,
  StockAgingDto,
  AgingFilter,
  CriticalStockFilter,
  InternalTransferRequest,
  OpeningStockRequest,
  MarkAlertsReadRequest,
  ConvertToRequestPayload,
} from '../types/inventory';

export const inventoryKeys = {
  all: ['inventory'] as const,
  balance: () => [...inventoryKeys.all, 'balance'] as const,
  balanceList: (params: StockBalanceFilter) => [...inventoryKeys.balance(), params] as const,
  movements: () => [...inventoryKeys.all, 'movements'] as const,
  movementList: (params: MovementFilter) => [...inventoryKeys.movements(), params] as const,
  critical: () => [...inventoryKeys.all, 'critical'] as const,
  criticalList: (params: CriticalStockFilter) => [...inventoryKeys.critical(), params] as const,
  lots: () => [...inventoryKeys.all, 'lots'] as const,
  lotList: (params: LotFilter) => [...inventoryKeys.lots(), params] as const,
  transit: () => [...inventoryKeys.all, 'transit'] as const,
  transitList: (params: TransitFilter) => [...inventoryKeys.transit(), params] as const,
  consignment: () => [...inventoryKeys.all, 'consignment'] as const,
  consignmentList: (params: ConsignmentFilter) => [...inventoryKeys.consignment(), params] as const,
  alerts: () => [...inventoryKeys.all, 'alerts'] as const,
  alertList: (params: AlertFilter) => [...inventoryKeys.alerts(), params] as const,
  reorder: () => [...inventoryKeys.all, 'reorder'] as const,
  reorderList: (params: ReorderFilter) => [...inventoryKeys.reorder(), params] as const,
  valuation: () => [...inventoryKeys.all, 'valuation'] as const,
  valuationList: (params: ValuationFilter) => [...inventoryKeys.valuation(), params] as const,
  valuationSummary: (params: ValuationFilter) => [...inventoryKeys.valuation(), 'summary', params] as const,
  aging: () => [...inventoryKeys.all, 'aging'] as const,
  agingList: (params: AgingFilter) => [...inventoryKeys.aging(), params] as const,
};

export const inventoryApi = {
  // Stock Balance
  getBalance: (params: StockBalanceFilter) =>
    apiClient.get('/inventory/balances', { params }).then((res) => unwrapPaged<StockBalanceDto>(res)),

  // Movement History
  getMovements: (params: MovementFilter) =>
    apiClient.get('/inventory/movements', { params }).then((res) => unwrapPaged<MovementDto>(res)),

  // Critical Stock (reorder point altı)
  getCriticalStock: (params: CriticalStockFilter) =>
    apiClient.get('/inventory/balances', { params: { ...params, status: 'critical' } }).then((res) => unwrapPaged<StockBalanceDto>(res)),

  // Lot Tracking
  getLots: (params: LotFilter) =>
    apiClient.get('/inventory/lots', { params }).then((res) => unwrapPaged<LotDto>(res)),

  // Transit Stock
  getTransitStock: (params: TransitFilter) =>
    apiClient.get('/inventory/transit', { params }).then((res) => unwrapPaged<TransitStockDto>(res)),

  // Consignment Stock
  getConsignmentStock: (params: ConsignmentFilter) =>
    apiClient.get('/inventory/consignment', { params }).then((res) => unwrapPaged<ConsignmentStockDto>(res)),

  // Internal Transfer
  createInternalTransfer: (data: InternalTransferRequest) =>
    apiClient.post('/inventory/internal-transfers', data).then((res) => unwrap<{ id: string }>(res)),

  // Reorder Suggestions
  getReorderSuggestions: (params: ReorderFilter) =>
    apiClient.get('/inventory/reorder-suggestions', { params }).then((res) => unwrapPaged<ReorderSuggestionDto>(res)),

  convertToRequest: (data: ConvertToRequestPayload) =>
    apiClient.post('/inventory/reorder-suggestions/convert', data).then((res) => unwrap<{ requestId: string }>(res)),

  // Stock Alerts
  getAlerts: (params: AlertFilter) =>
    apiClient.get('/inventory/alerts', { params }).then((res) => unwrapPaged<StockAlertDto>(res)),

  markAlertsRead: (data: MarkAlertsReadRequest) =>
    apiClient.put('/inventory/alerts/mark-read', data).then((res) => unwrap<void>(res)),

  // Opening Stock
  createOpeningStock: (data: OpeningStockRequest) =>
    apiClient.post('/inventory/opening-stock', data).then((res) => unwrap<void>(res)),

  // Stock Valuation
  getValuation: (params: ValuationFilter) =>
    apiClient.get('/inventory/valuation', { params }).then((res) => unwrapPaged<StockValuationDto>(res)),

  getValuationSummary: (params: Omit<ValuationFilter, 'pageNumber' | 'pageSize' | 'sortField' | 'sortDirection'>) =>
    apiClient.get('/inventory/valuation/summary', { params }).then((res) => unwrap<ValuationSummary>(res)),

  // Stock Aging
  getAging: (params: AgingFilter) =>
    apiClient.get('/inventory/aging', { params }).then((res) => unwrapPaged<StockAgingDto>(res)),

  // Lookup helpers
  searchProducts: (search: string) =>
    apiClient.get('/products', { params: { search, pageSize: 20 } }).then((res) => {
      const paged = unwrapPaged<{ id: string; name: string; sku: string }>(res);
      return paged.items.map((p) => ({ value: p.id, label: `${p.sku} - ${p.name}` }));
    }),

  searchLocations: (search: string) =>
    apiClient.get('/locations', { params: { search, pageSize: 20 } }).then((res) => {
      const paged = unwrapPaged<{ id: string; name: string }>(res);
      return paged.items.map((l) => ({ value: l.id, label: l.name }));
    }),

  searchSuppliers: (search: string) =>
    apiClient.get('/suppliers', { params: { search, pageSize: 20 } }).then((res) => {
      const paged = unwrapPaged<{ id: string; name: string }>(res);
      return paged.items.map((s) => ({ value: s.id, label: s.name }));
    }),

  searchCategories: (search: string) =>
    apiClient.get('/categories', { params: { search, pageSize: 20 } }).then((res) => {
      const paged = unwrapPaged<{ id: string; name: string }>(res);
      return paged.items.map((c) => ({ value: c.id, label: c.name }));
    }),
};
