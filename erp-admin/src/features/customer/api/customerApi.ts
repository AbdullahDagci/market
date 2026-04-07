import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  CustomerDto,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerFilter,
  CustomerAddressDto,
  CreateAddressRequest,
  CustomerSaleDto,
  CustomerTransactionDto,
  CustomerPointDto,
} from '../types/customer';

export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (params: CustomerFilter) => [...customerKeys.lists(), params] as const,
  details: () => [...customerKeys.all, 'detail'] as const,
  detail: (id: string) => [...customerKeys.details(), id] as const,
  addresses: (id: string) => [...customerKeys.detail(id), 'addresses'] as const,
  sales: (id: string) => [...customerKeys.detail(id), 'sales'] as const,
  transactions: (id: string) => [...customerKeys.detail(id), 'transactions'] as const,
  points: (id: string) => [...customerKeys.detail(id), 'points'] as const,
};

export const customerApi = {
  getAll: (params: CustomerFilter) =>
    apiClient
      .get('/customers', { params })
      .then((res) => unwrapPaged<CustomerDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/customers/${id}`).then((res) => unwrap<CustomerDto>(res)),

  create: (data: CreateCustomerRequest) =>
    apiClient.post(`/customers`, data).then((res) => unwrap<CustomerDto>(res)),

  update: (id: string, data: UpdateCustomerRequest) =>
    apiClient.put(`/customers/${id}`, data).then((res) => unwrap<CustomerDto>(res)),

  delete: (id: string) => apiClient.delete(`/customers/${id}`),

  search: (query: string) =>
    apiClient
      .get('/customers/search', { params: { q: query } })
      .then((res) => unwrap<CustomerDto[]>(res)),

  // Addresses
  getAddresses: (customerId: string) =>
    apiClient
      .get(`/customers/${customerId}/addresses`)
      .then((res) => unwrap<CustomerAddressDto[]>(res)),

  createAddress: (customerId: string, data: CreateAddressRequest) =>
    apiClient
      .post(`/customers/${customerId}/addresses`, data)
      .then((res) => unwrap<CustomerAddressDto>(res)),

  updateAddress: (customerId: string, addressId: string, data: CreateAddressRequest) =>
    apiClient
      .put(`/customers/${customerId}/addresses/${addressId}`, data)
      .then((res) => unwrap<CustomerAddressDto>(res)),

  deleteAddress: (customerId: string, addressId: string) =>
    apiClient.delete(`/customers/${customerId}/addresses/${addressId}`),

  // Sales history
  getSales: (customerId: string) =>
    apiClient
      .get(`/customers/${customerId}/sales`)
      .then((res) => unwrap<CustomerSaleDto[]>(res)),

  // Current account
  getTransactions: (customerId: string) =>
    apiClient
      .get(`/customers/${customerId}/transactions`)
      .then((res) => unwrap<CustomerTransactionDto[]>(res)),

  // Points
  getPoints: (customerId: string) =>
    apiClient
      .get(`/customers/${customerId}/points`)
      .then((res) => unwrap<CustomerPointDto[]>(res)),
};
