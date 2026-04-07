import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { storeApi, storeKeys } from '../api/storeApi';
import type {
  StoreFilter,
  CreateStoreRequest,
  UpdateStoreRequest,
  CreateCashRegisterRequest,
  CreateSectionRequest,
} from '../types/store';

export function useStores(params: StoreFilter) {
  return useQuery({
    queryKey: storeKeys.list(params),
    queryFn: () => storeApi.getAll(params),
  });
}

export function useStore(id: string) {
  return useQuery({
    queryKey: storeKeys.detail(id),
    queryFn: () => storeApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStoreRequest) => storeApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeKeys.lists() });
      toast.success('Mağaza oluşturuldu');
    },
    onError: () => toast.error('Mağaza oluşturulamadı'),
  });
}

export function useUpdateStore(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateStoreRequest) => storeApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: storeKeys.lists() });
      toast.success('Mağaza güncellendi');
    },
    onError: () => toast.error('Mağaza güncellenemedi'),
  });
}

export function useDeleteStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => storeApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeKeys.lists() });
      toast.success('Mağaza silindi');
    },
    onError: () => toast.error('Mağaza silinemedi'),
  });
}

// Cash Register hooks
export function useStoreCashRegisters(storeId: string) {
  return useQuery({
    queryKey: storeKeys.cashRegisters(storeId),
    queryFn: () => storeApi.getCashRegisters(storeId),
    enabled: !!storeId,
  });
}

export function useCreateCashRegister(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCashRegisterRequest) =>
      storeApi.createCashRegister(storeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeKeys.detail(storeId) });
      queryClient.invalidateQueries({ queryKey: storeKeys.cashRegisters(storeId) });
      toast.success('Kasa eklendi');
    },
    onError: () => toast.error('Kasa eklenemedi'),
  });
}

export function useDeleteCashRegister(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cashRegisterId: string) =>
      storeApi.deleteCashRegister(storeId, cashRegisterId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeKeys.detail(storeId) });
      queryClient.invalidateQueries({ queryKey: storeKeys.cashRegisters(storeId) });
      toast.success('Kasa silindi');
    },
    onError: () => toast.error('Kasa silinemedi'),
  });
}

// Section hooks
export function useStoreSections(storeId: string) {
  return useQuery({
    queryKey: storeKeys.sections(storeId),
    queryFn: () => storeApi.getSections(storeId),
    enabled: !!storeId,
  });
}

export function useCreateSection(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSectionRequest) =>
      storeApi.createSection(storeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeKeys.detail(storeId) });
      queryClient.invalidateQueries({ queryKey: storeKeys.sections(storeId) });
      toast.success('Bölüm eklendi');
    },
    onError: () => toast.error('Bölüm eklenemedi'),
  });
}

export function useDeleteSection(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sectionId: string) =>
      storeApi.deleteSection(storeId, sectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeKeys.detail(storeId) });
      queryClient.invalidateQueries({ queryKey: storeKeys.sections(storeId) });
      toast.success('Bölüm silindi');
    },
    onError: () => toast.error('Bölüm silinemedi'),
  });
}
