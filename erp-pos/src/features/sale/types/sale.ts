export interface ProductLookupResult {
  id: string;
  name: string;
  barcode: string;
  unitPrice: number;
  taxRate: number;
  unitName: string;
  categoryId: string;
  categoryName: string;
  productType: 'Standard' | 'Weighted' | 'Variant' | 'Bundle';
  stockQuantity: number;
  imageUrl?: string;
  variants?: VariantOption[];
  bundleComponents?: BundleComponent[];
}

export interface VariantOption {
  id: string;
  name: string;
  barcode: string;
  attributes: Record<string, string>;
  stockQuantity: number;
  unitPrice: number;
}

export interface BundleComponent {
  productId: string;
  productName: string;
  quantity: number;
  stockQuantity: number;
}

export interface CategoryDto {
  id: string;
  name: string;
  parentId: string | null;
  productCount: number;
}

export interface QuickProduct {
  id: string;
  name: string;
  barcode: string;
  unitPrice: number;
  taxRate: number;
  unitName: string;
  categoryId: string;
  imageUrl?: string;
}

export interface CreateSaleRequest {
  storeId: string;
  registerId: string;
  cashSessionId: string;
  customerId?: string;
  items: CreateSaleItemRequest[];
  payments: CreatePaymentRequest[];
  globalDiscountType?: 'percent' | 'amount' | null;
  globalDiscountValue?: number;
}

export interface CreateSaleItemRequest {
  productId: string;
  barcode: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  discountType?: 'percent' | 'amount' | null;
  discountValue?: number;
  isWeighted: boolean;
}

export interface CreatePaymentRequest {
  method: string;
  amount: number;
  reference?: string;
}

export interface SaleResponse {
  id: string;
  saleNumber: string;
  totalAmount: number;
  createdAt: string;
}

export interface SaleDetailDto {
  id: string;
  saleNumber: string;
  storeId: string;
  storeName: string;
  createdAt: string;
  items: SaleItemDto[];
  payments: SalePaymentDto[];
  customerId?: string;
  customerName?: string;
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
}

export interface SaleItemDto {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  lineTotal: number;
  returnedQuantity: number;
}

export interface SalePaymentDto {
  method: string;
  amount: number;
}

export interface CreateReturnRequest {
  originalSaleId: string;
  storeId: string;
  cashRegisterId: string;
  cashSessionId: string;
  items: ReturnItemRequest[];
}

export interface ReturnItemRequest {
  saleItemId: string;
  quantity: number;
  reason?: string;
}

export interface CustomerDto {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  pointBalance: number;
}

export interface CardDto {
  id: string;
  cardNumber: string;
  customerId: string;
  customerName: string;
  balance: number;
  categoryName: string;
  status: 'Active' | 'Inactive' | 'Expired';
}
