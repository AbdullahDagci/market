import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type { TaxProfileDto, CreateTaxProfileRequest, UpdateTaxProfileRequest, TaxProfileFilter } from '../types/taxProfile';

export const taxProfileKeys = {
  all: ['taxProfiles'] as const,
  lists: () => [...taxProfileKeys.all, 'list'] as const,
  list: (params: TaxProfileFilter) => [...taxProfileKeys.lists(), params] as const,
};

export const taxProfileApi = {
  getAll: (params: TaxProfileFilter) =>
    apiClient
      .get('/tax-profiles', { params })
      .then((res) => unwrapPaged<TaxProfileDto>(res)),

  create: (data: CreateTaxProfileRequest) =>
    apiClient.post('/tax-profiles', data).then((res) => unwrap<TaxProfileDto>(res)),

  update: (id: string, data: UpdateTaxProfileRequest) =>
    apiClient.put(`/tax-profiles/${id}`, data).then((res) => unwrap<TaxProfileDto>(res)),

  delete: (id: string) => apiClient.delete(`/tax-profiles/${id}`),
};
