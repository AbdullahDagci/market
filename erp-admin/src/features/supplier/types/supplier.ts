export interface SupplierDto {
  id: string;
  code: string;
  name: string;
  taxNumber: string | null;
  taxOffice: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  contacts: SupplierContactDto[];
  addresses: SupplierAddressDto[];
  paymentTerms: SupplierPaymentTermDto[];
}

export interface SupplierContactDto {
  id: string;
  supplierId: string;
  name: string;
  phone: string | null;
  email: string | null;
  title: string | null;
  isPrimary: boolean;
}

export interface SupplierAddressDto {
  id: string;
  supplierId: string;
  title: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode: string | null;
  isDefault: boolean;
}

export interface SupplierPaymentTermDto {
  id: string;
  supplierId: string;
  dayCount: number;
  description: string | null;
  isDefault: boolean;
}

export interface CreateSupplierRequest {
  code: string;
  name: string;
  taxNumber?: string;
  taxOffice?: string;
  email?: string;
  phone?: string;
  website?: string;
  notes?: string;
}

export interface UpdateSupplierRequest extends CreateSupplierRequest {
  isActive?: boolean;
}

export interface CreateContactRequest {
  name: string;
  phone?: string;
  email?: string;
  title?: string;
  isPrimary?: boolean;
}

export interface CreateAddressRequest {
  title: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface CreatePaymentTermRequest {
  dayCount: number;
  description?: string;
  isDefault?: boolean;
}

export interface SupplierFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
}
