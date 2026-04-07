import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  procurementKeys,
  purchaseRequestApi,
  rfqApi,
  contractApi,
  purchaseOrderApi,
  goodsReceiptApi,
} from '../api/procurementApi';
import type {
  PurchaseRequestFilter,
  CreatePurchaseRequestRequest,
  UpdatePurchaseRequestRequest,
  RfqFilter,
  CreateRfqRequest,
  SubmitQuoteRequest,
  ContractFilter,
  CreateContractRequest,
  UpdateContractRequest,
  PurchaseOrderFilter,
  CreatePurchaseOrderRequest,
  UpdatePurchaseOrderRequest,
  GoodsReceiptFilter,
  CreateGoodsReceiptRequest,
} from '../types/procurement';

// ─── Satın Alma Talepleri ───────────────────────────────────────────
export function usePurchaseRequests(params: PurchaseRequestFilter) {
  return useQuery({
    queryKey: procurementKeys.requestList(params),
    queryFn: () => purchaseRequestApi.getAll(params),
  });
}

export function usePurchaseRequest(id: string) {
  return useQuery({
    queryKey: procurementKeys.requestDetail(id),
    queryFn: () => purchaseRequestApi.getById(id),
    enabled: !!id,
  });
}

export function useCreatePurchaseRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePurchaseRequestRequest) => purchaseRequestApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.requests() });
      toast.success('Satın alma talebi oluşturuldu');
    },
    onError: () => toast.error('Talep oluşturulamadı'),
  });
}

export function useUpdatePurchaseRequest(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdatePurchaseRequestRequest) => purchaseRequestApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.requestDetail(id) });
      qc.invalidateQueries({ queryKey: procurementKeys.requests() });
      toast.success('Talep güncellendi');
    },
    onError: () => toast.error('Talep güncellenemedi'),
  });
}

export function useDeletePurchaseRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => purchaseRequestApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.requests() });
      toast.success('Talep silindi');
    },
    onError: () => toast.error('Talep silinemedi'),
  });
}

export function useSubmitPurchaseRequest(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => purchaseRequestApi.submit(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.requestDetail(id) });
      qc.invalidateQueries({ queryKey: procurementKeys.requests() });
      toast.success('Talep gönderildi');
    },
    onError: () => toast.error('Talep gönderilemedi'),
  });
}

export function useApprovePurchaseRequest(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => purchaseRequestApi.approve(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.requestDetail(id) });
      qc.invalidateQueries({ queryKey: procurementKeys.requests() });
      toast.success('Talep onaylandı');
    },
    onError: () => toast.error('Talep onaylanamadı'),
  });
}

export function useRejectPurchaseRequest(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => purchaseRequestApi.reject(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.requestDetail(id) });
      qc.invalidateQueries({ queryKey: procurementKeys.requests() });
      toast.success('Talep reddedildi');
    },
    onError: () => toast.error('Talep reddedilemedi'),
  });
}

// ─── RFQ ────────────────────────────────────────────────────────────
export function useRfqs(params: RfqFilter) {
  return useQuery({
    queryKey: procurementKeys.rfqList(params),
    queryFn: () => rfqApi.getAll(params),
  });
}

export function useRfq(id: string) {
  return useQuery({
    queryKey: procurementKeys.rfqDetail(id),
    queryFn: () => rfqApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateRfq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRfqRequest) => rfqApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.rfqs() });
      toast.success('Teklif talebi oluşturuldu');
    },
    onError: () => toast.error('Teklif talebi oluşturulamadı'),
  });
}

export function useSubmitQuote(rfqId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SubmitQuoteRequest) => rfqApi.submitQuote(rfqId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.rfqDetail(rfqId) });
      toast.success('Teklif kaydedildi');
    },
    onError: () => toast.error('Teklif kaydedilemedi'),
  });
}

export function useConvertRfqToPo(rfqId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (selectedSupplierId: string) => rfqApi.convertToPo(rfqId, selectedSupplierId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.rfqs() });
      qc.invalidateQueries({ queryKey: procurementKeys.orders() });
      toast.success('RFQ sipariş olarak dönüştürüldü');
    },
    onError: () => toast.error('Dönüştürme başarısız'),
  });
}

// ─── Sözleşmeler ────────────────────────────────────────────────────
export function useContracts(params: ContractFilter) {
  return useQuery({
    queryKey: procurementKeys.contractList(params),
    queryFn: () => contractApi.getAll(params),
  });
}

export function useContract(id: string) {
  return useQuery({
    queryKey: procurementKeys.contractDetail(id),
    queryFn: () => contractApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateContract() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateContractRequest) => contractApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.contracts() });
      toast.success('Sözleşme oluşturuldu');
    },
    onError: () => toast.error('Sözleşme oluşturulamadı'),
  });
}

export function useUpdateContract(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateContractRequest) => contractApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.contractDetail(id) });
      qc.invalidateQueries({ queryKey: procurementKeys.contracts() });
      toast.success('Sözleşme güncellendi');
    },
    onError: () => toast.error('Sözleşme güncellenemedi'),
  });
}

export function useCancelContract(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => contractApi.cancel(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.contractDetail(id) });
      qc.invalidateQueries({ queryKey: procurementKeys.contracts() });
      toast.success('Sözleşme iptal edildi');
    },
    onError: () => toast.error('Sözleşme iptal edilemedi'),
  });
}

// ─── Satın Alma Siparişleri ─────────────────────────────────────────
export function usePurchaseOrders(params: PurchaseOrderFilter) {
  return useQuery({
    queryKey: procurementKeys.orderList(params),
    queryFn: () => purchaseOrderApi.getAll(params),
  });
}

export function usePurchaseOrder(id: string) {
  return useQuery({
    queryKey: procurementKeys.orderDetail(id),
    queryFn: () => purchaseOrderApi.getById(id),
    enabled: !!id,
  });
}

export function useCreatePurchaseOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePurchaseOrderRequest) => purchaseOrderApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.orders() });
      toast.success('Satın alma siparişi oluşturuldu');
    },
    onError: () => toast.error('Sipariş oluşturulamadı'),
  });
}

export function useUpdatePurchaseOrder(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdatePurchaseOrderRequest) => purchaseOrderApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.orderDetail(id) });
      qc.invalidateQueries({ queryKey: procurementKeys.orders() });
      toast.success('Sipariş güncellendi');
    },
    onError: () => toast.error('Sipariş güncellenemedi'),
  });
}

export function useApprovePurchaseOrder(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => purchaseOrderApi.approve(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.orderDetail(id) });
      qc.invalidateQueries({ queryKey: procurementKeys.orders() });
      toast.success('Sipariş onaylandı');
    },
    onError: () => toast.error('Sipariş onaylanamadı'),
  });
}

export function useCancelPurchaseOrder(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => purchaseOrderApi.cancel(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.orderDetail(id) });
      qc.invalidateQueries({ queryKey: procurementKeys.orders() });
      toast.success('Sipariş iptal edildi');
    },
    onError: () => toast.error('Sipariş iptal edilemedi'),
  });
}

// ─── Mal Kabul ──────────────────────────────────────────────────────
export function useGoodsReceipts(params: GoodsReceiptFilter) {
  return useQuery({
    queryKey: procurementKeys.receiptList(params),
    queryFn: () => goodsReceiptApi.getAll(params),
  });
}

export function useGoodsReceipt(id: string) {
  return useQuery({
    queryKey: procurementKeys.receiptDetail(id),
    queryFn: () => goodsReceiptApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateGoodsReceipt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ poId, data }: { poId: string; data: CreateGoodsReceiptRequest }) =>
      goodsReceiptApi.create(poId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: procurementKeys.receipts() });
      qc.invalidateQueries({ queryKey: procurementKeys.orders() });
      toast.success('Mal kabul kaydedildi');
    },
    onError: () => toast.error('Mal kabul kaydedilemedi'),
  });
}
