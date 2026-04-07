export interface CategoryDto {
  id: string;
  name: string;
  parentCategoryId: string | null;
  parentCategoryName: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
  children: CategoryDto[];
}

export interface CreateCategoryRequest {
  name: string;
  parentCategoryId?: string | null;
  sortOrder?: number;
}

export interface UpdateCategoryRequest extends CreateCategoryRequest {
  isActive?: boolean;
}

export interface CategoryTreeItem extends CategoryDto {
  level: number;
  expanded?: boolean;
}

export interface ReorderCategoryRequest {
  id: string;
  parentCategoryId: string | null;
  sortOrder: number;
}
