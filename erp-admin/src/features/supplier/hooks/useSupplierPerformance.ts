import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  supplierPerformanceApi,
  performanceKeys,
} from '../api/supplierPerformanceApi';
import type { PerformanceFilter } from '../types/supplierPerformance';

export function useSupplierPerformance(supplierId: string, months?: number) {
  return useQuery({
    queryKey: performanceKeys.scores(supplierId),
    queryFn: () => supplierPerformanceApi.getPerformance(supplierId, months),
    enabled: !!supplierId,
  });
}

export function useSupplierPerformanceLogs(
  supplierId: string,
  params: PerformanceFilter
) {
  return useQuery({
    queryKey: performanceKeys.logs(supplierId, params),
    queryFn: () =>
      supplierPerformanceApi.getPerformanceLogs(supplierId, params),
    enabled: !!supplierId,
  });
}

export function useSupplierRanking() {
  return useQuery({
    queryKey: performanceKeys.ranking(),
    queryFn: () => supplierPerformanceApi.getRanking(),
  });
}

export function useRecalculatePerformance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      supplierId,
      period,
    }: {
      supplierId: string;
      period: string;
    }) => supplierPerformanceApi.recalculate(supplierId, period),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: performanceKeys.scores(variables.supplierId),
      });
      queryClient.invalidateQueries({
        queryKey: performanceKeys.ranking(),
      });
      toast.success('Performans puanı yeniden hesaplandı');
    },
    onError: () => toast.error('Performans puanı hesaplanamadı'),
  });
}

export function useSupplierSuggestion(productId: string) {
  return useQuery({
    queryKey: performanceKeys.suggest(productId),
    queryFn: () => supplierPerformanceApi.suggestSupplier(productId),
    enabled: !!productId,
  });
}
