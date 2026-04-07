import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { countingKeys, countingApi } from '../api/countingApi';
import type {
  StockCountFilter,
  CreateStockCountRequest,
  UpdateStockCountRequest,
  CompleteStockCountRequest,
} from '../types/counting';

export function useStockCounts(params: StockCountFilter) {
  return useQuery({
    queryKey: countingKeys.list(params),
    queryFn: () => countingApi.getAll(params),
  });
}

export function useStockCount(id: string) {
  return useQuery({
    queryKey: countingKeys.detail(id),
    queryFn: () => countingApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateStockCount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStockCountRequest) => countingApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: countingKeys.lists() });
      toast.success('Sayım oluşturuldu');
    },
    onError: () => toast.error('Sayım oluşturulamadı'),
  });
}

export function useUpdateStockCount(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateStockCountRequest) => countingApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: countingKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: countingKeys.lists() });
      toast.success('Sayım güncellendi');
    },
    onError: () => toast.error('Sayım güncellenemedi'),
  });
}

export function useCompleteStockCount(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CompleteStockCountRequest) => countingApi.complete(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: countingKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: countingKeys.lists() });
      toast.success('Sayım tamamlandı');
    },
    onError: () => toast.error('Sayım tamamlanamadı'),
  });
}

export function useApproveStockCount(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => countingApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: countingKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: countingKeys.lists() });
      toast.success('Sayım onaylandı');
    },
    onError: () => toast.error('Sayım onaylanamadı'),
  });
}
