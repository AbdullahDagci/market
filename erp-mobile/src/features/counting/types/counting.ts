export interface CountSession {
  id: string;
  name: string;
  warehouseName: string;
  createdAt: string;
  status: 'active' | 'completed' | 'cancelled';
  totalItems: number;
  countedItems: number;
}

export interface CountItem {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  sku: string;
  unit: string;
  systemQty: number;
  countedQty: number | null;
  difference: number | null;
  locationCode: string;
}

export interface CountItemRequest {
  productId: string;
  barcode: string;
  countedQty: number;
}
