export interface SectionDto {
  id: string;
  storeId: string;
  code: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CashRegisterDto {
  id: string;
  storeId: string;
  code: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoreDto {
  id: string;
  code: string;
  name: string;
  city: string;
  district: string;
  address: string;
  phone: string | null;
  isActive: boolean;
  cashRegisterCount: number;
  sectionCount: number;
  cashRegisters: CashRegisterDto[];
  sections: SectionDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateStoreRequest {
  code: string;
  name: string;
  city: string;
  district: string;
  address: string;
  phone?: string;
}

export interface UpdateStoreRequest extends CreateStoreRequest {
  isActive?: boolean;
}

export interface CreateCashRegisterRequest {
  code: string;
  name: string;
}

export interface CreateSectionRequest {
  code: string;
  name: string;
}

export interface StoreFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
}
