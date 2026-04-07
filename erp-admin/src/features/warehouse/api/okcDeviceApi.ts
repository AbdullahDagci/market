import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  OkcDeviceDto,
  OkcDeviceFilter,
  CreateOkcDeviceRequest,
  UpdateOkcDeviceRequest,
  ChangeOkcStatusRequest,
  ZReportDto,
} from '../types/okcDevice';

export const okcDeviceKeys = {
  all: ['okcDevices'] as const,
  lists: () => [...okcDeviceKeys.all, 'list'] as const,
  list: (params: OkcDeviceFilter) => [...okcDeviceKeys.lists(), params] as const,
  details: () => [...okcDeviceKeys.all, 'detail'] as const,
  detail: (id: string) => [...okcDeviceKeys.details(), id] as const,
  zReports: (id: string) => [...okcDeviceKeys.detail(id), 'zReports'] as const,
};

export const okcDeviceApi = {
  getAll: (params: OkcDeviceFilter) =>
    apiClient
      .get('/OkcDevices', { params })
      .then((res) => unwrapPaged<OkcDeviceDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/okc-devices/${id}`).then((res) => unwrap<OkcDeviceDto>(res)),

  create: (data: CreateOkcDeviceRequest) =>
    apiClient.post('/OkcDevices', data).then((res) => unwrap<OkcDeviceDto>(res)),

  update: (id: string, data: UpdateOkcDeviceRequest) =>
    apiClient
      .put(`/okc-devices/${id}`, data)
      .then((res) => unwrap<OkcDeviceDto>(res)),

  delete: (id: string) => apiClient.delete(`/okc-devices/${id}`),

  changeStatus: (id: string, data: ChangeOkcStatusRequest) =>
    apiClient
      .patch(`/okc-devices/${id}/status`, data)
      .then((res) => unwrap<OkcDeviceDto>(res)),

  // Z Reports
  getZReports: (deviceId: string) =>
    apiClient
      .get(`/okc-devices/${deviceId}/z-reports`)
      .then((res) => unwrap<ZReportDto[]>(res)),
};
