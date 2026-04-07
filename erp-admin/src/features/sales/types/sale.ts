export enum SaleStatus {
  Completed = 'Completed',
  PartiallyReturned = 'PartiallyReturned',
  FullyReturned = 'FullyReturned',
  Cancelled = 'Cancelled',
}

export enum PaymentMethod {
  Cash = 'Cash',
  CreditCard = 'CreditCard',
  DebitCard = 'DebitCard',
  MealCard = 'MealCard',
  CustomerCard = 'CustomerCard',
  Mixed = 'Mixed',
}

/** Backend SaleListDto — returned by GET /sales (paged) */
export interface SaleListDto {
  id: string;
  saleNumber: string;
  saleDate: string;
  status: SaleStatus;
  grandTotal: number;
  soldBy: string;
  completedAt: string | null;
  storeName: string | null;
  customerName: string | null;
  itemCount: number;
  paymentMethod: string | null;
}

/** Backend SaleDto — returned by GET /sales/:id */
export interface SaleDetailDto {
  id: string;
  saleNumber: string;
  storeId: string;
  registerId: string;
  cashSessionId: string;
  customerId: string | null;
  saleDate: string;
  status: SaleStatus;
  subTotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
  costTotal: number;
  soldBy: string;
  completedAt: string | null;
  storeName: string | null;
  customerName: string | null;
  items: SaleItemDto[];
  payments: SalePaymentDto[];
}

export interface SaleItemDto {
  id: string;
  productId: string;
  productVariantId: string | null;
  productName: string;
  variantName: string | null;
  barcode: string | null;
  productType: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  lineTotal: number;
  lineCost: number;
  lotId: string | null;
  isWeighted: boolean;
  weight: number | null;
}

export interface SalePaymentDto {
  id: string;
  paymentMethod: PaymentMethod;
  amount: number;
  reference: string | null;
  cardId: string | null;
}

export interface SaleFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  storeId?: string;
  status?: SaleStatus;
  startDate?: string;
  endDate?: string;
}
