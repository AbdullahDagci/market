import apiClient from '../../../lib/api/client';
import type { LoginRequest, LoginResponse, WarehouseOption } from '../types/auth';

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/login', data);
    return (response as { data: LoginResponse }).data;
  },
  getWarehouses: async (): Promise<WarehouseOption[]> => {
    const response = await apiClient.get('/warehouses/select');
    return (response as { data: WarehouseOption[] }).data ?? [];
  },
};
