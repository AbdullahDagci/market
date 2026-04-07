export enum PromotionType {
  PercentageDiscount = 0,
  AmountDiscount = 1,
  BuyXGetYFree = 2,
  BundlePrice = 3,
  SecondItemDiscount = 4,
}

export enum PromotionStatus {
  Draft = 0,
  Active = 1,
  Expired = 2,
  Cancelled = 3,
}

export enum PriceChangeSource {
  PriceList = 0,
  StoreOverride = 1,
  Promotion = 2,
  Manual = 3,
}

// --- Price List ---

export interface PriceListDto {
  id: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  isActive: boolean;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PriceListDetailDto extends PriceListDto {
  items: PriceListItemDto[];
}

export interface PriceListItemDto {
  id: string;
  priceListId: string;
  productId: string;
  productName: string;
  productCode: string;
  unitPrice: number;
  minPrice: number | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
}

export interface CreatePriceListRequest {
  name: string;
  description?: string;
  isDefault: boolean;
}

export interface UpdatePriceListRequest {
  name: string;
  description?: string;
  isDefault: boolean;
  isActive: boolean;
}

export interface CreatePriceListItemRequest {
  productId: string;
  unitPrice: number;
  minPrice?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
}

export interface UpdatePriceListItemRequest {
  unitPrice: number;
  minPrice?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
}

export interface PriceListFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  isActive?: boolean;
}

// --- Store Override ---

export interface StoreOverrideDto {
  id: string;
  storeId: string;
  storeName: string;
  productId: string;
  productName: string;
  productCode: string;
  overridePrice: number;
  minPrice: number | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateStoreOverrideRequest {
  storeId: string;
  productId: string;
  overridePrice: number;
  minPrice?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
}

export interface StoreOverrideFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  storeId?: string;
}

// --- Promotion ---

export interface PromotionDto {
  id: string;
  code: string;
  name: string;
  description: string | null;
  type: PromotionType;
  status: PromotionStatus;
  startDate: string;
  endDate: string;
  storeScope: string | null;
  priority: number;
  isStackable: boolean;
  ruleCount: number;
  createdAt: string;
}

export interface PromotionDetailDto extends PromotionDto {
  storeIds: string[];
  storeNames: string[];
  rules: PromotionRuleDto[];
}

export enum TargetType {
  Product = 0,
  Category = 1,
}

export interface PromotionRuleDto {
  id: string;
  promotionId: string;
  targetType: TargetType;
  targetId: string;
  targetName: string;
  discountPercent: number | null;
  discountAmount: number | null;
  buyQuantity: number | null;
  getQuantity: number | null;
  bundlePrice: number | null;
}

export interface CreatePromotionRequest {
  code: string;
  name: string;
  description?: string;
  type: PromotionType;
  startDate: string;
  endDate: string;
  storeIds: string[];
  rules: CreatePromotionRuleRequest[];
}

export interface UpdatePromotionRequest extends CreatePromotionRequest {}

export interface CreatePromotionRuleRequest {
  targetType: TargetType;
  targetId: string;
  discountPercent?: number;
  discountAmount?: number;
  buyQuantity?: number;
  getQuantity?: number;
  bundlePrice?: number;
}

export interface PromotionFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  type?: PromotionType;
  status?: PromotionStatus;
}

// --- Price History ---

export interface PriceHistoryDto {
  id: string;
  productId: string;
  productName: string;
  productCode: string;
  storeId: string | null;
  oldPrice: number;
  newPrice: number;
  source: PriceChangeSource;
  changedBy: string | null;
  changeDate: string;
  notes: string | null;
}

export interface PriceHistoryFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  source?: PriceChangeSource;
  startDate?: string;
  endDate?: string;
}
