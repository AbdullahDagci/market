export type CouponType = 'PercentageDiscount' | 'FixedAmountDiscount' | 'FreeProduct';

export type UsageType = 'SingleUse' | 'MultiUse' | 'PerCustomer';

export interface CouponDto {
  id: string;
  code: string;
  name: string;
  description: string | null;
  couponType: CouponType;
  discountValue: number;
  maxDiscountAmount: number | null;
  minCartTotal: number | null;
  usageType: UsageType;
  maxUsageCount: number | null;
  maxUsagePerCustomer: number | null;
  currentUsageCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface CouponListDto {
  id: string;
  code: string;
  name: string;
  couponType: CouponType;
  discountValue: number;
  usageType: UsageType;
  maxUsageCount: number | null;
  currentUsageCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface CreateCouponRequest {
  code: string;
  name: string;
  description?: string;
  couponType: CouponType;
  discountValue: number;
  maxDiscountAmount?: number;
  minCartTotal?: number;
  usageType: UsageType;
  maxUsageCount?: number;
  maxUsagePerCustomer?: number;
  startDate: string;
  endDate: string;
  storeIds?: string[];
  categoryIds?: string[];
  productIds?: string[];
}

export interface UpdateCouponRequest extends CreateCouponRequest {}

export interface CouponFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  couponType?: CouponType;
  isActive?: boolean;
}
