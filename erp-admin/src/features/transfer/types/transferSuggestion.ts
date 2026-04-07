// ─── Transfer Önerileri (Transfer Suggestions) ──────────────────────

export type SuggestionStatus = 'pending' | 'accepted' | 'rejected' | 'expired';

export interface SuggestionDto {
  id: string;
  sourceId: string;
  sourceName: string;
  sourceType: 'warehouse' | 'store';
  destinationId: string;
  destinationName: string;
  destinationType: 'warehouse' | 'store';
  productId: string;
  productName: string;
  sku: string;
  suggestedQuantity: number;
  unit: string;
  sourceStock: number;
  destinationStock: number;
  reason: string | null;
  status: SuggestionStatus;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SuggestionListDto {
  id: string;
  sourceName: string;
  destinationName: string;
  productName: string;
  sku: string;
  suggestedQuantity: number;
  unit: string;
  sourceStock: number;
  destinationStock: number;
  status: SuggestionStatus;
  createdAt: string;
}

export interface SuggestionFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
  sourceId?: string;
  destinationId?: string;
}
