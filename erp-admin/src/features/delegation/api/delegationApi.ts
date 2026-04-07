import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  DelegationDto,
  DelegationListDto,
  CreateDelegationRequest,
  DelegationFilter,
} from '../types/delegation';

export const delegationKeys = {
  all: ['delegations'] as const,
  lists: () => [...delegationKeys.all, 'list'] as const,
  list: (params: DelegationFilter) => [...delegationKeys.lists(), params] as const,
  details: () => [...delegationKeys.all, 'detail'] as const,
  detail: (id: string) => [...delegationKeys.details(), id] as const,
  myDelegations: () => [...delegationKeys.all, 'my-delegations'] as const,
  myGiven: () => [...delegationKeys.all, 'my-given'] as const,
};

export const delegationApi = {
  getAll: (params: DelegationFilter) =>
    apiClient
      .get('/delegations', { params })
      .then((res) => unwrapPaged<DelegationListDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/delegations/${id}`).then((res) => unwrap<DelegationDto>(res)),

  create: (data: CreateDelegationRequest) =>
    apiClient.post('/delegations', data).then((res) => unwrap<DelegationDto>(res)),

  revoke: (id: string) =>
    apiClient.put(`/delegations/${id}/revoke`).then((res) => unwrap<DelegationDto>(res)),

  getMyDelegations: () =>
    apiClient
      .get('/delegations/my-delegations')
      .then((res) => unwrap<DelegationListDto[]>(res)),

  getMyGiven: () =>
    apiClient
      .get('/delegations/my-given')
      .then((res) => unwrap<DelegationListDto[]>(res)),
};
