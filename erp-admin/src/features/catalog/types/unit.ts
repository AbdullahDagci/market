export interface UnitDto {
  id: string;
  name: string;
  symbol: string;
  isActive: boolean;
}

export interface CreateUnitRequest {
  name: string;
  symbol: string;
}

export interface UpdateUnitRequest extends CreateUnitRequest {
  isActive?: boolean;
}

export interface UnitFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
}
