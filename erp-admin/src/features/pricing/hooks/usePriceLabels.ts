import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { priceLabelApi, labelKeys } from '../api/priceLabelApi';
import type {
  PriceLabelBatchFilter,
  GenerateLabelBatchRequest,
} from '../types/priceLabel';

export function usePriceLabelBatches(params: PriceLabelBatchFilter) {
  return useQuery({
    queryKey: labelKeys.list(params),
    queryFn: () => priceLabelApi.getBatches(params),
  });
}

export function usePriceLabelBatch(id: string) {
  return useQuery({
    queryKey: labelKeys.detail(id),
    queryFn: () => priceLabelApi.getBatchById(id),
    enabled: !!id,
  });
}

export function useGenerateLabelBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: GenerateLabelBatchRequest) => priceLabelApi.generateBatch(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: labelKeys.lists() });
      toast.success('Etiket batch oluşturuldu');
    },
    onError: () => toast.error('Etiket batch oluşturulamadı'),
  });
}

export function useMarkItemPrinted() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => priceLabelApi.markItemPrinted(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: labelKeys.all });
      toast.success('Etiket yazdırıldı olarak işaretlendi');
    },
    onError: () => toast.error('İşlem başarısız'),
  });
}
