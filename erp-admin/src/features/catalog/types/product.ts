export enum ProductType {
  Standard = 'standard',
  Variant = 'variant',
  Bundle = 'bundle',
}

export enum CostingMethod {
  FIFO = 'FIFO',
  WeightedAverage = 'WeightedAverage',
}

export enum ExpiryAction {
  Warn = 'Warn',
  Block = 'Block',
  Discount = 'Discount',
}

export enum BarcodeType {
  EAN13 = 'EAN13',
  EAN8 = 'EAN8',
  Code128 = 'Code128',
  UPC = 'UPC',
  Internal = 'Internal',
}

export interface ProductBarcodeDto {
  id: string;
  barcode: string;
  unitId: string | null;
  unitName: string | null;
  barcodeType: string;
  isDefault: boolean;
  quantity: number;
}

export interface ProductVariantDto {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  priceAdjustment: number;
  isActive: boolean;
}

export interface BundleItemDto {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
}

export interface BundleLineDto {
  id: string;
  componentProductId: string;
  componentProductName: string;
  componentVariantId: string | null;
  componentVariantName: string | null;
  unitId: string;
  unitSymbol: string;
  quantity: number;
}

export interface ProductImageDto {
  id: string;
  url: string;
  isPrimary: boolean;
}

export interface ProductSupplierDto {
  supplierId: string;
  supplierName: string;
  price: number;
  leadTimeDays: number;
  isPreferred: boolean;
}

export interface UnitConversionDto {
  fromUnit: string;
  toUnit: string;
  multiplier: number;
}

// Liste görünümü (API paged response)
export interface ProductDto {
  id: string;
  code: string;
  name: string;
  productType: string;
  categoryName: string | null;
  brandName: string | null;
  unitSymbol: string | null;
  isActive: boolean;
  imageUrl: string | null;
  [key: string]: unknown; // AG Grid esnekliği için
}

export interface StockPolicyDto {
  id: string;
  costingMethod: string;
  lotTrackingRequired: boolean;
  expiryTrackingRequired: boolean;
  negativeStockAllowed: boolean;
  minStockLevel: number;
  maxStockLevel: number;
  reorderPoint: number;
  reorderQuantity: number;
  shelfLifeDays: number;
  shelfLifeWarningDays: number;
  expiryAction: string;
  leadTimeDays: number;
}

export interface ProductTagDto {
  id: string;
  name: string;
  color: string | null;
}

// Detay görünümü (API getById response)
export interface ProductDetailDto extends ProductDto {
  description: string | null;
  categoryId: string | null;
  brandId: string | null;
  primaryUnitId: string | null;
  unitName: string | null;
  taxProfileId: string | null;
  taxProfileName: string | null;
  taxRate: number | null;
  sortOrder: number;
  stockPolicy: StockPolicyDto | null;
  createdAt: string;
  updatedAt: string | null;
  barcodes: ProductBarcodeDto[];
  variants: ProductVariantDto[];
  bundleLines: BundleLineDto[];
  suppliers: ProductSupplierDto[];
  unitConversions: UnitConversionDto[];
  images: ProductImageDto[];
  tags: ProductTagDto[];
}

export interface CreateProductRequest {
  name: string;
  sku: string;
  barcode?: string;
  type: string;
  categoryId?: string;
  brandId?: string;
  unitId: string;
  taxProfileId?: string;
  description?: string;
  minStock?: number;
  maxStock?: number;
  reorderPoint?: number;
  costingMethod?: CostingMethod;
  shelfLifeDays?: number;
  trackLot?: boolean;
  trackExpiry?: boolean;
  expiryAction?: ExpiryAction;
  purchasePrice?: number;
  salePrice?: number;
  barcodes?: { barcode: string; type: BarcodeType; isDefault: boolean }[];
  unitConversions?: UnitConversionDto[];
  supplierIds?: { supplierId: string; price: number; leadTimeDays: number }[];
  tags?: string[];
}

export interface UpdateProductRequest extends CreateProductRequest {
  isActive?: boolean;
}

export interface ProductFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  categoryId?: string;
  brandId?: string;
  type?: ProductType;
  isActive?: boolean;
}
