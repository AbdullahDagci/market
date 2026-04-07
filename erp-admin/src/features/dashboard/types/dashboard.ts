export interface DashboardKPI {
  todaySales: number;
  todaySalesChange: number;
  todayReturns: number;
  todayReturnsChange: number;
  totalStockValue: number;
  totalStockValueChange: number;
  pendingPurchaseOrders: number;
  activeAlerts: number;
}

export interface SalesTrendItem {
  date: string;
  amount: number;
}

export interface HourlySalesItem {
  hour: string;
  amount: number;
  count: number;
}

export interface PaymentDistributionItem {
  method: string;
  amount: number;
  percentage: number;
}

export interface CategorySalesItem {
  category: string;
  amount: number;
}

export interface RecentSale {
  id: string;
  saleNumber: string;
  storeName: string;
  grandTotal: number;
  status: string;
  completedAt: string;
}

export interface StockAlert {
  id: string;
  productName: string;
  alertType: string;
  severity: string;
  message: string;
  createdAt: string;
}

export interface ExpiringProduct {
  id: string;
  productName: string;
  lotNumber: string;
  expiryDate: string;
  quantity: number;
  daysLeft: number;
}

export interface PendingRequest {
  id: string;
  requestNumber: string;
  storeName: string;
  itemCount: number;
  createdAt: string;
}
