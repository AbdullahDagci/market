import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { wasteKeys, wasteApi } from '../api/wasteApi';
import type {
  WasteRecordFilter,
  CreateWasteRecordRequest,
  UpdateWasteRecordRequest,
} from '../types/waste';

export function useWasteRecords(params: WasteRecordFilter) {
  return useQuery({
    queryKey: wasteKeys.list(params),
    queryFn: () => wasteApi.getAll(params),
  });
}

export function useWasteRecord(id: string) {
  return useQuery({
    queryKey: wasteKeys.detail(id),
    queryFn: () => wasteApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateWasteRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateWasteRecordRequest) => wasteApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wasteKeys.lists() });
      toast.success('Fire kaydı oluşturuldu');
    },
    onError: () => toast.error('Fire kaydı oluşturulamadı'),
  });
}

export function useUpdateWasteRecord(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateWasteRecordRequest) => wasteApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wasteKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: wasteKeys.lists() });
      toast.success('Fire kaydı güncellendi');
    },
    onError: () => toast.error('Fire kaydı güncellenemedi'),
  });
}

export function useSubmitWasteRecord(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => wasteApi.submit(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wasteKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: wasteKeys.lists() });
      toast.success('Fire kaydı gönderildi');
    },
    onError: () => toast.error('Fire kaydı gönderilemedi'),
  });
}

export function useApproveWasteRecord(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => wasteApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wasteKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: wasteKeys.lists() });
      toast.success('Fire kaydı onaylandı');
    },
    onError: () => toast.error('Fire kaydı onaylanamadı'),
  });
}

export function useRejectWasteRecord(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => wasteApi.reject(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wasteKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: wasteKeys.lists() });
      toast.success('Fire kaydı reddedildi');
    },
    onError: () => toast.error('Fire kaydı reddedilemedi'),
  });
}
