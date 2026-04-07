import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { cardApi, cardKeys } from '../api/cardApi';
import type {
  CardFilter,
  CreateCardRequest,
  BulkCreateCardRequest,
  CardLoadRequest,
  CardTransferRequest,
} from '../types/card';

export function useCards(params: CardFilter) {
  return useQuery({
    queryKey: cardKeys.list(params),
    queryFn: () => cardApi.getAll(params),
  });
}

export function useCard(id: string) {
  return useQuery({
    queryKey: cardKeys.detail(id),
    queryFn: () => cardApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCardRequest) => cardApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      toast.success('Kart oluşturuldu');
    },
    onError: () => toast.error('Kart oluşturulamadı'),
  });
}

export function useBulkCreateCards() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: BulkCreateCardRequest) => cardApi.bulkCreate(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      toast.success(`${variables.count} adet kart oluşturuldu`);
    },
    onError: () => toast.error('Toplu kart oluşturulamadı'),
  });
}

export function useLoadCard(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CardLoadRequest) => cardApi.load(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: cardKeys.transactions(id) });
      toast.success('Bakiye yüklendi');
    },
    onError: () => toast.error('Bakiye yüklenemedi'),
  });
}

export function useTransferCard(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CardTransferRequest) => cardApi.transfer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      queryClient.invalidateQueries({ queryKey: cardKeys.detail(id) });
      toast.success('Transfer başarılı');
    },
    onError: () => toast.error('Transfer başarısız'),
  });
}

export function useBlockCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cardApi.block(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: cardKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      toast.success('Kart bloke edildi');
    },
    onError: () => toast.error('Kart bloke edilemedi'),
  });
}

export function useActivateCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cardApi.activate(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: cardKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      toast.success('Kart aktifleştirildi');
    },
    onError: () => toast.error('Kart aktifleştirilemedi'),
  });
}

export function useCardTransactions(id: string) {
  return useQuery({
    queryKey: cardKeys.transactions(id),
    queryFn: () => cardApi.getTransactions(id),
    enabled: !!id,
  });
}
