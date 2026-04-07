export enum CustomerType {
  Individual = 0,
  Corporate = 1,
}

export interface CustomerDto {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string | null;
  taxNumber: string | null;
  taxOffice: string | null;
  customerType: CustomerType;
  notes: string | null;
  balance: number;
  pointBalance: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  addresses: CustomerAddressDto[];
}

export interface CustomerAddressDto {
  id: string;
  customerId: string;
  title: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  district: string;
  postalCode: string | null;
  isDefault: boolean;
}

export interface CreateCustomerRequest {
  code: string;
  name: string;
  phone: string;
  email?: string;
  taxNumber?: string;
  customerType: CustomerType;
  notes?: string;
}

export interface UpdateCustomerRequest extends CreateCustomerRequest {
  isActive?: boolean;
}

export interface CreateAddressRequest {
  title: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  district: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface CustomerFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  type?: CustomerType;
}

export interface CustomerSaleDto {
  id: string;
  saleNumber: string;
  date: string;
  totalAmount: number;
  status: string;
  storeName: string;
}

export interface CustomerTransactionDto {
  id: string;
  date: string;
  type: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface CustomerPointDto {
  id: string;
  date: string;
  type: string;
  description: string;
  points: number;
  balance: number;
}
