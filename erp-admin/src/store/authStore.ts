import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserDto {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  isActive: boolean;
  roles: string[];
  permissions: string[];
  storeScopes: string[];
  warehouseScopes: string[];
  lastLoginAt?: string;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserDto | null;
  permissions: string[];
  setAuth: (accessToken: string, refreshToken: string, user: UserDto) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      permissions: [],
      setAuth: (accessToken, refreshToken, user) =>
        set({ accessToken, refreshToken, user, permissions: user.permissions || [] }),
      logout: () =>
        set({ accessToken: null, refreshToken: null, user: null, permissions: [] }),
      hasPermission: (p) => get().permissions.includes(p),
    }),
    { name: 'auth-storage' }
  )
);
