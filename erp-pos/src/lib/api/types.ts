export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  errors: string[] | null;
  meta: {
    totalCount?: number;
    pageNumber?: number;
    pageSize?: number;
    totalPages?: number;
  } | null;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface PagedRequest {
  pageNumber?: number;
  pageSize?: number;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  search?: string;
}
