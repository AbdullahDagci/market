// ─── Talep Şablonları (Requisition Templates) ───────────────────────

export interface TemplateLineDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  productVariantId: string | null;
  variantName: string | null;
  unitId: string;
  unitName: string;
  quantity: number;
  sortOrder: number;
}

export interface TemplateDto {
  id: string;
  name: string;
  description: string | null;
  storeId: string | null;
  storeName: string | null;
  lines: TemplateLineDto[];
  usageCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateListDto {
  id: string;
  name: string;
  storeName: string | null;
  lineCount: number;
  usageCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface CreateTemplateLineRequest {
  productId: string;
  productVariantId?: string;
  unitId: string;
  quantity: number;
  sortOrder: number;
}

export interface CreateTemplateRequest {
  name: string;
  description?: string;
  storeId?: string;
  lines: CreateTemplateLineRequest[];
}

export interface UpdateTemplateRequest {
  name: string;
  description?: string;
  storeId?: string;
  isActive?: boolean;
  lines: CreateTemplateLineRequest[];
}

export interface TemplateFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  storeId?: string;
}
