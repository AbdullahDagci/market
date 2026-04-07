import { create } from 'zustand';

interface OfflineState {
  isOnline: boolean;
  syncStatus: 'idle' | 'syncing' | 'error';
  pendingCount: number;
  setOnline: (online: boolean) => void;
  setSyncStatus: (status: 'idle' | 'syncing' | 'error') => void;
  setPendingCount: (count: number) => void;
}

export const useOfflineStore = create<OfflineState>((set) => ({
  isOnline: navigator.onLine,
  syncStatus: 'idle',
  pendingCount: 0,
  setOnline: (isOnline) => set({ isOnline }),
  setSyncStatus: (syncStatus) => set({ syncStatus }),
  setPendingCount: (pendingCount) => set({ pendingCount }),
}));
