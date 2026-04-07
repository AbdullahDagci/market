import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  CouponDto,
  CouponListDto,
  CouponFilter,
  CreateCouponRequest,
  UpdateCouponRequest,
} from '../types/coupon';

export const couponKeys = {
  all: ['coupons'] as const,
  lists: () => [...couponKeys.all, 'list'] as const,
  list: (params: CouponFilter) => [...couponKeys.lists(), params] as const,
  details: () => [...couponKeys.all, 'detail'] as const,
  detail: (id: string) => [...couponKeys.details(), id] as const,
};

export const couponApi = {
  getAll: (params: CouponFilter) =>
    apiClient
      .get('/coupons', { params })
      .then((res) => unwrapPaged<CouponListDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/coupons/${id}`).then((res) => unwrap<CouponDto>(res)),

  create: (data: CreateCouponRequest) =>
    apiClient.post('/coupons', data).then((res) => unwrap<CouponDto>(res)),

  update: (id: string, data: UpdateCouponRequest) =>
    apiClient.put(`/coupons/${id}`, data).then((res) => unwrap<CouponDto>(res)),

  deactivate: (id: string) =>
    apiClient.patch(`/coupons/${id}/deactivate`).then((res) => unwrap<CouponDto>(res)),

  delete: (id: string) => apiClient.delete(`/coupons/${id}`),
};
