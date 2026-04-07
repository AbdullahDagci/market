import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { customerApi, customerKeys } from '../api/customerApi';
import type { CustomerFilter, CreateCustomerRequest, UpdateCustomerRequest } from '../types/customer';

export function useCustomers(params: CustomerFilter) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => customerApi.getAll(params),
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => customerApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCustomerRequest) => customerApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      toast.success('Müşteri oluşturuldu');
    },
    onError: () => toast.error('Müşteri oluşturulamadı'),
  });
}

export function useUpdateCustomer(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateCustomerRequest) => customerApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      toast.success('Müşteri güncellendi');
    },
    onError: () => toast.error('Müşteri güncellenemedi'),
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => customerApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      toast.success('Müşteri silindi');
    },
    onError: () => toast.error('Müşteri silinemedi'),
  });
}

export function useCustomerAddresses(customerId: string) {
  return useQuery({
    queryKey: customerKeys.addresses(customerId),
    queryFn: () => customerApi.getAddresses(customerId),
    enabled: !!customerId,
  });
}

export function useCustomerSales(customerId: string) {
  return useQuery({
    queryKey: customerKeys.sales(customerId),
    queryFn: () => customerApi.getSales(customerId),
    enabled: !!customerId,
  });
}

export function useCustomerTransactions(customerId: string) {
  return useQuery({
    queryKey: customerKeys.transactions(customerId),
    queryFn: () => customerApi.getTransactions(customerId),
    enabled: !!customerId,
  });
}

export function useCustomerPoints(customerId: string) {
  return useQuery({
    queryKey: customerKeys.points(customerId),
    queryFn: () => customerApi.getPoints(customerId),
    enabled: !!customerId,
  });
}
