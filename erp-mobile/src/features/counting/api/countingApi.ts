import apiClient from '../../../lib/api/client';
import type { CountSession, CountItem, CountItemRequest } from '../types/counting';

export const countingApi = {
  getActiveSessions: async (): Promise<CountSession[]> => {
    const response = await apiClient.get('/stock-counts?status=InProgress');
    return (response as { data: CountSession[] }).data ?? [];
  },
  getSessionItems: async (sessionId: string): Promise<CountItem[]> => {
    const response = await apiClient.get(`/mobile/counting/${sessionId}/items`);
    return (response as { data: CountItem[] }).data ?? [];
  },
  countItem: async (sessionId: string, data: CountItemRequest): Promise<void> => {
    await apiClient.post(`/mobile/counting/${sessionId}/count`, data, {
      headers: { 'X-Offline-Action': 'count_item' },
    });
  },
};
