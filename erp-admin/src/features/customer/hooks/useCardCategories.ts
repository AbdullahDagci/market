import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { cardCategoryApi, cardCategoryKeys } from '../api/cardCategoryApi';
import type { CreateCardCategoryRequest, UpdateCardCategoryRequest } from '../types/card';

export function useCardCategories(params?: { pageNumber?: number; pageSize?: number; search?: string }) {
  return useQuery({
    queryKey: cardCategoryKeys.list(params),
    queryFn: () => cardCategoryApi.getAll(params),
  });
}

export function useCardCategory(id: string) {
  return useQuery({
    queryKey: cardCategoryKeys.detail(id),
    queryFn: () => cardCategoryApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateCardCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCardCategoryRequest) => cardCategoryApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardCategoryKeys.lists() });
      toast.success('Kart kategorisi oluşturuldu');
    },
    onError: () => toast.error('Kart kategorisi oluşturulamadı'),
  });
}

export function useUpdateCardCategory(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateCardCategoryRequest) => cardCategoryApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardCategoryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: cardCategoryKeys.lists() });
      toast.success('Kart kategorisi güncellendi');
    },
    onError: () => toast.error('Kart kategorisi güncellenemedi'),
  });
}

export function useDeleteCardCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cardCategoryApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardCategoryKeys.lists() });
      toast.success('Kart kategorisi silindi');
    },
    onError: () => toast.error('Kart kategorisi silinemedi'),
  });
}
