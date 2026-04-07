// ===================== Ortak =====================
export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  storeId?: string;
  categoryId?: string;
}

export interface ReportSummaryItem {
  label: string;
  value: string;
  change?: number;
  icon: string;
  iconColor?: string;
}

// ===================== Satış Raporları =====================
export interface StoreSalesRow {
  storeId: string;
  storeName: string;
  totalSales: number;
  totalTransactions: number;
  averageTicket: number;
  returnAmount: number;
  netSales: number;
}

export interface ProductSalesRow {
  productId: string;
  productName: string;
  barcode: string;
  categoryName: string;
  quantitySold: number;
  totalAmount: number;
  averagePrice: number;
}

export interface CategorySalesRow {
  categoryId: string;
  categoryName: string;
  totalSales: number;
  itemCount: number;
  percentage: number;
}

export interface CashierPerformanceRow {
  cashierId: string;
  cashierName: string;
  storeName: string;
  totalSales: number;
  transactionCount: number;
  averageTicket: number;
  returnCount: number;
}

export interface PaymentMethodRow {
  method: string;
  amount: number;
  transactionCount: number;
  percentage: number;
}

export interface HourlySalesRow {
  hour: string;
  totalSales: number;
  transactionCount: number;
  averageTicket: number;
}

export interface ProfitabilityRow {
  productId: string;
  productName: string;
  categoryName: string;
  revenue: number;
  cost: number;
  grossProfit: number;
  marginPercent: number;
}

export interface BundleSalesRow {
  bundleId: string;
  bundleName: string;
  quantitySold: number;
  totalRevenue: number;
  averagePrice: number;
}

export interface SalesReportSummary {
  totalSales: number;
  totalTransactions: number;
  averageTicket: number;
  totalReturns: number;
  netSales: number;
}

// ===================== Stok Raporları =====================
export interface StockStatusRow {
  productId: string;
  productName: string;
  barcode: string;
  categoryName: string;
  storeName: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unit: string;
  stockValue: number;
}

export interface StockValuationRow {
  productId: string;
  productName: string;
  barcode: string;
  quantity: number;
  averageCost: number;
  totalValue: number;
  lastPurchasePrice: number;
}

export interface StockAgingRow {
  productId: string;
  productName: string;
  barcode: string;
  quantity: number;
  days0to30: number;
  days31to60: number;
  days61to90: number;
  days90plus: number;
}

export interface AbcAnalysisRow {
  productId: string;
  productName: string;
  barcode: string;
  category: 'A' | 'B' | 'C';
  annualValue: number;
  percentage: number;
  cumulativePercentage: number;
}

export interface CriticalStockRow {
  productId: string;
  productName: string;
  barcode: string;
  storeName: string;
  currentStock: number;
  minStock: number;
  deficit: number;
  lastOrderDate: string;
}

export interface ExpiryReportRow {
  productId: string;
  productName: string;
  barcode: string;
  lotNumber: string;
  storeName: string;
  quantity: number;
  expiryDate: string;
  daysLeft: number;
}

export interface TransitStockRow {
  transferId: string;
  productName: string;
  barcode: string;
  fromStore: string;
  toStore: string;
  quantity: number;
  shippedDate: string;
  estimatedArrival: string;
}

export interface InactiveStockRow {
  productId: string;
  productName: string;
  barcode: string;
  storeName: string;
  currentStock: number;
  lastMovementDate: string;
  daysSinceMovement: number;
  stockValue: number;
}

export interface ConsignmentStockRow {
  productId: string;
  productName: string;
  supplierName: string;
  storeName: string;
  quantity: number;
  consignmentValue: number;
  receivedDate: string;
}

export interface InventoryReportSummary {
  totalProducts: number;
  totalStockValue: number;
  criticalStockCount: number;
  expiringCount: number;
}

// ===================== Satın Alma Raporları =====================
export interface PurchaseOrderSummaryRow {
  poNumber: string;
  supplierName: string;
  orderDate: string;
  deliveryDate: string;
  totalAmount: number;
  status: string;
  receivedPercent: number;
}

export interface SupplierPerformanceRow {
  supplierId: string;
  supplierName: string;
  totalOrders: number;
  totalAmount: number;
  onTimeDeliveryRate: number;
  qualityScore: number;
  averageLeadDays: number;
}

export interface SpendingAnalysisRow {
  period: string;
  categoryName: string;
  supplierName: string;
  totalSpending: number;
  orderCount: number;
}

export interface ProcurementReportSummary {
  totalSpending: number;
  activeOrders: number;
  averageLeadTime: number;
  onTimeDeliveryRate: number;
}

// ===================== Transfer Raporları =====================
export interface TransferSummaryRow {
  transferId: string;
  fromStore: string;
  toStore: string;
  itemCount: number;
  totalValue: number;
  status: string;
  createdDate: string;
  completedDate: string;
}

export interface TransferDiscrepancyRow {
  transferId: string;
  productName: string;
  barcode: string;
  fromStore: string;
  toStore: string;
  sentQuantity: number;
  receivedQuantity: number;
  difference: number;
}

export interface StoreRequestFrequencyRow {
  storeName: string;
  totalRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  averageItemsPerRequest: number;
}

export interface WaybillReportRow {
  waybillNumber: string;
  fromStore: string;
  toStore: string;
  itemCount: number;
  shippedDate: string;
  deliveredDate: string;
  status: string;
}

export interface TransferReportSummary {
  totalTransfers: number;
  totalValue: number;
  pendingTransfers: number;
  discrepancyCount: number;
}

// ===================== Kart Raporları =====================
export interface CardBalanceSummaryRow {
  cardId: string;
  cardNumber: string;
  customerName: string;
  categoryName: string;
  balance: number;
  totalLoaded: number;
  totalSpent: number;
  status: string;
}

export interface CardMovementRow {
  cardId: string;
  cardNumber: string;
  customerName: string;
  movementType: string;
  amount: number;
  date: string;
  storeName: string;
  description: string;
}

export interface ExpiringCardRow {
  cardId: string;
  cardNumber: string;
  customerName: string;
  balance: number;
  expiryDate: string;
  daysLeft: number;
}

export interface CategoryUsageRow {
  categoryName: string;
  activeCards: number;
  totalBalance: number;
  totalSpent: number;
  averageBalance: number;
}

export interface CardReportSummary {
  totalCards: number;
  totalBalance: number;
  totalSpent: number;
  expiringCount: number;
}

// ===================== Fire Raporları =====================
export interface WasteSummaryRow {
  productId: string;
  productName: string;
  barcode: string;
  storeName: string;
  wasteQuantity: number;
  wasteValue: number;
  wasteType: string;
  date: string;
}

export interface WasteByTypeRow {
  wasteType: string;
  productName: string;
  quantity: number;
  value: number;
  percentage: number;
}

export interface WasteRateRow {
  productId: string;
  productName: string;
  categoryName: string;
  totalPurchased: number;
  totalWasted: number;
  wasteRate: number;
  wasteValue: number;
}

export interface WasteReportSummary {
  totalWasteValue: number;
  totalWasteQuantity: number;
  sktWastePercent: number;
  manualWastePercent: number;
}

// ===================== Sayım Raporları =====================
export interface CountResultRow {
  countId: string;
  storeName: string;
  countDate: string;
  totalProducts: number;
  matchedCount: number;
  surplusCount: number;
  deficitCount: number;
  totalDifferenceValue: number;
  status: string;
}

export interface CountReportSummary {
  totalCounts: number;
  matchRate: number;
  totalSurplusValue: number;
  totalDeficitValue: number;
}
