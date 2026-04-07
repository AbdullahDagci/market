export type WasteReasonCode = 'expired' | 'damaged' | 'spoiled' | 'broken' | 'shrinkage' | 'quality_fail' | 'other';
export type WasteRecordStatus = number; // 0=Draft, 1=Pending, 2=Approved, 3=Rejected

export interface WasteRecordDto {
  id: string;
  wasteNumber: string;
  locationId: string;
  locationName: string;
  status: WasteRecordStatus;
  totalCost: number;
  notes: string | null;
  wasteDate: string;
  items: WasteItemDto[];
  photos: WastePhotoDto[];
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  createdBy: string;
}

export interface WasteItemDto {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  reasonCode: WasteReasonCode;
  unitCost: number;
  totalCost: number;
  unit: string;
}

export interface WastePhotoDto {
  id: string;
  url: string;
  filename: string;
}

export interface WasteRecordFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
}

export interface CreateWasteRecordRequest {
  locationId: string;
  wasteDate: string;
  notes?: string;
  items: CreateWasteItemRequest[];
  photos?: File[];
}

export interface CreateWasteItemRequest {
  productId: string;
  quantity: number;
  reasonCode: WasteReasonCode;
}

export interface UpdateWasteRecordRequest {
  locationId: string;
  wasteDate: string;
  notes?: string;
  items: CreateWasteItemRequest[];
  photos?: File[];
}
