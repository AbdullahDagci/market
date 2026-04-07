import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sessionApi } from '../api/sessionApi';
import type { OpenSessionRequest, CloseSessionRequest } from '../types/session';
import toast from 'react-hot-toast';

export const sessionKeys = {
  all: ['session'] as const,
  stores: () => [...sessionKeys.all, 'stores'] as const,
  registers: (storeId: string) => [...sessionKeys.all, 'registers', storeId] as const,
  active: (registerId: string) => [...sessionKeys.all, 'active', registerId] as const,
  summary: (sessionId: string) => [...sessionKeys.all, 'summary', sessionId] as const,
};

export function useStores() {
  return useQuery({
    queryKey: sessionKeys.stores(),
    queryFn: sessionApi.getStores,
  });
}

export function useCashRegisters(storeId: string) {
  return useQuery({
    queryKey: sessionKeys.registers(storeId),
    queryFn: () => sessionApi.getCashRegisters(storeId),
    enabled: !!storeId,
  });
}

export function useActiveSession(storeId: string, cashRegisterId: string) {
  return useQuery({
    queryKey: sessionKeys.active(cashRegisterId),
    queryFn: () => sessionApi.getActiveSession(storeId, cashRegisterId),
    enabled: !!storeId && !!cashRegisterId,
  });
}

export function useSessionSummary(sessionId: string) {
  return useQuery({
    queryKey: sessionKeys.summary(sessionId),
    queryFn: () => sessionApi.getSessionSummary(sessionId),
    enabled: !!sessionId,
  });
}

export function useOpenSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: OpenSessionRequest) => sessionApi.openSession(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.all });
      toast.success('Kasa oturumu açıldı');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useCloseSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, data }: { sessionId: string; data: CloseSessionRequest }) =>
      sessionApi.closeSession(sessionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.all });
      toast.success('Kasa oturumu kapatıldı');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}
