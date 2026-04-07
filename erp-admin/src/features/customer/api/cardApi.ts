import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  CardDto,
  CreateCardRequest,
  BulkCreateCardRequest,
  CardLoadRequest,
  CardTransferRequest,
  CardTransactionDto,
  CardFilter,
} from '../types/card';

export const cardKeys = {
  all: ['cards'] as const,
  lists: () => [...cardKeys.all, 'list'] as const,
  list: (params: CardFilter) => [...cardKeys.lists(), params] as const,
  details: () => [...cardKeys.all, 'detail'] as const,
  detail: (id: string) => [...cardKeys.details(), id] as const,
  transactions: (id: string) => [...cardKeys.detail(id), 'transactions'] as const,
};

export const cardApi = {
  getAll: (params: CardFilter) =>
    apiClient
      .get('/cards', { params })
      .then((res) => unwrapPaged<CardDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/cards/${id}`).then((res) => unwrap<CardDto>(res)),

  create: (data: CreateCardRequest) =>
    apiClient.post('/cards', data).then((res) => unwrap<CardDto>(res)),

  bulkCreate: (data: BulkCreateCardRequest) =>
    apiClient.post('/cards/bulk', data).then((res) => unwrap<CardDto[]>(res)),

  load: (id: string, data: CardLoadRequest) =>
    apiClient.post(`/cards/${id}/load`, data).then((res) => unwrap<CardDto>(res)),

  transfer: (id: string, data: CardTransferRequest) =>
    apiClient.post(`/cards/${id}/transfer`, data).then((res) => unwrap<void>(res)),

  block: (id: string) =>
    apiClient.post(`/cards/${id}/block`).then((res) => unwrap<CardDto>(res)),

  activate: (id: string) =>
    apiClient.post(`/cards/${id}/activate`).then((res) => unwrap<CardDto>(res)),

  getTransactions: (id: string) =>
    apiClient
      .get(`/cards/${id}/transactions`)
      .then((res) => unwrap<CardTransactionDto[]>(res)),

  getByCustomer: (customerId: string) =>
    apiClient
      .get('/cards', { params: { customerId } })
      .then((res) => unwrap<CardDto[]>(res)),
};
