// ==================== Enums ====================

export enum MovementType {
  PurchaseIn = 'purchase_in',
  SaleOut = 'sale_out',
  ReturnIn = 'return_in',
  TransferOut = 'transfer_out',
  TransferIn = 'transfer_in',
  CountAdj = 'count_adj',
  Waste = 'waste',
}

export enum LotStatus {
  Active = 'Active',
  ExpiringLot = 'ExpiringLot',
  Expired = 'Expired',
  Blocked = 'Blocked',
}

export enum TransitStatus {
  Shipped = 'Shipped',
  InTransit = 'InTransit',
  Delivered = 'Delivered',
}

export enum AlertType {
  MinStock = 'min_stock',
  MaxStock = 'max_stock',
  Expiry = 'expiry',
  ZeroStock = 'zero_stock',
}

export enum AlertSeverity {
  Warning = 'warning',
  Critical = 'critical',
}

export enum StockStatus {
  Normal = 'normal',
  Critical = 'critical',
  Zero = 'zero',
  Negative = 'negative',
}

export enum CostMethod {
  FIFO = 'FIFO',
  WeightedAverage = 'WeightedAverage',
}

export enum ConsignmentStatus {
  Active = 'Active',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export enum AgingBucket {
  Days0_30 = '0-30',
  Days31_60 = '31-60',
  Days61_90 = '61-90',
  Days91_180 = '91-180',
  Days180Plus = '180+',
}

// ==================== DTOs ====================

export interface LocationRef {
  id: string;
  name: string;
}

export interface StockBalanceDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  barcode: string | null;
  variantName: string | null;
  unit: string;
  locationId: string;
  locationName: string;
  locationType: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  unitCost: number;
  totalValue: number;
  minLevel: number | null;
  maxLevel: number | null;
  reorderPoint: number | null;
  status: StockStatus;
}

export interface MovementDto {
  id: string;
  documentType: number;
  documentId: string;
  documentNumber: string;
  movementDate: string;
  locationType: number;
  locationId: string;
  notes: string | null;
  createdAt: string;
  createdBy: string | null;
  lines: any[] | null;
  [key: string]: unknown;
}

export interface LotDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  lotNumber: string;
  expiryDate: string | null;
  quantity: number;
  locationId: string;
  locationName: string;
  daysUntilExpiry: number | null;
  status: LotStatus;
  receivedAt: string;
}

export interface TransitStockDto {
  id: string;
  transferId: string;
  transferNumber: string;
  productId: string;
  productName: string;
  quantity: number;
  sourceLocation: LocationRef;
  destinationLocation: LocationRef;
  shippedAt: string;
  estimatedArrival: string | null;
  status: TransitStatus;
}

export interface ConsignmentStockDto {
  id: string;
  supplierId: string;
  supplierName: string;
  productId: string;
  productName: string;
  sku: string;
  locationId: string;
  locationName: string;
  quantity: number;
  agreedPrice: number;
  status: ConsignmentStatus;
  createdAt: string;
}

export interface StockAlertDto {
  id: string;
  alertType: AlertType;
  severity: AlertSeverity;
  productId: string;
  productName: string;
  sku: string;
  locationId: string;
  locationName: string;
  currentStock: number;
  threshold: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ReorderSuggestionDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  locationId: string;
  locationName: string;
  currentStock: number;
  reorderPoint: number;
  suggestedQuantity: number;
  preferredSupplierId: string | null;
  preferredSupplierName: string | null;
  estimatedCost: number;
}

export interface StockValuationDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  categoryName: string;
  locationId: string;
  locationName: string;
  quantity: number;
  unitCost: number;
  totalValue: number;
  costMethod: CostMethod;
}

export interface StockAgingDto {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  locationId: string;
  locationName: string;
  lastMovementDate: string;
  daysSinceLastMovement: number;
  quantity: number;
  agingBucket: AgingBucket;
}

export interface ValuationSummary {
  totalItems: number;
  totalQuantity: number;
  totalValue: number;
  averageUnitCost: number;
}

// ==================== Request Types ====================

export interface InternalTransferRequest {
  warehouseId: string;
  fromLocationId: string;
  toLocationId: string;
  notes?: string;
  lines: InternalTransferLineRequest[];
}

export interface InternalTransferLineRequest {
  productId: string;
  productVariantId?: string;
  lotId?: string;
  quantity: number;
}

export interface OpeningStockRequest {
  locationType: number; // 0=warehouse, 1=store
  locationId: string;
  lines: OpeningStockLineRequest[];
}

export interface OpeningStockLineRequest {
  productId: string;
  productVariantId?: string;
  quantity: number;
  unitCost: number;
  lotNumber?: string;
  lotExpiryDate?: string;
}

export interface MarkAlertsReadRequest {
  alertIds: string[];
}

export interface ConvertToRequestPayload {
  suggestionIds: string[];
}

// ==================== Filter Types ====================

export interface StockBalanceFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  locationId?: string;
  locationType?: string;
  categoryId?: string;
  status?: string;
}

export interface MovementFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  productId?: string;
  locationId?: string;
  movementType?: string;
  startDate?: string;
  endDate?: string;
}

export interface LotFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  productId?: string;
  locationId?: string;
  status?: string;
  expiringInDays?: number;
}

export interface TransitFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: string;
}

export interface ConsignmentFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  supplierId?: string;
  status?: string;
}

export interface AlertFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  alertType?: string;
  severity?: string;
  locationId?: string;
  isRead?: boolean;
}

export interface ReorderFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  locationId?: string;
}

export interface ValuationFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  locationId?: string;
  categoryId?: string;
  costMethod?: string;
}

export interface AgingFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  locationId?: string;
  bucket?: string;
}

export interface CriticalStockFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  locationId?: string;
}
