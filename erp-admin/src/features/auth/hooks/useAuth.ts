import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { authApi } from '../api/authApi';

export function useAuth() {
  const navigate = useNavigate();
  const { accessToken, user, setAuth, logout: storeLogout, hasPermission } = useAuthStore();

  const login = useCallback(
    async (email: string, password: string) => {
      const res: any = await authApi.login({ email, password });
      // Interceptor envelope'u açıyor: res = { success, data, errors, meta }
      const loginData = res.data ?? res;

      // JWT'den permissions çıkar (backend token'a permission claim ekliyor)
      const tokenPayload = JSON.parse(atob(loginData.accessToken.split('.')[1]));
      const permissions = Array.isArray(tokenPayload.permission)
        ? tokenPayload.permission
        : tokenPayload.permission ? [tokenPayload.permission] : [];

      const userWithPermissions = { ...loginData.user, permissions };

      storeLogout();
      setAuth(loginData.accessToken, loginData.refreshToken, userWithPermissions);
      navigate('/');
    },
    [navigate, setAuth, storeLogout]
  );

  const logout = useCallback(async () => {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (refreshToken) {
      try {
        await authApi.revoke(refreshToken);
      } catch {
        // ignore revoke errors
      }
    }
    storeLogout();
    navigate('/login');
  }, [navigate, storeLogout]);

  return {
    login,
    logout,
    hasPermission,
    isAuthenticated: !!accessToken,
    user,
  };
}
