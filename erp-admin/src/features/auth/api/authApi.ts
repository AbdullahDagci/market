import apiClient from '../../../lib/api/client';
import type { LoginRequest, LoginResponse, TokenResponse, ChangePasswordRequest, UserDto } from '../types/auth';

export const authApi = {
  login: (data: LoginRequest) => apiClient.post<LoginResponse>('/auth/login', data),
  refresh: (refreshToken: string) => apiClient.post<TokenResponse>('/auth/refresh', { refreshToken }),
  revoke: (refreshToken: string) => apiClient.post('/auth/revoke', { refreshToken }),
  changePassword: (data: ChangePasswordRequest) => apiClient.post('/auth/change-password', data),
  getMe: () => apiClient.get<UserDto>('/auth/me'),
};
