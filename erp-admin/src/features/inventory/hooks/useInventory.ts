import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { inventoryApi, inventoryKeys } from '../api/inventoryApi';
import type {
  StockBalanceFilter,
  MovementFilter,
  CriticalStockFilter,
  LotFilter,
  TransitFilter,
  ConsignmentFilter,
  AlertFilter,
  ReorderFilter,
  ValuationFilter,
  AgingFilter,
  InternalTransferRequest,
  OpeningStockRequest,
  MarkAlertsReadRequest,
  ConvertToRequestPayload,
} from '../types/inventory';

// Stock Balance
export function useStockBalance(params: StockBalanceFilter) {
  return useQuery({
    queryKey: inventoryKeys.balanceList(params),
    queryFn: () => inventoryApi.getBalance(params),
  });
}

// Movement History
export function useMovementHistory(params: MovementFilter) {
  return useQuery({
    queryKey: inventoryKeys.movementList(params),
    queryFn: () => inventoryApi.getMovements(params),
  });
}

// Critical Stock
export function useCriticalStock(params: CriticalStockFilter) {
  return useQuery({
    queryKey: inventoryKeys.criticalList(params),
    queryFn: () => inventoryApi.getCriticalStock(params),
  });
}

// Lot Tracking
export function useLots(params: LotFilter) {
  return useQuery({
    queryKey: inventoryKeys.lotList(params),
    queryFn: () => inventoryApi.getLots(params),
  });
}

// Transit Stock
export function useTransitStock(params: TransitFilter) {
  return useQuery({
    queryKey: inventoryKeys.transitList(params),
    queryFn: () => inventoryApi.getTransitStock(params),
  });
}

// Consignment Stock
export function useConsignmentStock(params: ConsignmentFilter) {
  return useQuery({
    queryKey: inventoryKeys.consignmentList(params),
    queryFn: () => inventoryApi.getConsignmentStock(params),
  });
}

// Internal Transfer
export function useCreateInternalTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: InternalTransferRequest) => inventoryApi.createInternalTransfer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.balance() });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.transit() });
      toast.success('İç transfer oluşturuldu');
    },
    onError: () => toast.error('İç transfer oluşturulamadı'),
  });
}

// Reorder Suggestions
export function useReorderSuggestions(params: ReorderFilter) {
  return useQuery({
    queryKey: inventoryKeys.reorderList(params),
    queryFn: () => inventoryApi.getReorderSuggestions(params),
  });
}

export function useConvertToRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ConvertToRequestPayload) => inventoryApi.convertToRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.reorder() });
      toast.success('Satın alma talebi oluşturuldu');
    },
    onError: () => toast.error('Talep oluşturulamadı'),
  });
}

// Stock Alerts
export function useStockAlerts(params: AlertFilter) {
  return useQuery({
    queryKey: inventoryKeys.alertList(params),
    queryFn: () => inventoryApi.getAlerts(params),
  });
}

export function useMarkAlertsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: MarkAlertsReadRequest) => inventoryApi.markAlertsRead(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.alerts() });
      toast.success('Uyarılar okundu olarak işaretlendi');
    },
    onError: () => toast.error('İşlem başarısız'),
  });
}

// Opening Stock
export function useCreateOpeningBalance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: OpeningStockRequest) => inventoryApi.createOpeningStock(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.balance() });
      toast.success('Açılış bakiyesi kaydedildi');
    },
    onError: () => toast.error('Açılış bakiyesi kaydedilemedi'),
  });
}

// Stock Valuation
export function useStockValuation(params: ValuationFilter) {
  return useQuery({
    queryKey: inventoryKeys.valuationList(params),
    queryFn: () => inventoryApi.getValuation(params),
  });
}

export function useValuationSummary(params: Omit<ValuationFilter, 'pageNumber' | 'pageSize' | 'sortField' | 'sortDirection'>) {
  return useQuery({
    queryKey: inventoryKeys.valuationSummary(params as ValuationFilter),
    queryFn: () => inventoryApi.getValuationSummary(params),
  });
}

// Stock Aging
export function useStockAging(params: AgingFilter) {
  return useQuery({
    queryKey: inventoryKeys.agingList(params),
    queryFn: () => inventoryApi.getAging(params),
  });
}
