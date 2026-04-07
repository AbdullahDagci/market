import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  WasteRecordDto,
  WasteRecordFilter,
  CreateWasteRecordRequest,
  UpdateWasteRecordRequest,
} from '../types/waste';

// ─── Query Keys ─────────────────────────────────────────────────────
export const wasteKeys = {
  all: ['waste'] as const,
  lists: () => [...wasteKeys.all, 'list'] as const,
  list: (params: WasteRecordFilter) => [...wasteKeys.lists(), params] as const,
  details: () => [...wasteKeys.all, 'detail'] as const,
  detail: (id: string) => [...wasteKeys.details(), id] as const,
};

// ─── Helper: build FormData ─────────────────────────────────────────
function buildFormData(data: CreateWasteRecordRequest | UpdateWasteRecordRequest): FormData {
  const formData = new FormData();
  formData.append('locationId', data.locationId);
  formData.append('wasteDate', data.wasteDate);
  if (data.notes) formData.append('notes', data.notes);
  formData.append('items', JSON.stringify(data.items));
  if (data.photos) {
    data.photos.forEach((file) => formData.append('photos', file));
  }
  return formData;
}

// ─── Waste Record API ───────────────────────────────────────────────
export const wasteApi = {
  getAll: (params: WasteRecordFilter) =>
    apiClient.get('/waste-records', { params }).then((res) => unwrapPaged<WasteRecordDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/waste-records/${id}`).then((res) => unwrap<WasteRecordDto>(res)),

  create: (data: CreateWasteRecordRequest) => {
    if (data.photos && data.photos.length > 0) {
      const formData = buildFormData(data);
      return apiClient
        .post('/waste-records', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        .then((res) => unwrap<WasteRecordDto>(res));
    }
    return apiClient.post('/waste-records', data).then((res) => unwrap<WasteRecordDto>(res));
  },

  update: (id: string, data: UpdateWasteRecordRequest) => {
    if (data.photos && data.photos.length > 0) {
      const formData = buildFormData(data);
      return apiClient
        .put(`/waste-records/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        .then((res) => unwrap<WasteRecordDto>(res));
    }
    return apiClient.put(`/waste-records/${id}`, data).then((res) => unwrap<WasteRecordDto>(res));
  },

  submit: (id: string) =>
    apiClient.post(`/waste-records/${id}/submit`).then((res) => unwrap<WasteRecordDto>(res)),

  approve: (id: string) =>
    apiClient.post(`/waste-records/${id}/approve`).then((res) => unwrap<WasteRecordDto>(res)),

  reject: (id: string, reason: string) =>
    apiClient.post(`/waste-records/${id}/reject`, JSON.stringify(reason), {
      headers: { 'Content-Type': 'application/json' },
    }).then((res) => unwrap<WasteRecordDto>(res)),
};
