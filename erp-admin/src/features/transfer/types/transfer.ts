// ─── Mağaza Talepleri (Store Requests) ─────────────────────────────
export type StoreRequestStatus = 'draft' | 'pending' | 'approved' | 'partial' | 'rejected';
export type StoreRequestPriority = 'normal' | 'urgent' | 'critical';

export const priorityMap: Record<string, number> = { normal: 0, low: 0, urgent: 1, high: 2, critical: 3 };
export const transferTypeMap: Record<string, number> = { store_request: 0, manual: 1, rebalance: 2 };
export const locationTypeMap: Record<string, number> = { warehouse: 0, store: 1 };
export const discrepancyActionTypeMap: Record<string, number> = { adjust_stock: 0, create_claim: 1, write_off: 2, recount: 3, other: 4 };

export interface StoreRequestItemDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  requestedQuantity: number;
  approvedQuantity: number | null;
}

export interface StoreRequestDto {
  id: string;
  number: string;
  status: StoreRequestStatus;
  priority: StoreRequestPriority;
  store: { id: string; name: string };
  requestedBy: { id: string; fullName: string };
  items: StoreRequestItemDto[];
  note: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStoreRequestRequest {
  requestingStoreId: string;
  priority: number;
  notes?: string;
  lines: { productId: string; productVariantId?: string; unitId: string; requestedQuantity: number; notes?: string }[];
}

export type UpdateStoreRequestRequest = CreateStoreRequestRequest;

export interface ApproveStoreRequestItem {
  itemId: string;
  approvedQuantity: number;
}

export interface ApproveStoreRequestRequest {
  items: ApproveStoreRequestItem[];
}

export interface StoreRequestFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
  priority?: string;
  storeId?: string;
}

// ─── Transfer Emirleri (Transfer Orders) ──────────────────────────
export type TransferOrderStatus = 'draft' | 'approved' | 'picking' | 'shipped' | 'partial_delivered' | 'delivered' | 'completed' | 'cancelled';
export type TransferOrderType = 'store_request' | 'manual' | 'rebalance';

export interface TransferOrderItemDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  quantity: number;
  shippedQuantity: number;
  deliveredQuantity: number;
}

export interface TransferOrderTimelineEntry {
  status: string;
  label: string;
  date: string | null;
  user: string | null;
}

export interface ShipmentSummaryDto {
  id: string;
  number: string;
  createdAt: string;
  itemCount: number;
  vehiclePlate: string | null;
}

export interface DeliverySummaryDto {
  id: string;
  number: string;
  createdAt: string;
  itemCount: number;
}

export interface TransferOrderDto {
  id: string;
  number: string;
  status: TransferOrderStatus;
  type: TransferOrderType;
  source: { id: string; name: string; type: 'warehouse' | 'store' };
  destination: { id: string; name: string; type: 'warehouse' | 'store' };
  storeRequestId: string | null;
  storeRequestNumber: string | null;
  items: TransferOrderItemDto[];
  timeline: TransferOrderTimelineEntry[];
  shipments: ShipmentSummaryDto[];
  deliveries: DeliverySummaryDto[];
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransferOrderRequest {
  transferType: number;
  sourceLocationType: number;
  sourceLocationId: string;
  destLocationType: number;
  destLocationId: string;
  notes?: string;
  lines: { productId: string; productVariantId?: string; unitId: string; requestedQuantity: number }[];
}

export type UpdateTransferOrderRequest = CreateTransferOrderRequest;

export interface TransferOrderFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
  type?: string;
}

// ─── Sevkiyat (Shipments) ─────────────────────────────────────────
export interface ShipmentItemDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  orderedQuantity: number;
  shippedQuantity: number;
}

export interface ShipmentDto {
  id: string;
  number: string;
  transferOrderId: string;
  transferOrderNumber: string;
  vehiclePlate: string;
  driverName: string;
  items: ShipmentItemDto[];
  createdAt: string;
}

export interface CreateShipmentRequest {
  transferOrderId: string;  // used for URL path, not in body
  vehiclePlate?: string;
  driverName?: string;
  notes?: string;
  lines: { transferOrderLineId: string; shippedQuantity: number; lotId?: string }[];
}

// ─── İrsaliye (Waybills) ──────────────────────────────────────────
export type WaybillStatus = 'active' | 'cancelled';

export interface WaybillItemDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  quantity: number;
}

export interface WaybillDto {
  id: string;
  number: string;
  status: WaybillStatus;
  transferOrderId: string;
  transferOrderNumber: string;
  shipmentId: string;
  shipmentNumber: string;
  sender: { name: string; address: string; taxNumber?: string };
  receiver: { name: string; address: string; taxNumber?: string };
  vehiclePlate: string;
  driverName: string;
  items: WaybillItemDto[];
  issueDate: string;
  createdAt: string;
}

export interface WaybillFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
}

// ─── Teslim Alma (Receipts / Delivery) ────────────────────────────
export interface ReceiptItemDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  expectedQuantity: number;
  receivedQuantity: number;
  difference: number;
}

export interface ReceiptDto {
  id: string;
  number: string;
  transferOrderId: string;
  transferOrderNumber: string;
  receivedBy: { id: string; fullName: string } | null;
  items: ReceiptItemDto[];
  note: string | null;
  createdAt: string;
}

export interface CreateReceiptRequest {
  shipmentId: string;  // used for URL path, not in body
  waybillId?: string;
  notes?: string;
  lines: { transferShipmentLineId: string; receivedQuantity: number; lotId?: string }[];
}

// ─── Tutarsızlık (Discrepancies) ──────────────────────────────────
export type DiscrepancyType = 'shortage' | 'surplus' | 'damage';
export type DiscrepancyStatus = 'open' | 'investigating' | 'resolved' | 'closed';
export type DiscrepancyActionType = 'adjust_stock' | 'create_claim' | 'write_off' | 'recount' | 'other';

export interface DiscrepancyItemDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  expectedQuantity: number;
  actualQuantity: number;
  difference: number;
}

export interface DiscrepancyActionDto {
  id: string;
  actionType: DiscrepancyActionType;
  description: string;
  performedBy: { id: string; fullName: string };
  createdAt: string;
}

export interface DiscrepancyDto {
  id: string;
  number: string;
  type: DiscrepancyType;
  status: DiscrepancyStatus;
  transferOrderId: string;
  transferOrderNumber: string;
  receiptId: string;
  receiptNumber: string;
  items: DiscrepancyItemDto[];
  actions: DiscrepancyActionDto[];
  photos: string[];
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDiscrepancyActionRequest {
  lineId: string;  // used for URL path
  actionType: number;
  notes?: string;
}

export interface DiscrepancyFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
  type?: string;
}

// ─── Ortak (Common) ───────────────────────────────────────────────
export interface LocationOptionDto {
  id: string;
  name: string;
  type: 'warehouse' | 'store';
}
