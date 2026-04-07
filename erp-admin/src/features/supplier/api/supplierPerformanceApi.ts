import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  PerformanceScoreDto,
  PerformanceLogDto,
  SupplierRankingDto,
  SupplierSuggestionDto,
  PerformanceFilter,
} from '../types/supplierPerformance';

export const performanceKeys = {
  all: ['supplier-performance'] as const,
  scores: (supplierId: string) =>
    [...performanceKeys.all, 'scores', supplierId] as const,
  logs: (supplierId: string, params: PerformanceFilter) =>
    [...performanceKeys.all, 'logs', supplierId, params] as const,
  ranking: () => [...performanceKeys.all, 'ranking'] as const,
  suggest: (productId: string) =>
    [...performanceKeys.all, 'suggest', productId] as const,
};

export const supplierPerformanceApi = {
  getPerformance: (supplierId: string, months?: number) =>
    apiClient
      .get(`/suppliers/${supplierId}/performance`, {
        params: months ? { months } : undefined,
      })
      .then((res) => unwrap<PerformanceScoreDto[]>(res)),

  getPerformanceLogs: (supplierId: string, params: PerformanceFilter) =>
    apiClient
      .get(`/suppliers/${supplierId}/performance/logs`, { params })
      .then((res) => unwrapPaged<PerformanceLogDto>(res)),

  getRanking: () =>
    apiClient
      .get('/suppliers/performance/ranking')
      .then((res) => unwrap<SupplierRankingDto[]>(res)),

  recalculate: (supplierId: string, period: string) =>
    apiClient
      .post(`/suppliers/${supplierId}/performance/recalculate`, { period })
      .then((res) => unwrap<PerformanceScoreDto>(res)),

  suggestSupplier: (productId: string) =>
    apiClient
      .get(`/suppliers/performance/suggest/${productId}`)
      .then((res) => unwrap<SupplierSuggestionDto[]>(res)),
};
