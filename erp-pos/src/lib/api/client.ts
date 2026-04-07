import axios from 'axios';
import type { ApiResponse } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5184/api/v1';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Request interceptor: JWT token ekle
apiClient.interceptors.request.use((config) => {
  const raw = localStorage.getItem('pos-auth-storage');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const token = parsed?.state?.accessToken;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // ignore
    }
  }
  return config;
});

// Response interceptor: envelope unwrap
apiClient.interceptors.response.use(
  (response) => {
    const data = response.data as ApiResponse<unknown>;
    if (data && typeof data === 'object' && 'success' in data) {
      if (!data.success && data.errors?.length) {
        return Promise.reject(new Error(data.errors.join(', ')));
      }
      return data.data as never;
    }
    return response.data;
  },
  async (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('pos-auth-storage');
      window.location.href = '/login';
    }
    const message =
      error.response?.data?.errors?.[0] ||
      error.response?.data?.message ||
      error.message ||
      'Beklenmeyen bir hata oluştu';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
