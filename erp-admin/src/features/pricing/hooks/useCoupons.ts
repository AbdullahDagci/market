import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { couponApi, couponKeys } from '../api/couponApi';
import type {
  CouponFilter,
  CreateCouponRequest,
  UpdateCouponRequest,
} from '../types/coupon';

export function useCoupons(params: CouponFilter) {
  return useQuery({
    queryKey: couponKeys.list(params),
    queryFn: () => couponApi.getAll(params),
  });
}

export function useCoupon(id: string) {
  return useQuery({
    queryKey: couponKeys.detail(id),
    queryFn: () => couponApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCouponRequest) => couponApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: couponKeys.lists() });
      toast.success('Kupon oluşturuldu');
    },
    onError: () => toast.error('Kupon oluşturulamadı'),
  });
}

export function useUpdateCoupon(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateCouponRequest) => couponApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: couponKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: couponKeys.lists() });
      toast.success('Kupon güncellendi');
    },
    onError: () => toast.error('Kupon güncellenemedi'),
  });
}

export function useDeactivateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => couponApi.deactivate(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: couponKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: couponKeys.lists() });
      toast.success('Kupon devre dışı bırakıldı');
    },
    onError: () => toast.error('Kupon devre dışı bırakılamadı'),
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => couponApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: couponKeys.lists() });
      toast.success('Kupon silindi');
    },
    onError: () => toast.error('Kupon silinemedi'),
  });
}
