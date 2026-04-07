import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserDto {
  id: string;
  fullName: string;
  email: string;
  pin?: string;
  permissions: string[];
}

export interface StoreDto {
  id: string;
  name: string;
  code: string;
}

export interface CashRegisterDto {
  id: string;
  name: string;
  code: string;
  storeId: string;
}

interface AuthState {
  accessToken: string | null;
  user: UserDto | null;
  store: StoreDto | null;
  cashRegister: CashRegisterDto | null;
  setAuth: (token: string, user: UserDto) => void;
  setStore: (store: StoreDto) => void;
  setCashRegister: (register: CashRegisterDto) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      user: null,
      store: null,
      cashRegister: null,
      setAuth: (token, user) => set({ accessToken: token, user }),
      setStore: (store) => set({ store }),
      setCashRegister: (cashRegister) => set({ cashRegister }),
      logout: () =>
        set({
          accessToken: null,
          user: null,
          store: null,
          cashRegister: null,
        }),
      hasPermission: (p) => get().user?.permissions?.includes(p) ?? false,
    }),
    { name: 'pos-auth-storage' }
  )
);
