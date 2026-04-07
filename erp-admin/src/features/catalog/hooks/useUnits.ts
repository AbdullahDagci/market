import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { unitApi, unitKeys } from '../api/unitApi';
import type { UnitFilter, CreateUnitRequest, UpdateUnitRequest } from '../types/unit';

export function useUnits(params: UnitFilter) {
  return useQuery({
    queryKey: unitKeys.list(params),
    queryFn: () => unitApi.getAll(params),
  });
}

export function useCreateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUnitRequest) => unitApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: unitKeys.lists() });
      toast.success('Birim oluşturuldu');
    },
    onError: () => toast.error('Birim oluşturulamadı'),
  });
}

export function useUpdateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUnitRequest }) =>
      unitApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: unitKeys.lists() });
      toast.success('Birim güncellendi');
    },
    onError: () => toast.error('Birim güncellenemedi'),
  });
}

export function useDeleteUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unitApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: unitKeys.lists() });
      toast.success('Birim silindi');
    },
    onError: () => toast.error('Birim silinemedi'),
  });
}
