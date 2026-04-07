import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  CardCategoryDto,
  CreateCardCategoryRequest,
  UpdateCardCategoryRequest,
} from '../types/card';

export const cardCategoryKeys = {
  all: ['card-categories'] as const,
  lists: () => [...cardCategoryKeys.all, 'list'] as const,
  list: (params?: Record<string, unknown>) => [...cardCategoryKeys.lists(), params] as const,
  details: () => [...cardCategoryKeys.all, 'detail'] as const,
  detail: (id: string) => [...cardCategoryKeys.details(), id] as const,
};

export const cardCategoryApi = {
  getAll: (params?: { pageNumber?: number; pageSize?: number; search?: string }) =>
    apiClient
      .get('/CardCategories', { params })
      .then((res) => unwrapPaged<CardCategoryDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/card-categories/${id}`).then((res) => unwrap<CardCategoryDto>(res)),

  create: (data: CreateCardCategoryRequest) =>
    apiClient.post('/CardCategories', data).then((res) => unwrap<CardCategoryDto>(res)),

  update: (id: string, data: UpdateCardCategoryRequest) =>
    apiClient.put(`/card-categories/${id}`, data).then((res) => unwrap<CardCategoryDto>(res)),

  delete: (id: string) => apiClient.delete(`/card-categories/${id}`),

  search: (query: string) =>
    apiClient
      .get('/CardCategories/search', { params: { q: query } })
      .then((res) => unwrap<CardCategoryDto[]>(res)),
};
