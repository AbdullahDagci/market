import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  transferKeys,
  storeRequestApi,
  transferOrderApi,
  shipmentApi,
  waybillApi,
  receiptApi,
  discrepancyApi,
} from '../api/transferApi';
import type {
  StoreRequestFilter,
  CreateStoreRequestRequest,
  UpdateStoreRequestRequest,
  ApproveStoreRequestRequest,
  TransferOrderFilter,
  CreateTransferOrderRequest,
  UpdateTransferOrderRequest,
  CreateShipmentRequest,
  WaybillFilter,
  CreateReceiptRequest,
  DiscrepancyFilter,
  CreateDiscrepancyActionRequest,
} from '../types/transfer';

// ─── Store Request Hooks ────────────────────────────────────────────
export function useStoreRequests(params: StoreRequestFilter) {
  return useQuery({
    queryKey: transferKeys.storeRequestList(params),
    queryFn: () => storeRequestApi.getAll(params),
  });
}

export function useStoreRequest(id: string) {
  return useQuery({
    queryKey: transferKeys.storeRequestDetail(id),
    queryFn: () => storeRequestApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateStoreRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStoreRequestRequest) => storeRequestApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.storeRequests() });
      toast.success('Mağaza talebi oluşturuldu');
    },
    onError: () => toast.error('Mağaza talebi oluşturulamadı'),
  });
}

export function useUpdateStoreRequest(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateStoreRequestRequest) => storeRequestApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.storeRequestDetail(id) });
      queryClient.invalidateQueries({ queryKey: transferKeys.storeRequests() });
      toast.success('Mağaza talebi güncellendi');
    },
    onError: () => toast.error('Mağaza talebi güncellenemedi'),
  });
}

export function useDeleteStoreRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => storeRequestApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.storeRequests() });
      toast.success('Mağaza talebi silindi');
    },
    onError: () => toast.error('Mağaza talebi silinemedi'),
  });
}

export function useApproveStoreRequest(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ApproveStoreRequestRequest) => storeRequestApi.approve(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.storeRequestDetail(id) });
      queryClient.invalidateQueries({ queryKey: transferKeys.storeRequests() });
      toast.success('Mağaza talebi onaylandı');
    },
    onError: () => toast.error('Mağaza talebi onaylanamadı'),
  });
}

export function useRejectStoreRequest(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => storeRequestApi.reject(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.storeRequestDetail(id) });
      queryClient.invalidateQueries({ queryKey: transferKeys.storeRequests() });
      toast.success('Mağaza talebi reddedildi');
    },
    onError: () => toast.error('Mağaza talebi reddedilemedi'),
  });
}

// ─── Transfer Order Hooks ───────────────────────────────────────────
export function useTransferOrders(params: TransferOrderFilter) {
  return useQuery({
    queryKey: transferKeys.orderList(params),
    queryFn: () => transferOrderApi.getAll(params),
  });
}

export function useTransferOrder(id: string) {
  return useQuery({
    queryKey: transferKeys.orderDetail(id),
    queryFn: () => transferOrderApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateTransferOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTransferOrderRequest) => transferOrderApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.orders() });
      toast.success('Transfer emri oluşturuldu');
    },
    onError: () => toast.error('Transfer emri oluşturulamadı'),
  });
}

export function useUpdateTransferOrder(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateTransferOrderRequest) => transferOrderApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.orderDetail(id) });
      queryClient.invalidateQueries({ queryKey: transferKeys.orders() });
      toast.success('Transfer emri güncellendi');
    },
    onError: () => toast.error('Transfer emri güncellenemedi'),
  });
}

export function useApproveTransferOrder(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => transferOrderApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.orderDetail(id) });
      queryClient.invalidateQueries({ queryKey: transferKeys.orders() });
      toast.success('Transfer emri onaylandı');
    },
    onError: () => toast.error('Transfer emri onaylanamadı'),
  });
}

export function useCancelTransferOrder(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => transferOrderApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.orderDetail(id) });
      queryClient.invalidateQueries({ queryKey: transferKeys.orders() });
      toast.success('Transfer emri iptal edildi');
    },
    onError: () => toast.error('Transfer emri iptal edilemedi'),
  });
}

// ─── Shipment Hooks ─────────────────────────────────────────────────
export function useCreateShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateShipmentRequest) => shipmentApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.orders() });
      queryClient.invalidateQueries({ queryKey: transferKeys.waybills() });
      toast.success('Sevkiyat oluşturuldu');
    },
    onError: () => toast.error('Sevkiyat oluşturulamadı'),
  });
}

// ─── Waybill Hooks ──────────────────────────────────────────────────
export function useWaybills(params: WaybillFilter) {
  return useQuery({
    queryKey: transferKeys.waybillList(params),
    queryFn: () => waybillApi.getAll(params),
  });
}

export function useWaybill(id: string) {
  return useQuery({
    queryKey: transferKeys.waybillDetail(id),
    queryFn: () => waybillApi.getById(id),
    enabled: !!id,
  });
}

// ─── Receipt Hooks ──────────────────────────────────────────────────
export function useCreateReceipt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateReceiptRequest) => receiptApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.orders() });
      queryClient.invalidateQueries({ queryKey: transferKeys.discrepancies() });
      toast.success('Teslim kaydı oluşturuldu');
    },
    onError: () => toast.error('Teslim kaydı oluşturulamadı'),
  });
}

// ─── Discrepancy Hooks ──────────────────────────────────────────────
export function useDiscrepancies(params: DiscrepancyFilter) {
  return useQuery({
    queryKey: transferKeys.discrepancyList(params),
    queryFn: () => discrepancyApi.getAll(params),
  });
}

export function useDiscrepancy(id: string) {
  return useQuery({
    queryKey: transferKeys.discrepancyDetail(id),
    queryFn: () => discrepancyApi.getById(id),
    enabled: !!id,
  });
}

export function useAddDiscrepancyAction(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDiscrepancyActionRequest) => discrepancyApi.addAction(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.discrepancyDetail(id) });
      toast.success('Aksiyon eklendi');
    },
    onError: () => toast.error('Aksiyon eklenemedi'),
  });
}

export function useCloseDiscrepancy(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => discrepancyApi.close(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.discrepancyDetail(id) });
      queryClient.invalidateQueries({ queryKey: transferKeys.discrepancies() });
      toast.success('Tutarsızlık kapatıldı');
    },
    onError: () => toast.error('Tutarsızlık kapatılamadı'),
  });
}
