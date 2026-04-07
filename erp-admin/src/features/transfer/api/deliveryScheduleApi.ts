import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  ScheduleDto,
  ScheduleListDto,
  CreateScheduleRequest,
  UpdateScheduleRequest,
  CreateExceptionRequest,
  NextDeliveryDto,
  ScheduleFilter,
} from '../types/deliverySchedule';

// ─── Query Keys ─────────────────────────────────────────────────────
export const scheduleKeys = {
  all: ['transfer', 'schedules'] as const,
  lists: () => [...scheduleKeys.all, 'list'] as const,
  list: (params: ScheduleFilter) => [...scheduleKeys.lists(), params] as const,
  details: () => [...scheduleKeys.all, 'detail'] as const,
  detail: (id: string) => [...scheduleKeys.details(), id] as const,
  nextDelivery: (storeId: string) => [...scheduleKeys.all, 'next-delivery', storeId] as const,
};

// ─── Delivery Schedule API ──────────────────────────────────────────
export const deliveryScheduleApi = {
  getAll: (params: ScheduleFilter) =>
    apiClient.get('/delivery-schedules', { params }).then((res) => unwrapPaged<ScheduleListDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/delivery-schedules/${id}`).then((res) => unwrap<ScheduleDto>(res)),

  create: (data: CreateScheduleRequest) =>
    apiClient.post('/delivery-schedules', data).then((res) => unwrap<ScheduleDto>(res)),

  update: (id: string, data: UpdateScheduleRequest) =>
    apiClient.put(`/delivery-schedules/${id}`, data).then((res) => unwrap<ScheduleDto>(res)),

  delete: (id: string) => apiClient.delete(`/delivery-schedules/${id}`),

  getNextDelivery: (storeId: string) =>
    apiClient.get(`/delivery-schedules/next-delivery/${storeId}`).then((res) => unwrap<NextDeliveryDto>(res)),

  addException: (id: string, data: CreateExceptionRequest) =>
    apiClient.post(`/delivery-schedules/${id}/exceptions`, data).then((res) => unwrap<ScheduleDto>(res)),

  removeException: (id: string, exceptionId: string) =>
    apiClient.delete(`/delivery-schedules/${id}/exceptions/${exceptionId}`).then((res) => unwrap<ScheduleDto>(res)),
};
