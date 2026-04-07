import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type { BrandDto, CreateBrandRequest, UpdateBrandRequest, BrandFilter } from '../types/brand';

export const brandKeys = {
  all: ['brands'] as const,
  lists: () => [...brandKeys.all, 'list'] as const,
  list: (params: BrandFilter) => [...brandKeys.lists(), params] as const,
  details: () => [...brandKeys.all, 'detail'] as const,
  detail: (id: string) => [...brandKeys.details(), id] as const,
};

export const brandApi = {
  getAll: (params: BrandFilter) =>
    apiClient
      .get('/brands', { params })
      .then((res) => unwrapPaged<BrandDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/brands/${id}`).then((res) => unwrap<BrandDto>(res)),

  create: (data: CreateBrandRequest) =>
    apiClient.post('/brands', data).then((res) => unwrap<BrandDto>(res)),

  update: (id: string, data: UpdateBrandRequest) =>
    apiClient.put(`/brands/${id}`, data).then((res) => unwrap<BrandDto>(res)),

  delete: (id: string) => apiClient.delete(`/brands/${id}`),

  search: (query: string) =>
    apiClient
      .get('/brands', { params: { search: query, pageSize: 20 } })
      .then((res) => unwrapPaged<BrandDto>(res))
      .then((paged) => paged.items),
};
