import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { taxProfileApi, taxProfileKeys } from '../api/taxProfileApi';
import type { TaxProfileFilter, CreateTaxProfileRequest, UpdateTaxProfileRequest } from '../types/taxProfile';

export function useTaxProfiles(params: TaxProfileFilter) {
  return useQuery({
    queryKey: taxProfileKeys.list(params),
    queryFn: () => taxProfileApi.getAll(params),
  });
}

export function useCreateTaxProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTaxProfileRequest) => taxProfileApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taxProfileKeys.lists() });
      toast.success('Vergi profili oluşturuldu');
    },
    onError: () => toast.error('Vergi profili oluşturulamadı'),
  });
}

export function useUpdateTaxProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaxProfileRequest }) =>
      taxProfileApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taxProfileKeys.lists() });
      toast.success('Vergi profili güncellendi');
    },
    onError: () => toast.error('Vergi profili güncellenemedi'),
  });
}

export function useDeleteTaxProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taxProfileApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taxProfileKeys.lists() });
      toast.success('Vergi profili silindi');
    },
    onError: () => toast.error('Vergi profili silinemedi'),
  });
}
