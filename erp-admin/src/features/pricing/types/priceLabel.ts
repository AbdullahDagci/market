export type LabelBatchStatus = 'Pending' | 'Printed' | 'PartiallyPrinted';

export type LabelSize = 'Small' | 'Standard' | 'Large' | 'Shelf';

export interface PriceLabelBatchDto {
  id: string;
  batchNumber: string;
  storeId: string;
  storeName: string;
  status: LabelBatchStatus;
  totalLabels: number;
  printedLabels: number;
  createdAt: string;
  createdBy: string | null;
  items: PriceLabelItemDto[];
}

export interface PriceLabelBatchListDto {
  id: string;
  batchNumber: string;
  storeId: string;
  storeName: string;
  status: LabelBatchStatus;
  totalLabels: number;
  printedLabels: number;
  createdAt: string;
}

export interface PriceLabelItemDto {
  id: string;
  batchId: string;
  productId: string;
  productName: string;
  productCode: string;
  oldPrice: number;
  newPrice: number;
  labelSize: LabelSize;
  isPrinted: boolean;
}

export interface GenerateLabelBatchRequest {
  storeId: string;
  productIds?: string[];
  allChangedProducts?: boolean;
  labelSize?: LabelSize;
}

export interface PriceLabelBatchFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  storeId?: string;
  status?: LabelBatchStatus;
}
