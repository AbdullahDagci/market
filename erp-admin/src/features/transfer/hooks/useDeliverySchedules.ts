import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { scheduleKeys, deliveryScheduleApi } from '../api/deliveryScheduleApi';
import type {
  CreateScheduleRequest,
  UpdateScheduleRequest,
  CreateExceptionRequest,
  ScheduleFilter,
} from '../types/deliverySchedule';

// ─── Delivery Schedule Hooks ────────────────────────────────────────

export function useSchedules(params: ScheduleFilter) {
  return useQuery({
    queryKey: scheduleKeys.list(params),
    queryFn: () => deliveryScheduleApi.getAll(params),
  });
}

export function useSchedule(id: string) {
  return useQuery({
    queryKey: scheduleKeys.detail(id),
    queryFn: () => deliveryScheduleApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateScheduleRequest) => deliveryScheduleApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
      toast.success('Teslimat takvimi oluşturuldu');
    },
    onError: () => toast.error('Teslimat takvimi oluşturulamadı'),
  });
}

export function useUpdateSchedule(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateScheduleRequest) => deliveryScheduleApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
      toast.success('Teslimat takvimi güncellendi');
    },
    onError: () => toast.error('Teslimat takvimi güncellenemedi'),
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deliveryScheduleApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
      toast.success('Teslimat takvimi silindi');
    },
    onError: () => toast.error('Teslimat takvimi silinemedi'),
  });
}

export function useNextDelivery(storeId: string) {
  return useQuery({
    queryKey: scheduleKeys.nextDelivery(storeId),
    queryFn: () => deliveryScheduleApi.getNextDelivery(storeId),
    enabled: !!storeId,
  });
}

export function useAddScheduleException(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateExceptionRequest) => deliveryScheduleApi.addException(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
      toast.success('İstisna eklendi');
    },
    onError: () => toast.error('İstisna eklenemedi'),
  });
}

export function useRemoveScheduleException(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (exceptionId: string) => deliveryScheduleApi.removeException(id, exceptionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
      toast.success('İstisna kaldırıldı');
    },
    onError: () => toast.error('İstisna kaldırılamadı'),
  });
}
