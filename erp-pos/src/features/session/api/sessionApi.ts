import apiClient from '../../../lib/api/client';
import type {
  LoginRequest,
  LoginResponse,
  StoreListItem,
  CashRegisterListItem,
  CashSessionDto,
  OpenSessionRequest,
  CloseSessionRequest,
  SessionSummary,
} from '../types/session';

export const sessionApi = {
  login: (data: LoginRequest): Promise<LoginResponse> =>
    apiClient.post('/auth/login', data),

  getStores: (): Promise<StoreListItem[]> =>
    apiClient.get('/stores', { params: { pageSize: 100 } }).then((res: any) => {
      const items = res?.items ?? res;
      return (items as any[]).map((s: any) => ({ id: s.id, name: s.name, code: s.code }));
    }),

  getCashRegisters: (storeId: string): Promise<CashRegisterListItem[]> =>
    apiClient.get(`/stores/${storeId}/cash-registers`).then((res: any) => {
      const items = Array.isArray(res) ? res : res?.items ?? res;
      return (items as any[]).map((r: any) => ({
        id: r.id,
        name: r.name ?? r.registerNumber,
        code: r.registerNumber ?? r.code,
        storeId,
        isActive: r.isActive,
      }));
    }),

  getActiveSession: (storeId: string, registerId: string): Promise<CashSessionDto | null> =>
    apiClient.get(`/cash-sessions/active?storeId=${storeId}&registerId=${registerId}`),

  openSession: (data: OpenSessionRequest): Promise<CashSessionDto> =>
    apiClient.post('/cash-sessions', data),

  closeSession: (sessionId: string, data: CloseSessionRequest): Promise<CashSessionDto> =>
    apiClient.put(`/cash-sessions/${sessionId}/close`, data),

  getSessionSummary: (sessionId: string): Promise<SessionSummary> =>
    apiClient.get(`/cash-sessions/${sessionId}/summary`),
};
