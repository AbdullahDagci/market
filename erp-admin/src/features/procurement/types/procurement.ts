// ─── Satın Alma Talepleri ────────────────────────────────────────────
export interface PurchaseRequestLineDto {
  id: string;
  productId: string;
  productName: string;
  productVariantId?: string | null;
  unitId?: string | null;
  requestedQuantity: number;
  notes?: string | null;
}

export interface PurchaseRequestDto {
  id: string;
  requestNumber: string;
  status: number;
  priority: number;
  requestedBy: string | null;
  departmentOrStore: string | null;
  requestDate: string;
  notes: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  lines: PurchaseRequestLineDto[] | null;
  [key: string]: unknown;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePurchaseRequestRequest {
  requestedBy?: string | null;
  departmentOrStore?: string | null;
  priority: number; // 0=low, 1=normal, 2=high, 3=urgent
  notes?: string | null;
  lines: {
    productId: string;
    productVariantId?: string;
    unitId?: string;
    requestedQuantity: number;
    notes?: string;
  }[];
}

export type UpdatePurchaseRequestRequest = CreatePurchaseRequestRequest;

export interface PurchaseRequestFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
  priority?: number;
}

// ─── Teklif Talebi (RFQ) ────────────────────────────────────────────
export interface RfqQuoteItemDto {
  productId: string;
  productName: string;
  unitPrice: number;
  deliveryDays: number;
}

export interface RfqQuoteDto {
  supplierId: string;
  supplierName: string;
  items: RfqQuoteItemDto[];
  paymentTerms: string | null;
  totalAmount: number;
  submittedAt: string | null;
}

export interface RfqLineDto {
  productId: string;
  productName: string;
  productVariantId?: string | null;
  unitId?: string | null;
  quantity: number;
  specifications?: string | null;
}

export interface RfqDto {
  id: string;
  number: string;
  status: 'open' | 'closed' | 'converted';
  purchaseRequestId: string | null;
  title?: string | null;
  description?: string | null;
  lines: RfqLineDto[];
  supplierIds: string[];
  suppliers: { id: string; name: string }[];
  quotes: RfqQuoteDto[];
  submissionDeadline: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRfqRequest {
  purchaseRequestId?: string;
  title?: string;
  description?: string;
  submissionDeadline?: string;
  lines: {
    productId: string;
    productVariantId?: string;
    unitId?: string;
    quantity: number;
    specifications?: string;
  }[];
  supplierIds?: string[];
}

export interface SubmitQuoteRequest {
  supplierId: string;
  items: { productId: string; unitPrice: number; deliveryDays: number }[];
  paymentTerms?: string;
  totalAmount: number;
}

export interface RfqFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
}

// ─── Sözleşmeler ────────────────────────────────────────────────────
export interface ContractLineDto {
  id: string;
  productId: string;
  productName: string;
  productVariantId?: string | null;
  unitId?: string | null;
  agreedPrice: number;
  minQuantity: number;
  maxQuantity: number | null;
  notes?: string | null;
}

export interface ContractDto {
  id: string;
  number: string;
  status: 'active' | 'expired' | 'cancelled';
  supplier: { id: string; name: string };
  title?: string | null;
  startDate: string;
  endDate: string;
  paymentTermDays: number | null;
  notes: string | null;
  autoRenew: boolean;
  renewalTermMonths?: number | null;
  lines: ContractLineDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateContractRequest {
  supplierId: string;
  title?: string;
  startDate: string;
  endDate: string;
  paymentTermDays?: number;
  notes?: string;
  autoRenew: boolean;
  renewalTermMonths?: number;
  lines: {
    productId: string;
    productVariantId?: string;
    unitId?: string;
    agreedPrice: number;
    minQuantity?: number;
    maxQuantity?: number;
    notes?: string;
  }[];
}

export type UpdateContractRequest = CreateContractRequest;

export interface ContractFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
}

// ─── Satın Alma Siparişleri (PO) ────────────────────────────────────
export interface PurchaseOrderLineDto {
  id: string;
  productId: string;
  productName: string;
  productVariantId?: string | null;
  unitId?: string | null;
  orderedQuantity: number;
  unitPrice: number;
  vatRate: number;
  totalPrice: number;
  receivedQuantity: number;
  quotationResponseLineId?: string | null;
  purchaseContractLineId?: string | null;
}

export interface GoodsReceiptSummaryDto {
  id: string;
  number: string;
  createdAt: string;
  itemCount: number;
}

export interface PurchaseOrderDto {
  id: string;
  orderNumber: string;
  status: number;
  supplierId: string;
  supplierName: string | null;
  expectedDeliveryDate: string | null;
  orderDate: string;
  warehouseId: string;
  warehouseName: string | null;
  notes: string | null;
  priceSource: number;
  totalAmount: number;
  quotationResponseId?: string | null;
  purchaseContractId?: string | null;
  purchaseRequestId?: string | null;
  priceSourceReference?: string | null;
  approvedBy?: string | null;
  approvedAt?: string | null;
  lines: PurchaseOrderLineDto[] | null;
  goodsReceipts?: GoodsReceiptSummaryDto[];
  createdAt: string;
  [key: string]: unknown;
}

export interface CreatePurchaseOrderRequest {
  supplierId: string;
  warehouseId: string;
  expectedDeliveryDate?: string;
  notes?: string;
  priceSource: number; // 0=Manual, 1=Rfq, 2=Contract
  quotationResponseId?: string;
  purchaseContractId?: string;
  purchaseRequestId?: string;
  lines: {
    productId: string;
    productVariantId?: string;
    unitId?: string;
    orderedQuantity: number;
    unitPrice: number;
    quotationResponseLineId?: string;
    purchaseContractLineId?: string;
  }[];
}

export type UpdatePurchaseOrderRequest = CreatePurchaseOrderRequest;

export interface PurchaseOrderFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
  supplierId?: string;
}

// ─── Mal Kabul ──────────────────────────────────────────────────────
export interface GoodsReceiptLineDto {
  id: string;
  purchaseOrderLineId: string;
  productName?: string;
  receivedQuantity: number;
  lotNumber?: string | null;
  expiryDate?: string | null;
}

export interface GoodsReceiptDto {
  id: string;
  number: string;
  status: 'completed' | 'partial';
  purchaseOrderId: string;
  purchaseOrderNumber: string;
  warehouseLocationId?: string | null;
  receivedBy: { id: string; fullName: string } | null;
  lines: GoodsReceiptLineDto[];
  notes: string | null;
  invoiceReference?: {
    invoiceNumber?: string;
    invoiceDate?: string;
    invoiceAmount?: number;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGoodsReceiptRequest {
  warehouseLocationId?: string;
  notes?: string;
  lines: {
    purchaseOrderLineId: string;
    receivedQuantity: number;
    lotNumber?: string;
    expiryDate?: string;
  }[];
  invoiceReference?: {
    invoiceNumber?: string;
    invoiceDate?: string;
    invoiceAmount?: number;
  };
}

export interface GoodsReceiptFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
}
