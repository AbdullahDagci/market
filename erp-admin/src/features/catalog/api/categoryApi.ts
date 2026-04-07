import apiClient from '../../../lib/api/client';
import { unwrap } from '../../../lib/api/helpers';
import type {
  CategoryDto,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  ReorderCategoryRequest,
} from '../types/category';

export const categoryKeys = {
  all: ['categories'] as const,
  tree: () => [...categoryKeys.all, 'tree'] as const,
  detail: (id: string) => [...categoryKeys.all, 'detail', id] as const,
};

export const categoryApi = {
  getTree: () =>
    apiClient.get('/categories').then((res) => unwrap<CategoryDto[]>(res)),

  getFlat: () =>
    apiClient
      .get('/categories', { params: { flat: true } })
      .then((res) => unwrap<CategoryDto[]>(res)),

  create: (data: CreateCategoryRequest) =>
    apiClient.post('/categories', data).then((res) => unwrap<CategoryDto>(res)),

  update: (id: string, data: UpdateCategoryRequest) =>
    apiClient.put(`/categories/${id}`, data).then((res) => unwrap<CategoryDto>(res)),

  delete: (id: string) => apiClient.delete(`/categories/${id}`),

  reorder: (data: ReorderCategoryRequest[]) =>
    apiClient.put('/categories/reorder', { items: data }),
};
