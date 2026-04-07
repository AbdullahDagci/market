import apiClient from '../../../lib/api/client';
import type { PurchaseOrderSummary, POLineItem, ReceiveItemRequest } from '../types/goodsReceipt';

export const goodsReceiptApi = {
  getPendingOrders: async (): Promise<PurchaseOrderSummary[]> => {
    const response = await apiClient.get('/purchase-orders?status=Approved');
    return (response as { data: PurchaseOrderSummary[] }).data ?? [];
  },
  getOrderLines: async (poId: string): Promise<POLineItem[]> => {
    const response = await apiClient.get(`/mobile/goods-receipts/${poId}/lines`);
    return (response as { data: POLineItem[] }).data ?? [];
  },
  receiveItem: async (poId: string, data: ReceiveItemRequest): Promise<void> => {
    await apiClient.post(`/mobile/goods-receipts/${poId}/receive`, data, {
      headers: { 'X-Offline-Action': 'goods_receipt' },
    });
  },
};
