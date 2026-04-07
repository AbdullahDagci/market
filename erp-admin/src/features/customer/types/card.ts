export enum CardStatus {
  Active = 'Active',
  Inactive = 'Inactive',
  Blocked = 'Blocked',
  Expired = 'Expired',
}

export enum CardTransactionType {
  Load = 'Load',
  Payment = 'Payment',
  Refund = 'Refund',
  Transfer = 'Transfer',
  Adjustment = 'Adjustment',
}

export interface CardCategoryDto {
  id: string;
  name: string;
  color: string;
  discountRate: number;
  isLoadable: boolean;
  minLoadAmount: number | null;
  maxLoadAmount: number | null;
  maxBalance: number | null;
  validityMonths: number | null;
  isActive: boolean;
  cardCount: number;
  createdAt: string;
}

export interface CreateCardCategoryRequest {
  name: string;
  color: string;
  discountRate: number;
  isLoadable: boolean;
  minLoadAmount?: number;
  maxLoadAmount?: number;
  maxBalance?: number;
  validityMonths?: number;
}

export interface UpdateCardCategoryRequest extends CreateCardCategoryRequest {
  isActive?: boolean;
}

export interface CardDto {
  id: string;
  cardNumber: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  customerId: string | null;
  customerName: string | null;
  balance: number;
  status: CardStatus;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCardRequest {
  cardNumber: string;
  categoryId: string;
  customerId?: string;
  initialBalance?: number;
}

export interface BulkCreateCardRequest {
  categoryId: string;
  count: number;
}

export interface CardLoadRequest {
  amount: number;
  paymentMethod: string;
}

export interface CardTransferRequest {
  targetCardId: string;
  amount: number;
}

export interface CardTransactionDto {
  id: string;
  date: string;
  type: CardTransactionType;
  description: string;
  amount: number;
  balanceAfter: number;
  referenceId: string | null;
}

export interface CardFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  categoryId?: string;
  status?: CardStatus;
}
