import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { brandApi, brandKeys } from '../api/brandApi';
import type { BrandFilter, CreateBrandRequest, UpdateBrandRequest } from '../types/brand';

export function useBrands(params: BrandFilter) {
  return useQuery({
    queryKey: brandKeys.list(params),
    queryFn: () => brandApi.getAll(params),
  });
}

export function useCreateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBrandRequest) => brandApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.lists() });
      toast.success('Marka oluşturuldu');
    },
    onError: () => toast.error('Marka oluşturulamadı'),
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBrandRequest }) =>
      brandApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.lists() });
      toast.success('Marka güncellendi');
    },
    onError: () => toast.error('Marka güncellenemedi'),
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.lists() });
      toast.success('Marka silindi');
    },
    onError: () => toast.error('Marka silinemedi'),
  });
}
