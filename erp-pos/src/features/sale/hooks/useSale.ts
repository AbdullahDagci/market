import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { saleApi, fiscalApi } from '../api/saleApi';
import type { CreateSaleRequest, CreateReturnRequest } from '../types/sale';
import toast from 'react-hot-toast';

export const saleKeys = {
  all: ['sale'] as const,
  quickProducts: (categoryId?: string) => [...saleKeys.all, 'quick', categoryId] as const,
  categories: () => [...saleKeys.all, 'categories'] as const,
  fiscalStatus: () => [...saleKeys.all, 'fiscal-status'] as const,
};

export function useQuickProducts(categoryId?: string) {
  return useQuery({
    queryKey: saleKeys.quickProducts(categoryId),
    queryFn: () => saleApi.getQuickProducts(categoryId),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: saleKeys.categories(),
    queryFn: saleApi.getCategories,
  });
}

export function useFiscalStatus() {
  return useQuery({
    queryKey: saleKeys.fiscalStatus(),
    queryFn: fiscalApi.getStatus,
    refetchInterval: 30000,
  });
}

export function useCreateSale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSaleRequest) => saleApi.createSale(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: saleKeys.all });
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useCreateReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateReturnRequest) => saleApi.createReturn(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: saleKeys.all });
      toast.success('İade işlemi tamamlandı');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function usePrintReceipt() {
  return useMutation({
    mutationFn: (saleId: string) => fiscalApi.printReceipt(saleId),
    onError: (error: Error) => toast.error(`Fiş yazdırılamadı: ${error.message}`),
  });
}

export function usePrintZReport() {
  return useMutation({
    mutationFn: (sessionId: string) => fiscalApi.printZReport(sessionId),
    onSuccess: () => toast.success('Z Raporu yazdırıldı'),
    onError: (error: Error) => toast.error(error.message),
  });
}

export function usePrintXReport() {
  return useMutation({
    mutationFn: (sessionId: string) => fiscalApi.printXReport(sessionId),
    onSuccess: () => toast.success('X Raporu yazdırıldı'),
    onError: (error: Error) => toast.error(error.message),
  });
}
