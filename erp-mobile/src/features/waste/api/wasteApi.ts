import apiClient from '../../../lib/api/client';
import type { WasteRecordRequest } from '../types/waste';

export const wasteApi = {
  createWasteRecord: async (data: WasteRecordRequest): Promise<void> => {
    await apiClient.post('/waste-records', data, {
      headers: { 'X-Offline-Action': 'waste_item' },
    });
  },
  lookupProduct: async (barcode: string): Promise<{
    id: string;
    name: string;
    barcode: string;
    sku: string;
    unit: string;
    stock: number;
  } | null> => {
    try {
      const response = await apiClient.get(`/mobile/products/barcode/${barcode}`);
      return (response as { data: any }).data ?? null;
    } catch {
      return null;
    }
  },
};
