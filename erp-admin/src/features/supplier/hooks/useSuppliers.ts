import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { supplierApi, supplierKeys } from '../api/supplierApi';
import type {
  SupplierFilter,
  CreateSupplierRequest,
  UpdateSupplierRequest,
  CreateContactRequest,
  CreateAddressRequest,
  CreatePaymentTermRequest,
} from '../types/supplier';

export function useSuppliers(params: SupplierFilter) {
  return useQuery({
    queryKey: supplierKeys.list(params),
    queryFn: () => supplierApi.getAll(params),
  });
}

export function useSupplier(id: string) {
  return useQuery({
    queryKey: supplierKeys.detail(id),
    queryFn: () => supplierApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSupplierRequest) => supplierApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      toast.success('Tedarikçi oluşturuldu');
    },
    onError: () => toast.error('Tedarikçi oluşturulamadı'),
  });
}

export function useUpdateSupplier(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateSupplierRequest) => supplierApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      toast.success('Tedarikçi güncellendi');
    },
    onError: () => toast.error('Tedarikçi güncellenemedi'),
  });
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => supplierApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      toast.success('Tedarikçi silindi');
    },
    onError: () => toast.error('Tedarikçi silinemedi'),
  });
}

// Contacts
export function useSupplierContacts(supplierId: string) {
  return useQuery({
    queryKey: supplierKeys.contacts(supplierId),
    queryFn: () => supplierApi.getContacts(supplierId),
    enabled: !!supplierId,
  });
}

export function useCreateContact(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateContactRequest) => supplierApi.createContact(supplierId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.contacts(supplierId) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(supplierId) });
      toast.success('İletişim kişisi eklendi');
    },
    onError: () => toast.error('İletişim kişisi eklenemedi'),
  });
}

export function useUpdateContact(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ contactId, data }: { contactId: string; data: CreateContactRequest }) =>
      supplierApi.updateContact(supplierId, contactId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.contacts(supplierId) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(supplierId) });
      toast.success('İletişim kişisi güncellendi');
    },
    onError: () => toast.error('İletişim kişisi güncellenemedi'),
  });
}

export function useDeleteContact(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contactId: string) => supplierApi.deleteContact(supplierId, contactId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.contacts(supplierId) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(supplierId) });
      toast.success('İletişim kişisi silindi');
    },
    onError: () => toast.error('İletişim kişisi silinemedi'),
  });
}

// Addresses
export function useSupplierAddresses(supplierId: string) {
  return useQuery({
    queryKey: supplierKeys.addresses(supplierId),
    queryFn: () => supplierApi.getAddresses(supplierId),
    enabled: !!supplierId,
  });
}

export function useCreateAddress(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAddressRequest) => supplierApi.createAddress(supplierId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.addresses(supplierId) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(supplierId) });
      toast.success('Adres eklendi');
    },
    onError: () => toast.error('Adres eklenemedi'),
  });
}

export function useUpdateAddress(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ addressId, data }: { addressId: string; data: CreateAddressRequest }) =>
      supplierApi.updateAddress(supplierId, addressId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.addresses(supplierId) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(supplierId) });
      toast.success('Adres güncellendi');
    },
    onError: () => toast.error('Adres güncellenemedi'),
  });
}

export function useDeleteAddress(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (addressId: string) => supplierApi.deleteAddress(supplierId, addressId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.addresses(supplierId) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(supplierId) });
      toast.success('Adres silindi');
    },
    onError: () => toast.error('Adres silinemedi'),
  });
}

// Payment Terms
export function useSupplierPaymentTerms(supplierId: string) {
  return useQuery({
    queryKey: supplierKeys.paymentTerms(supplierId),
    queryFn: () => supplierApi.getPaymentTerms(supplierId),
    enabled: !!supplierId,
  });
}

export function useCreatePaymentTerm(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePaymentTermRequest) =>
      supplierApi.createPaymentTerm(supplierId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.paymentTerms(supplierId) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(supplierId) });
      toast.success('Ödeme koşulu eklendi');
    },
    onError: () => toast.error('Ödeme koşulu eklenemedi'),
  });
}

export function useUpdatePaymentTerm(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ termId, data }: { termId: string; data: CreatePaymentTermRequest }) =>
      supplierApi.updatePaymentTerm(supplierId, termId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.paymentTerms(supplierId) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(supplierId) });
      toast.success('Ödeme koşulu güncellendi');
    },
    onError: () => toast.error('Ödeme koşulu güncellenemedi'),
  });
}

export function useDeletePaymentTerm(supplierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (termId: string) => supplierApi.deletePaymentTerm(supplierId, termId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.paymentTerms(supplierId) });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(supplierId) });
      toast.success('Ödeme koşulu silindi');
    },
    onError: () => toast.error('Ödeme koşulu silinemedi'),
  });
}
