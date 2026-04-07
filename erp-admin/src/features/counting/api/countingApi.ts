import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  StockCountDto,
  StockCountRawDto,
  StockCountFilter,
  CreateStockCountRequest,
  UpdateStockCountRequest,
  CompleteStockCountRequest,
} from '../types/counting';
import { normalizeStockCount } from '../types/counting';

// ─── Query Keys ─────────────────────────────────────────────────────
export const countingKeys = {
  all: ['counting'] as const,
  lists: () => [...countingKeys.all, 'list'] as const,
  list: (params: StockCountFilter) => [...countingKeys.lists(), params] as const,
  details: () => [...countingKeys.all, 'detail'] as const,
  detail: (id: string) => [...countingKeys.details(), id] as const,
};

// ─── Helpers ────────────────────────────────────────────────────────
function unwrapAndNormalize(res: unknown): StockCountDto {
  const raw = unwrap<StockCountRawDto>(res);
  return normalizeStockCount(raw);
}

// ─── API ────────────────────────────────────────────────────────────
export const countingApi = {
  getAll: async (params: StockCountFilter) => {
    const paged = await apiClient
      .get('/stock-counts', { params })
      .then((res) => unwrapPaged<StockCountRawDto>(res));
    return {
      ...paged,
      items: paged.items.map(normalizeStockCount),
    };
  },

  getById: (id: string) =>
    apiClient
      .get(`/stock-counts/${id}`)
      .then(unwrapAndNormalize),

  create: (data: CreateStockCountRequest) =>
    apiClient
      .post('/stock-counts', data)
      .then(unwrapAndNormalize),

  update: (id: string, data: UpdateStockCountRequest) =>
    apiClient
      .put(`/stock-counts/${id}`, data)
      .then(unwrapAndNormalize),

  complete: (id: string, data: CompleteStockCountRequest) =>
    apiClient
      .post(`/stock-counts/${id}/complete`, data)
      .then(unwrapAndNormalize),

  approve: (id: string) =>
    apiClient
      .post(`/stock-counts/${id}/approve`)
      .then(unwrapAndNormalize),
};
