import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserDto {
  id: string;
  email: string;
  fullName: string;
  warehouseId?: string;
  warehouseName?: string;
  roles: string[];
  permissions: string[];
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserDto | null;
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
      setAuth: (accessToken, refreshToken, user) =>
        set({ accessToken, refreshToken, user }),
      logout: () => set({ accessToken: null, refreshToken: null, user: null }),
      hasPermission: (permission) => {
        const { user } = get();
        if (!user) return false;
        return user.permissions.includes(permission) || user.roles.includes('Admin');
      },
    }),
    { name: 'auth-storage' }
  )
);
