import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  priceListApi,
  priceListKeys,
  storeOverrideApi,
  storeOverrideKeys,
  promotionApi,
  promotionKeys,
  priceHistoryApi,
  priceHistoryKeys,
} from '../api/pricingApi';
import type {
  PriceListFilter,
  CreatePriceListRequest,
  UpdatePriceListRequest,
  CreatePriceListItemRequest,
  UpdatePriceListItemRequest,
  StoreOverrideFilter,
  CreateStoreOverrideRequest,
  PromotionFilter,
  CreatePromotionRequest,
  UpdatePromotionRequest,
  PriceHistoryFilter,
} from '../types/pricing';

// --- Price List Hooks ---

export function usePriceLists(params: PriceListFilter) {
  return useQuery({
    queryKey: priceListKeys.list(params),
    queryFn: () => priceListApi.getAll(params),
  });
}

export function usePriceList(id: string) {
  return useQuery({
    queryKey: priceListKeys.detail(id),
    queryFn: () => priceListApi.getById(id),
    enabled: !!id,
  });
}

export function useCreatePriceList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePriceListRequest) => priceListApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: priceListKeys.lists() });
      toast.success('Fiyat listesi oluşturuldu');
    },
    onError: () => toast.error('Fiyat listesi oluşturulamadı'),
  });
}

export function useUpdatePriceList(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdatePriceListRequest) => priceListApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: priceListKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: priceListKeys.lists() });
      toast.success('Fiyat listesi güncellendi');
    },
    onError: () => toast.error('Fiyat listesi güncellenemedi'),
  });
}

export function useDeletePriceList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => priceListApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: priceListKeys.lists() });
      toast.success('Fiyat listesi silindi');
    },
    onError: () => toast.error('Fiyat listesi silinemedi'),
  });
}

// Price List Item Hooks

export function useAddPriceListItem(priceListId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePriceListItemRequest) => priceListApi.addItem(priceListId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: priceListKeys.detail(priceListId) });
      toast.success('Kalem eklendi');
    },
    onError: () => toast.error('Kalem eklenemedi'),
  });
}

export function useUpdatePriceListItem(priceListId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, data }: { itemId: string; data: UpdatePriceListItemRequest }) =>
      priceListApi.updateItem(priceListId, itemId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: priceListKeys.detail(priceListId) });
      toast.success('Kalem güncellendi');
    },
    onError: () => toast.error('Kalem güncellenemedi'),
  });
}

export function useDeletePriceListItem(priceListId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => priceListApi.deleteItem(priceListId, itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: priceListKeys.detail(priceListId) });
      toast.success('Kalem silindi');
    },
    onError: () => toast.error('Kalem silinemedi'),
  });
}

// --- Store Override Hooks ---

export function useStoreOverrides(params: StoreOverrideFilter) {
  return useQuery({
    queryKey: storeOverrideKeys.list(params),
    queryFn: () => storeOverrideApi.getAll(params),
  });
}

export function useCreateStoreOverride() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStoreOverrideRequest) => storeOverrideApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeOverrideKeys.lists() });
      toast.success('Mağaza fiyat tanımı oluşturuldu');
    },
    onError: () => toast.error('Mağaza fiyat tanımı oluşturulamadı'),
  });
}

export function useDeleteStoreOverride() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => storeOverrideApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeOverrideKeys.lists() });
      toast.success('Mağaza fiyat tanımı silindi');
    },
    onError: () => toast.error('Mağaza fiyat tanımı silinemedi'),
  });
}

// --- Promotion Hooks ---

export function usePromotions(params: PromotionFilter) {
  return useQuery({
    queryKey: promotionKeys.list(params),
    queryFn: () => promotionApi.getAll(params),
  });
}

export function usePromotion(id: string) {
  return useQuery({
    queryKey: promotionKeys.detail(id),
    queryFn: () => promotionApi.getById(id),
    enabled: !!id,
  });
}

export function useCreatePromotion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePromotionRequest) => promotionApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      toast.success('Promosyon oluşturuldu');
    },
    onError: () => toast.error('Promosyon oluşturulamadı'),
  });
}

export function useUpdatePromotion(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdatePromotionRequest) => promotionApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      toast.success('Promosyon güncellendi');
    },
    onError: () => toast.error('Promosyon güncellenemedi'),
  });
}

export function useDeletePromotion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => promotionApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      toast.success('Promosyon silindi');
    },
    onError: () => toast.error('Promosyon silinemedi'),
  });
}

// --- Price History Hooks ---

export function usePriceHistory(params: PriceHistoryFilter) {
  return useQuery({
    queryKey: priceHistoryKeys.list(params),
    queryFn: () => priceHistoryApi.getAll(params),
  });
}
