export interface BrandDto {
  id: string;
  name: string;
  logoUrl: string | null;
  productCount: number;
  isActive: boolean;
}

export interface CreateBrandRequest {
  name: string;
  logoUrl?: string;
}

export interface UpdateBrandRequest extends CreateBrandRequest {
  isActive?: boolean;
}

export interface BrandFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  isActive?: boolean;
}
