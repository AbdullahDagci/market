import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type { SaleListDto, SaleDetailDto, SaleFilter } from '../types/sale';

export const saleKeys = {
  all: ['sales'] as const,
  lists: () => [...saleKeys.all, 'list'] as const,
  list: (params: SaleFilter) => [...saleKeys.lists(), params] as const,
  details: () => [...saleKeys.all, 'detail'] as const,
  detail: (id: string) => [...saleKeys.details(), id] as const,
};

export const saleApi = {
  getAll: (params: SaleFilter) =>
    apiClient
      .get('/sales', { params })
      .then((res) => unwrapPaged<SaleListDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/sales/${id}`).then((res) => unwrap<SaleDetailDto>(res)),
};
