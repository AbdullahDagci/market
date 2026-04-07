import { useQuery } from '@tanstack/react-query';
import { saleApi, saleKeys } from '../api/saleApi';
import type { SaleFilter } from '../types/sale';

export function useSales(params: SaleFilter) {
  return useQuery({
    queryKey: saleKeys.list(params),
    queryFn: () => saleApi.getAll(params),
  });
}

export function useSale(id: string) {
  return useQuery({
    queryKey: saleKeys.detail(id),
    queryFn: () => saleApi.getById(id),
    enabled: !!id,
  });
}
