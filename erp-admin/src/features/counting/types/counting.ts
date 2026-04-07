export type StockCountType = 'full' | 'partial' | 'cycle';
export type StockCountStatus = 'draft' | 'in_progress' | 'completed' | 'approved' | 'cancelled';

// Backend uses integer enums for countType and status
export const COUNT_TYPE_MAP: Record<number, StockCountType> = {
  0: 'full',
  1: 'partial',
  2: 'cycle',
};

export const COUNT_TYPE_REVERSE: Record<string, number> = {
  full: 0,
  partial: 1,
  cycle: 2,
};

export const COUNT_STATUS_MAP: Record<number, StockCountStatus> = {
  0: 'draft',
  1: 'in_progress',
  2: 'completed',
  3: 'approved',
  4: 'cancelled',
};

/** Raw shape returned by the backend */
export interface StockCountRawDto {
  id: string;
  countNumber: string;
  locationId: string;
  countType: number;
  status: number;
  notes: string | null;
  items?: StockCountItemDto[];
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
}

/** Normalised shape used by the frontend */
export interface StockCountDto {
  id: string;
  number: string;
  locationId: string;
  type: StockCountType;
  status: StockCountStatus;
  note: string | null;
  items: StockCountItemDto[];
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
}

/** Convert a raw backend DTO into the normalised frontend shape */
export function normalizeStockCount(raw: StockCountRawDto): StockCountDto {
  return {
    id: raw.id,
    number: raw.countNumber,
    locationId: raw.locationId,
    type: COUNT_TYPE_MAP[raw.countType] ?? 'full',
    status: COUNT_STATUS_MAP[raw.status] ?? 'draft',
    note: raw.notes,
    items: raw.items ?? [],
    createdAt: raw.createdAt,
    startedAt: raw.startedAt,
    completedAt: raw.completedAt,
    approvedBy: raw.approvedBy,
    approvedAt: raw.approvedAt,
  };
}

export interface StockCountItemDto {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  systemQuantity: number;
  countedQuantity: number | null;
  difference: number | null;
  unit: string;
}

export interface StockCountFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
  type?: string;
}

export interface CreateStockCountRequest {
  locationId: string;
  countType: number;
  notes?: string;
}

export interface UpdateStockCountRequest {
  locationId: string;
  countType: number;
  notes?: string;
}

export interface UpdateCountItemRequest {
  itemId: string;
  countedQuantity: number;
}

export interface CompleteStockCountRequest {
  items: UpdateCountItemRequest[];
}
