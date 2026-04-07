import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  PurchaseRequestDto,
  CreatePurchaseRequestRequest,
  UpdatePurchaseRequestRequest,
  PurchaseRequestFilter,
  RfqDto,
  CreateRfqRequest,
  SubmitQuoteRequest,
  RfqFilter,
  ContractDto,
  CreateContractRequest,
  UpdateContractRequest,
  ContractFilter,
  PurchaseOrderDto,
  CreatePurchaseOrderRequest,
  UpdatePurchaseOrderRequest,
  PurchaseOrderFilter,
  GoodsReceiptDto,
  CreateGoodsReceiptRequest,
  GoodsReceiptFilter,
} from '../types/procurement';

// ─── Query Keys ─────────────────────────────────────────────────────
export const procurementKeys = {
  all: ['procurement'] as const,
  // Purchase Requests
  requests: () => [...procurementKeys.all, 'requests'] as const,
  requestList: (params: PurchaseRequestFilter) => [...procurementKeys.requests(), 'list', params] as const,
  requestDetail: (id: string) => [...procurementKeys.requests(), 'detail', id] as const,
  // RFQ
  rfqs: () => [...procurementKeys.all, 'rfqs'] as const,
  rfqList: (params: RfqFilter) => [...procurementKeys.rfqs(), 'list', params] as const,
  rfqDetail: (id: string) => [...procurementKeys.rfqs(), 'detail', id] as const,
  // Contracts
  contracts: () => [...procurementKeys.all, 'contracts'] as const,
  contractList: (params: ContractFilter) => [...procurementKeys.contracts(), 'list', params] as const,
  contractDetail: (id: string) => [...procurementKeys.contracts(), 'detail', id] as const,
  // Purchase Orders
  orders: () => [...procurementKeys.all, 'orders'] as const,
  orderList: (params: PurchaseOrderFilter) => [...procurementKeys.orders(), 'list', params] as const,
  orderDetail: (id: string) => [...procurementKeys.orders(), 'detail', id] as const,
  // Goods Receipts
  receipts: () => [...procurementKeys.all, 'receipts'] as const,
  receiptList: (params: GoodsReceiptFilter) => [...procurementKeys.receipts(), 'list', params] as const,
  receiptDetail: (id: string) => [...procurementKeys.receipts(), 'detail', id] as const,
};

// ─── Purchase Request API ───────────────────────────────────────────
export const purchaseRequestApi = {
  getAll: (params: PurchaseRequestFilter) =>
    apiClient.get('/purchase-requests', { params }).then((res) => unwrapPaged<PurchaseRequestDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/purchase-requests/${id}`).then((res) => unwrap<PurchaseRequestDto>(res)),

  create: (data: CreatePurchaseRequestRequest) =>
    apiClient.post('/purchase-requests', data).then((res) => unwrap<PurchaseRequestDto>(res)),

  update: (id: string, data: UpdatePurchaseRequestRequest) =>
    apiClient.put(`/purchase-requests/${id}`, data).then((res) => unwrap<PurchaseRequestDto>(res)),

  delete: (id: string) => apiClient.delete(`/purchase-requests/${id}`),

  submit: (id: string) =>
    apiClient.put(`/purchase-requests/${id}/submit`).then((res) => unwrap<PurchaseRequestDto>(res)),

  approve: (id: string) =>
    apiClient.put(`/purchase-requests/${id}/approve`).then((res) => unwrap<PurchaseRequestDto>(res)),

  reject: (id: string, reason: string) =>
    apiClient.put(`/purchase-requests/${id}/reject`, { reason }).then((res) => unwrap<PurchaseRequestDto>(res)),
};

// ─── RFQ API ────────────────────────────────────────────────────────
export const rfqApi = {
  getAll: (params: RfqFilter) =>
    apiClient.get('/rfqs', { params }).then((res) => unwrapPaged<RfqDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/rfqs/${id}`).then((res) => unwrap<RfqDto>(res)),

  create: (data: CreateRfqRequest) =>
    apiClient.post('/rfqs', data).then((res) => unwrap<RfqDto>(res)),

  submitQuote: (id: string, data: SubmitQuoteRequest) =>
    apiClient.put(`/rfqs/${id}/quotes`, data).then((res) => unwrap<RfqDto>(res)),

  convertToPo: (id: string, selectedSupplierId: string) =>
    apiClient.post(`/rfqs/${id}/convert-to-po`, { selectedSupplierId }).then((res) => unwrap<any>(res)),

  close: (id: string) =>
    apiClient.put(`/rfqs/${id}/close`).then((res) => unwrap<RfqDto>(res)),
};

// ─── Contract API ───────────────────────────────────────────────────
export const contractApi = {
  getAll: (params: ContractFilter) =>
    apiClient.get('/purchase-contracts', { params }).then((res) => unwrapPaged<ContractDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/purchase-contracts/${id}`).then((res) => unwrap<ContractDto>(res)),

  create: (data: CreateContractRequest) =>
    apiClient.post('/purchase-contracts', data).then((res) => unwrap<ContractDto>(res)),

  update: (id: string, data: UpdateContractRequest) =>
    apiClient.put(`/purchase-contracts/${id}`, data).then((res) => unwrap<ContractDto>(res)),

  cancel: (id: string) =>
    apiClient.put(`/purchase-contracts/${id}/cancel`).then((res) => unwrap<ContractDto>(res)),
};

// ─── Purchase Order API ─────────────────────────────────────────────
export const purchaseOrderApi = {
  getAll: (params: PurchaseOrderFilter) =>
    apiClient.get('/purchase-orders', { params }).then((res) => unwrapPaged<PurchaseOrderDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/purchase-orders/${id}`).then((res) => unwrap<PurchaseOrderDto>(res)),

  create: (data: CreatePurchaseOrderRequest) =>
    apiClient.post('/purchase-orders', data).then((res) => unwrap<PurchaseOrderDto>(res)),

  update: (id: string, data: UpdatePurchaseOrderRequest) =>
    apiClient.put(`/purchase-orders/${id}`, data).then((res) => unwrap<PurchaseOrderDto>(res)),

  approve: (id: string) =>
    apiClient.put(`/purchase-orders/${id}/approve`).then((res) => unwrap<PurchaseOrderDto>(res)),

  cancel: (id: string) =>
    apiClient.put(`/purchase-orders/${id}/cancel`).then((res) => unwrap<PurchaseOrderDto>(res)),
};

// ─── Goods Receipt API ──────────────────────────────────────────────
export const goodsReceiptApi = {
  getAll: (params: GoodsReceiptFilter & { purchaseOrderId?: string }) =>
    apiClient.get('/purchase-orders/receipts', { params }).then((res) => unwrapPaged<GoodsReceiptDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/purchase-orders/receipts/${id}`).then((res) => unwrap<GoodsReceiptDto>(res)),

  create: (poId: string, data: CreateGoodsReceiptRequest) =>
    apiClient.post(`/purchase-orders/${poId}/receipts`, data).then((res) => unwrap<GoodsReceiptDto>(res)),
};
