import apiClient from '../../../lib/api/client';
import type {
  TransferOrderSummary,
  PickingLineItem,
  ReceivingLineItem,
  PickItemRequest,
  ReceiveTransferItemRequest,
} from '../types/transfer';

export const transferApi = {
  getPickingList: async (): Promise<TransferOrderSummary[]> => {
    const response = await apiClient.get('/transfer-orders?status=Approved');
    return (response as { data: TransferOrderSummary[] }).data ?? [];
  },
  getPickingLines: async (toId: string): Promise<PickingLineItem[]> => {
    const response = await apiClient.get(`/mobile/transfers/${toId}/picking-lines`);
    return (response as { data: PickingLineItem[] }).data ?? [];
  },
  pickItem: async (toId: string, data: PickItemRequest): Promise<void> => {
    await apiClient.post(`/mobile/transfers/${toId}/pick`, data, {
      headers: { 'X-Offline-Action': 'transfer_receive' },
    });
  },
  getReceivingList: async (): Promise<TransferOrderSummary[]> => {
    const response = await apiClient.get('/transfer-shipments');
    return (response as { data: TransferOrderSummary[] }).data ?? [];
  },
  getReceivingLines: async (toId: string): Promise<ReceivingLineItem[]> => {
    const response = await apiClient.get(`/mobile/transfers/${toId}/receiving-lines`);
    return (response as { data: ReceivingLineItem[] }).data ?? [];
  },
  receiveTransferItem: async (toId: string, data: ReceiveTransferItemRequest): Promise<void> => {
    await apiClient.post(`/mobile/transfers/${toId}/receive`, data, {
      headers: { 'X-Offline-Action': 'transfer_receive' },
    });
  },
};
