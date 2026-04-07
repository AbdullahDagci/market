import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  SupplierDto,
  CreateSupplierRequest,
  UpdateSupplierRequest,
  SupplierFilter,
  SupplierContactDto,
  CreateContactRequest,
  SupplierAddressDto,
  CreateAddressRequest,
  SupplierPaymentTermDto,
  CreatePaymentTermRequest,
} from '../types/supplier';

export const supplierKeys = {
  all: ['suppliers'] as const,
  lists: () => [...supplierKeys.all, 'list'] as const,
  list: (params: SupplierFilter) => [...supplierKeys.lists(), params] as const,
  details: () => [...supplierKeys.all, 'detail'] as const,
  detail: (id: string) => [...supplierKeys.details(), id] as const,
  contacts: (id: string) => [...supplierKeys.detail(id), 'contacts'] as const,
  addresses: (id: string) => [...supplierKeys.detail(id), 'addresses'] as const,
  paymentTerms: (id: string) => [...supplierKeys.detail(id), 'paymentTerms'] as const,
};

export const supplierApi = {
  getAll: (params: SupplierFilter) =>
    apiClient
      .get('/suppliers', { params })
      .then((res) => unwrapPaged<SupplierDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/suppliers/${id}`).then((res) => unwrap<SupplierDto>(res)),

  create: (data: CreateSupplierRequest) =>
    apiClient.post('/suppliers', data).then((res) => unwrap<SupplierDto>(res)),

  update: (id: string, data: UpdateSupplierRequest) =>
    apiClient.put(`/suppliers/${id}`, data).then((res) => unwrap<SupplierDto>(res)),

  delete: (id: string) => apiClient.delete(`/suppliers/${id}`),

  // Contacts
  getContacts: (supplierId: string) =>
    apiClient
      .get(`/suppliers/${supplierId}/contacts`)
      .then((res) => unwrap<SupplierContactDto[]>(res)),

  createContact: (supplierId: string, data: CreateContactRequest) =>
    apiClient
      .post(`/suppliers/${supplierId}/contacts`, data)
      .then((res) => unwrap<SupplierContactDto>(res)),

  updateContact: (supplierId: string, contactId: string, data: CreateContactRequest) =>
    apiClient
      .put(`/suppliers/${supplierId}/contacts/${contactId}`, data)
      .then((res) => unwrap<SupplierContactDto>(res)),

  deleteContact: (supplierId: string, contactId: string) =>
    apiClient.delete(`/suppliers/${supplierId}/contacts/${contactId}`),

  // Addresses
  getAddresses: (supplierId: string) =>
    apiClient
      .get(`/suppliers/${supplierId}/addresses`)
      .then((res) => unwrap<SupplierAddressDto[]>(res)),

  createAddress: (supplierId: string, data: CreateAddressRequest) =>
    apiClient
      .post(`/suppliers/${supplierId}/addresses`, data)
      .then((res) => unwrap<SupplierAddressDto>(res)),

  updateAddress: (supplierId: string, addressId: string, data: CreateAddressRequest) =>
    apiClient
      .put(`/suppliers/${supplierId}/addresses/${addressId}`, data)
      .then((res) => unwrap<SupplierAddressDto>(res)),

  deleteAddress: (supplierId: string, addressId: string) =>
    apiClient.delete(`/suppliers/${supplierId}/addresses/${addressId}`),

  // Payment Terms
  getPaymentTerms: (supplierId: string) =>
    apiClient
      .get(`/suppliers/${supplierId}/payment-terms`)
      .then((res) => unwrap<SupplierPaymentTermDto[]>(res)),

  createPaymentTerm: (supplierId: string, data: CreatePaymentTermRequest) =>
    apiClient
      .post(`/suppliers/${supplierId}/payment-terms`, data)
      .then((res) => unwrap<SupplierPaymentTermDto>(res)),

  updatePaymentTerm: (supplierId: string, termId: string, data: CreatePaymentTermRequest) =>
    apiClient
      .put(`/suppliers/${supplierId}/payment-terms/${termId}`, data)
      .then((res) => unwrap<SupplierPaymentTermDto>(res)),

  deletePaymentTerm: (supplierId: string, termId: string) =>
    apiClient.delete(`/suppliers/${supplierId}/payment-terms/${termId}`),
};
