import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { delegationApi, delegationKeys } from '../api/delegationApi';
import type { DelegationFilter, CreateDelegationRequest } from '../types/delegation';

export function useDelegations(params: DelegationFilter) {
  return useQuery({
    queryKey: delegationKeys.list(params),
    queryFn: () => delegationApi.getAll(params),
  });
}

export function useDelegation(id: string) {
  return useQuery({
    queryKey: delegationKeys.detail(id),
    queryFn: () => delegationApi.getById(id),
    enabled: !!id,
  });
}

export function useMyDelegations() {
  return useQuery({
    queryKey: delegationKeys.myDelegations(),
    queryFn: () => delegationApi.getMyDelegations(),
  });
}

export function useMyGiven() {
  return useQuery({
    queryKey: delegationKeys.myGiven(),
    queryFn: () => delegationApi.getMyGiven(),
  });
}

export function useCreateDelegation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDelegationRequest) => delegationApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: delegationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: delegationKeys.myGiven() });
      toast.success('Vekalet oluşturuldu');
    },
    onError: () => toast.error('Vekalet oluşturulamadı'),
  });
}

export function useRevokeDelegation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => delegationApi.revoke(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: delegationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: delegationKeys.myGiven() });
      queryClient.invalidateQueries({ queryKey: delegationKeys.myDelegations() });
      toast.success('Vekalet iptal edildi');
    },
    onError: () => toast.error('Vekalet iptal edilemedi'),
  });
}
