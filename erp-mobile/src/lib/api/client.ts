import axios from 'axios';
import { API_URL } from '../constants';
import { addToSyncQueue } from '../offline/syncQueue';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

apiClient.interceptors.request.use((config) => {
  const stored = localStorage.getItem('auth-storage');
  if (stored) {
    try {
      const { state } = JSON.parse(stored);
      if (state?.accessToken) {
        config.headers.Authorization = `Bearer ${state.accessToken}`;
      }
    } catch {}
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (error.response?.status === 401) {
      const stored = localStorage.getItem('auth-storage');
      if (stored) {
        try {
          const { state } = JSON.parse(stored);
          if (state?.refreshToken) {
            const res = await axios.post(`${API_URL}/auth/refresh`, {
              refreshToken: state.refreshToken,
            });
            if (res.data?.data) {
              const newState = {
                ...state,
                accessToken: res.data.data.accessToken,
                refreshToken: res.data.data.refreshToken,
              };
              localStorage.setItem(
                'auth-storage',
                JSON.stringify({ state: newState, version: 0 })
              );
              error.config.headers.Authorization = `Bearer ${res.data.data.accessToken}`;
              return apiClient(error.config);
            }
          }
        } catch {
          localStorage.removeItem('auth-storage');
          window.location.href = '/login';
        }
      }
    }

    if (!navigator.onLine && error.config?.method !== 'get') {
      await addToSyncQueue({
        type: error.config?.headers?.['X-Offline-Action'] || 'unknown',
        payload: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data ? JSON.parse(error.config.data) : undefined,
        },
      });
      return { success: true, data: null, errors: null, meta: null, _offline: true };
    }

    return Promise.reject(error);
  }
);

export default apiClient;
