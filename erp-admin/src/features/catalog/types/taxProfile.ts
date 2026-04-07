export interface TaxProfileDto {
  id: string;
  name: string;
  taxRate: number;
  description: string | null;
  isDefault: boolean;
  isActive: boolean;
}

export interface CreateTaxProfileRequest {
  name: string;
  taxRate: number;
  isDefault?: boolean;
}

export interface UpdateTaxProfileRequest extends CreateTaxProfileRequest {
  isActive?: boolean;
}

export interface TaxProfileFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
}
