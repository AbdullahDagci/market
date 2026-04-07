import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  PriceLabelBatchDto,
  PriceLabelBatchListDto,
  PriceLabelBatchFilter,
  GenerateLabelBatchRequest,
  PriceLabelItemDto,
} from '../types/priceLabel';

export const labelKeys = {
  all: ['priceLabels'] as const,
  lists: () => [...labelKeys.all, 'list'] as const,
  list: (params: PriceLabelBatchFilter) => [...labelKeys.lists(), params] as const,
  details: () => [...labelKeys.all, 'detail'] as const,
  detail: (id: string) => [...labelKeys.details(), id] as const,
};

export const priceLabelApi = {
  getBatches: (params: PriceLabelBatchFilter) =>
    apiClient
      .get('/price-labels/batches', { params })
      .then((res) => unwrapPaged<PriceLabelBatchListDto>(res)),

  getBatchById: (id: string) =>
    apiClient.get(`/price-labels/batches/${id}`).then((res) => unwrap<PriceLabelBatchDto>(res)),

  generateBatch: (data: GenerateLabelBatchRequest) =>
    apiClient
      .post('/price-labels/batches', data)
      .then((res) => unwrap<PriceLabelBatchDto>(res)),

  markItemPrinted: (itemId: string) =>
    apiClient
      .patch(`/price-labels/items/${itemId}/printed`)
      .then((res) => unwrap<PriceLabelItemDto>(res)),
};
