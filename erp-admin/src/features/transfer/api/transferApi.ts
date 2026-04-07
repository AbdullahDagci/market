import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  StoreRequestDto,
  CreateStoreRequestRequest,
  UpdateStoreRequestRequest,
  ApproveStoreRequestRequest,
  StoreRequestFilter,
  TransferOrderDto,
  CreateTransferOrderRequest,
  UpdateTransferOrderRequest,
  TransferOrderFilter,
  ShipmentDto,
  CreateShipmentRequest,
  WaybillDto,
  WaybillFilter,
  ReceiptDto,
  CreateReceiptRequest,
  DiscrepancyDto,
  CreateDiscrepancyActionRequest,
  DiscrepancyFilter,
  LocationOptionDto,
} from '../types/transfer';

// ─── Query Keys ─────────────────────────────────────────────────────
export const transferKeys = {
  all: ['transfer'] as const,
  // Store Requests
  storeRequests: () => [...transferKeys.all, 'store-requests'] as const,
  storeRequestList: (params: StoreRequestFilter) => [...transferKeys.storeRequests(), 'list', params] as const,
  storeRequestDetail: (id: string) => [...transferKeys.storeRequests(), 'detail', id] as const,
  // Transfer Orders
  orders: () => [...transferKeys.all, 'orders'] as const,
  orderList: (params: TransferOrderFilter) => [...transferKeys.orders(), 'list', params] as const,
  orderDetail: (id: string) => [...transferKeys.orders(), 'detail', id] as const,
  // Waybills
  waybills: () => [...transferKeys.all, 'waybills'] as const,
  waybillList: (params: WaybillFilter) => [...transferKeys.waybills(), 'list', params] as const,
  waybillDetail: (id: string) => [...transferKeys.waybills(), 'detail', id] as const,
  // Discrepancies
  discrepancies: () => [...transferKeys.all, 'discrepancies'] as const,
  discrepancyList: (params: DiscrepancyFilter) => [...transferKeys.discrepancies(), 'list', params] as const,
  discrepancyDetail: (id: string) => [...transferKeys.discrepancies(), 'detail', id] as const,
  // Locations
  locations: () => [...transferKeys.all, 'locations'] as const,
};

// ─── Store Request API ──────────────────────────────────────────────
export const storeRequestApi = {
  getAll: (params: StoreRequestFilter) =>
    apiClient.get('/store-requisitions', { params }).then((res) => unwrapPaged<StoreRequestDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/store-requisitions/${id}`).then((res) => unwrap<StoreRequestDto>(res)),

  create: (data: CreateStoreRequestRequest) =>
    apiClient.post('/store-requisitions', data).then((res) => unwrap<StoreRequestDto>(res)),

  update: (id: string, data: UpdateStoreRequestRequest) =>
    apiClient.put(`/store-requisitions/${id}`, data).then((res) => unwrap<StoreRequestDto>(res)),

  delete: (id: string) => apiClient.delete(`/store-requisitions/${id}`),

  approve: (id: string, data: ApproveStoreRequestRequest) =>
    apiClient.put(`/store-requisitions/${id}/approve`, data).then((res) => unwrap<StoreRequestDto>(res)),

  reject: (id: string, reason: string) =>
    apiClient.put(`/store-requisitions/${id}/reject`, { reason }).then((res) => unwrap<StoreRequestDto>(res)),
};

// ─── Transfer Order API ─────────────────────────────────────────────
export const transferOrderApi = {
  getAll: (params: TransferOrderFilter) =>
    apiClient.get('/transfer-orders', { params }).then((res) => unwrapPaged<TransferOrderDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/transfer-orders/${id}`).then((res) => unwrap<TransferOrderDto>(res)),

  create: (data: CreateTransferOrderRequest) =>
    apiClient.post('/transfer-orders', data).then((res) => unwrap<TransferOrderDto>(res)),

  update: (id: string, data: UpdateTransferOrderRequest) =>
    apiClient.put(`/transfer-orders/${id}`, data).then((res) => unwrap<TransferOrderDto>(res)),

  approve: (id: string) =>
    apiClient.put(`/transfer-orders/${id}/approve`).then((res) => unwrap<TransferOrderDto>(res)),

  cancel: (id: string) =>
    apiClient.put(`/transfer-orders/${id}/cancel`).then((res) => unwrap<TransferOrderDto>(res)),
};

// ─── Shipment API ───────────────────────────────────────────────────
export const shipmentApi = {
  create: (data: CreateShipmentRequest) => {
    const { transferOrderId, ...body } = data;
    return apiClient.post(`/transfer-orders/${transferOrderId}/shipments`, body).then((res) => unwrap<ShipmentDto>(res));
  },

  getById: (id: string) =>
    apiClient.get(`/transfer-shipments/${id}`).then((res) => unwrap<ShipmentDto>(res)),
};

// ─── Waybill API ────────────────────────────────────────────────────
export const waybillApi = {
  getAll: (params: WaybillFilter) =>
    apiClient.get('/waybills', { params }).then((res) => unwrapPaged<WaybillDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/waybills/${id}`).then((res) => unwrap<WaybillDto>(res)),
};

// ─── Receipt API ────────────────────────────────────────────────────
export const receiptApi = {
  create: (data: CreateReceiptRequest) => {
    const { shipmentId, ...body } = data;
    return apiClient.post(`/transfer-shipments/${shipmentId}/receipts`, body).then((res) => unwrap<ReceiptDto>(res));
  },

  getById: (id: string) =>
    apiClient.get(`/transfer-receipts/${id}`).then((res) => unwrap<ReceiptDto>(res)),
};

// ─── Discrepancy API ────────────────────────────────────────────────
export const discrepancyApi = {
  getAll: (params: DiscrepancyFilter) =>
    apiClient.get('/transfer-discrepancies', { params }).then((res) => unwrapPaged<DiscrepancyDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/transfer-discrepancies/${id}`).then((res) => unwrap<DiscrepancyDto>(res)),

  addAction: (id: string, data: CreateDiscrepancyActionRequest) => {
    const { lineId, ...body } = data;
    return apiClient.post(`/transfer-discrepancies/${id}/lines/${lineId}/action`, body).then((res) => unwrap<DiscrepancyDto>(res));
  },

  close: (id: string) =>
    apiClient.put(`/transfer-discrepancies/${id}/close`).then((res) => unwrap<DiscrepancyDto>(res)),
};

// ─── Location Lookups ───────────────────────────────────────────────
export const locationApi = {
  searchWarehouses: (query: string) =>
    apiClient.get('/locations/warehouses/search', { params: { q: query } }).then((res) => unwrap<LocationOptionDto[]>(res)),

  searchStores: (query: string) =>
    apiClient.get('/locations/stores/search', { params: { q: query } }).then((res) => unwrap<LocationOptionDto[]>(res)),

  searchAll: (query: string) =>
    apiClient.get('/locations/search', { params: { q: query } }).then((res) => unwrap<LocationOptionDto[]>(res)),
};
