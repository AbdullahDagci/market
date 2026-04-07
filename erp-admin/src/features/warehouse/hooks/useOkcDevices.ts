import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { okcDeviceApi, okcDeviceKeys } from '../api/okcDeviceApi';
import type {
  OkcDeviceFilter,
  CreateOkcDeviceRequest,
  UpdateOkcDeviceRequest,
  ChangeOkcStatusRequest,
} from '../types/okcDevice';

export function useOkcDevices(params: OkcDeviceFilter) {
  return useQuery({
    queryKey: okcDeviceKeys.list(params),
    queryFn: () => okcDeviceApi.getAll(params),
  });
}

export function useOkcDevice(id: string) {
  return useQuery({
    queryKey: okcDeviceKeys.detail(id),
    queryFn: () => okcDeviceApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateOkcDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOkcDeviceRequest) => okcDeviceApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: okcDeviceKeys.lists() });
      toast.success('ÖKC cihazı oluşturuldu');
    },
    onError: () => toast.error('ÖKC cihazı oluşturulamadı'),
  });
}

export function useUpdateOkcDevice(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateOkcDeviceRequest) => okcDeviceApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: okcDeviceKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: okcDeviceKeys.lists() });
      toast.success('ÖKC cihazı güncellendi');
    },
    onError: () => toast.error('ÖKC cihazı güncellenemedi'),
  });
}

export function useDeleteOkcDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => okcDeviceApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: okcDeviceKeys.lists() });
      toast.success('ÖKC cihazı silindi');
    },
    onError: () => toast.error('ÖKC cihazı silinemedi'),
  });
}

export function useChangeOkcStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ChangeOkcStatusRequest) =>
      okcDeviceApi.changeStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: okcDeviceKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: okcDeviceKeys.lists() });
      toast.success('ÖKC durumu güncellendi');
    },
    onError: () => toast.error('ÖKC durumu güncellenemedi'),
  });
}

export function useOkcZReports(deviceId: string) {
  return useQuery({
    queryKey: okcDeviceKeys.zReports(deviceId),
    queryFn: () => okcDeviceApi.getZReports(deviceId),
    enabled: !!deviceId,
  });
}
