import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type { UnitDto, CreateUnitRequest, UpdateUnitRequest, UnitFilter } from '../types/unit';

export const unitKeys = {
  all: ['units'] as const,
  lists: () => [...unitKeys.all, 'list'] as const,
  list: (params: UnitFilter) => [...unitKeys.lists(), params] as const,
};

export const unitApi = {
  getAll: (params: UnitFilter) =>
    apiClient
      .get('/product-units', { params })
      .then((res) => unwrapPaged<UnitDto>(res)),

  create: (data: CreateUnitRequest) =>
    apiClient.post('/product-units', data).then((res) => unwrap<UnitDto>(res)),

  update: (id: string, data: UpdateUnitRequest) =>
    apiClient.put(`/units/${id}`, data).then((res) => unwrap<UnitDto>(res)),

  delete: (id: string) => apiClient.delete(`/units/${id}`),

  search: (query: string) =>
    apiClient
      .get('/product-units', { params: { search: query, pageSize: 50 } })
      .then((res) => unwrapPaged<UnitDto>(res))
      .then((paged) => paged.items),
};
