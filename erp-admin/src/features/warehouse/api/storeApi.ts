import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  StoreDto,
  StoreFilter,
  CreateStoreRequest,
  UpdateStoreRequest,
  CashRegisterDto,
  CreateCashRegisterRequest,
  SectionDto,
  CreateSectionRequest,
} from '../types/store';

export const storeKeys = {
  all: ['stores'] as const,
  lists: () => [...storeKeys.all, 'list'] as const,
  list: (params: StoreFilter) => [...storeKeys.lists(), params] as const,
  details: () => [...storeKeys.all, 'detail'] as const,
  detail: (id: string) => [...storeKeys.details(), id] as const,
  cashRegisters: (id: string) => [...storeKeys.detail(id), 'cashRegisters'] as const,
  sections: (id: string) => [...storeKeys.detail(id), 'sections'] as const,
};

export const storeApi = {
  getAll: (params: StoreFilter) =>
    apiClient
      .get('/stores', { params })
      .then((res) => unwrapPaged<StoreDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/stores/${id}`).then((res) => unwrap<StoreDto>(res)),

  create: (data: CreateStoreRequest) =>
    apiClient.post('/stores', data).then((res) => unwrap<StoreDto>(res)),

  update: (id: string, data: UpdateStoreRequest) =>
    apiClient.put(`/stores/${id}`, data).then((res) => unwrap<StoreDto>(res)),

  delete: (id: string) => apiClient.delete(`/stores/${id}`),

  search: (query: string) =>
    apiClient
      .get('/stores/search', { params: { q: query } })
      .then((res) => unwrap<StoreDto[]>(res)),

  // Cash Registers
  getCashRegisters: (storeId: string) =>
    apiClient
      .get(`/stores/${storeId}/cash-registers`)
      .then((res) => unwrap<CashRegisterDto[]>(res)),

  createCashRegister: (storeId: string, data: CreateCashRegisterRequest) =>
    apiClient
      .post(`/stores/${storeId}/cash-registers`, data)
      .then((res) => unwrap<CashRegisterDto>(res)),

  deleteCashRegister: (storeId: string, cashRegisterId: string) =>
    apiClient.delete(`/stores/${storeId}/cash-registers/${cashRegisterId}`),

  // Sections
  getSections: (storeId: string) =>
    apiClient
      .get(`/stores/${storeId}/sections`)
      .then((res) => unwrap<SectionDto[]>(res)),

  createSection: (storeId: string, data: CreateSectionRequest) =>
    apiClient
      .post(`/stores/${storeId}/sections`, data)
      .then((res) => unwrap<SectionDto>(res)),

  deleteSection: (storeId: string, sectionId: string) =>
    apiClient.delete(`/stores/${storeId}/sections/${sectionId}`),
};
