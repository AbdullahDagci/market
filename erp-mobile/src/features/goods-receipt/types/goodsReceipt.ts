export interface PurchaseOrderSummary {
  id: string;
  poNumber: string;
  supplierName: string;
  expectedDate: string;
  totalItems: number;
  receivedItems: number;
  status: 'pending' | 'partial' | 'completed';
}

export interface POLineItem {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  sku: string;
  unit: string;
  orderedQty: number;
  receivedQty: number;
  requiresLot: boolean;
  requiresExpiry: boolean;
}

export interface ReceiveItemRequest {
  poLineId: string;
  quantity: number;
  lotNumber?: string;
  expiryDate?: string;
}
