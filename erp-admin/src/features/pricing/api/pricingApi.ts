import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  PriceListDto,
  PriceListDetailDto,
  PriceListFilter,
  CreatePriceListRequest,
  UpdatePriceListRequest,
  CreatePriceListItemRequest,
  UpdatePriceListItemRequest,
  PriceListItemDto,
  StoreOverrideDto,
  StoreOverrideFilter,
  CreateStoreOverrideRequest,
  PromotionDto,
  PromotionDetailDto,
  PromotionFilter,
  CreatePromotionRequest,
  UpdatePromotionRequest,
  PriceHistoryDto,
  PriceHistoryFilter,
} from '../types/pricing';

// --- Price List Keys ---

export const priceListKeys = {
  all: ['priceLists'] as const,
  lists: () => [...priceListKeys.all, 'list'] as const,
  list: (params: PriceListFilter) => [...priceListKeys.lists(), params] as const,
  details: () => [...priceListKeys.all, 'detail'] as const,
  detail: (id: string) => [...priceListKeys.details(), id] as const,
};

export const storeOverrideKeys = {
  all: ['storeOverrides'] as const,
  lists: () => [...storeOverrideKeys.all, 'list'] as const,
  list: (params: StoreOverrideFilter) => [...storeOverrideKeys.lists(), params] as const,
};

export const promotionKeys = {
  all: ['promotions'] as const,
  lists: () => [...promotionKeys.all, 'list'] as const,
  list: (params: PromotionFilter) => [...promotionKeys.lists(), params] as const,
  details: () => [...promotionKeys.all, 'detail'] as const,
  detail: (id: string) => [...promotionKeys.details(), id] as const,
};

export const priceHistoryKeys = {
  all: ['priceHistory'] as const,
  lists: () => [...priceHistoryKeys.all, 'list'] as const,
  list: (params: PriceHistoryFilter) => [...priceHistoryKeys.lists(), params] as const,
};

// --- Price List API ---

export const priceListApi = {
  getAll: (params: PriceListFilter) =>
    apiClient
      .get('/price-lists', { params })
      .then((res) => unwrapPaged<PriceListDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/price-lists/${id}`).then((res) => unwrap<PriceListDetailDto>(res)),

  create: (data: CreatePriceListRequest) =>
    apiClient.post('/price-lists', data).then((res) => unwrap<PriceListDto>(res)),

  update: (id: string, data: UpdatePriceListRequest) =>
    apiClient.put(`/price-lists/${id}`, data).then((res) => unwrap<PriceListDto>(res)),

  delete: (id: string) => apiClient.delete(`/price-lists/${id}`),

  // Items
  addItem: (priceListId: string, data: CreatePriceListItemRequest) =>
    apiClient
      .post(`/price-lists/${priceListId}/items`, data)
      .then((res) => unwrap<PriceListItemDto>(res)),

  updateItem: (priceListId: string, itemId: string, data: UpdatePriceListItemRequest) =>
    apiClient
      .put(`/price-lists/${priceListId}/items/${itemId}`, data)
      .then((res) => unwrap<PriceListItemDto>(res)),

  deleteItem: (priceListId: string, itemId: string) =>
    apiClient.delete(`/price-lists/${priceListId}/items/${itemId}`),
};

// --- Store Override API ---

export const storeOverrideApi = {
  getAll: (params: StoreOverrideFilter) =>
    apiClient
      .get('/store-price-overrides', { params })
      .then((res) => unwrapPaged<StoreOverrideDto>(res)),

  create: (data: CreateStoreOverrideRequest) =>
    apiClient.post('/store-price-overrides', data).then((res) => unwrap<StoreOverrideDto>(res)),

  delete: (id: string) => apiClient.delete(`/store-overrides/${id}`),
};

// --- Promotion API ---

export const promotionApi = {
  getAll: (params: PromotionFilter) =>
    apiClient
      .get('/promotions', { params })
      .then((res) => unwrapPaged<PromotionDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/promotions/${id}`).then((res) => unwrap<PromotionDetailDto>(res)),

  create: (data: CreatePromotionRequest) =>
    apiClient.post('/promotions', data).then((res) => unwrap<PromotionDto>(res)),

  update: (id: string, data: UpdatePromotionRequest) =>
    apiClient.put(`/promotions/${id}`, data).then((res) => unwrap<PromotionDto>(res)),

  delete: (id: string) => apiClient.delete(`/promotions/${id}`),
};

// --- Price History API ---

export const priceHistoryApi = {
  getAll: (params: PriceHistoryFilter) =>
    apiClient
      .get('/price-history', { params })
      .then((res) => unwrapPaged<PriceHistoryDto>(res)),
};
