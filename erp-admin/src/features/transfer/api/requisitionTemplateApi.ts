import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  TemplateDto,
  TemplateListDto,
  CreateTemplateRequest,
  UpdateTemplateRequest,
  TemplateFilter,
} from '../types/requisitionTemplate';
import type { StoreRequestDto } from '../types/transfer';

// ─── Query Keys ─────────────────────────────────────────────────────
export const templateKeys = {
  all: ['transfer', 'templates'] as const,
  lists: () => [...templateKeys.all, 'list'] as const,
  list: (params: TemplateFilter) => [...templateKeys.lists(), params] as const,
  details: () => [...templateKeys.all, 'detail'] as const,
  detail: (id: string) => [...templateKeys.details(), id] as const,
};

// ─── Requisition Template API ───────────────────────────────────────
export const requisitionTemplateApi = {
  getAll: (params: TemplateFilter) =>
    apiClient.get('/requisition-templates', { params }).then((res) => unwrapPaged<TemplateListDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/requisition-templates/${id}`).then((res) => unwrap<TemplateDto>(res)),

  create: (data: CreateTemplateRequest) =>
    apiClient.post('/requisition-templates', data).then((res) => unwrap<TemplateDto>(res)),

  update: (id: string, data: UpdateTemplateRequest) =>
    apiClient.put(`/requisition-templates/${id}`, data).then((res) => unwrap<TemplateDto>(res)),

  delete: (id: string) => apiClient.delete(`/requisition-templates/${id}`),

  createRequisitionFromTemplate: (id: string) =>
    apiClient.post(`/requisition-templates/${id}/create-requisition`).then((res) => unwrap<StoreRequestDto>(res)),
};
