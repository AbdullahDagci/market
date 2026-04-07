export interface TransferOrderSummary {
  id: string;
  toNumber: string;
  fromWarehouse: string;
  toWarehouse: string;
  createdAt: string;
  totalItems: number;
  pickedItems: number;
  status: 'pending' | 'picking' | 'in_transit' | 'receiving' | 'completed';
}

export interface PickingLineItem {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  sku: string;
  unit: string;
  requestedQty: number;
  pickedQty: number;
  locationCode: string;
  locationOrder: number;
}

export interface ReceivingLineItem {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  sku: string;
  unit: string;
  sentQty: number;
  receivedQty: number;
  hasDamage: boolean;
  damagePhotoUrl?: string;
}

export interface PickItemRequest {
  lineId: string;
  quantity: number;
}

export interface ReceiveTransferItemRequest {
  lineId: string;
  quantity: number;
  hasDamage: boolean;
  damagePhoto?: string;
  notes?: string;
}
