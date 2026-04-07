import apiClient from '../../../lib/api/client';
import { unwrap } from '../../../lib/api/helpers';
import type {
  DashboardKPI,
  SalesTrendItem,
  HourlySalesItem,
  PaymentDistributionItem,
  CategorySalesItem,
  RecentSale,
  StockAlert,
  ExpiringProduct,
  PendingRequest,
} from '../types/dashboard';

export const dashboardApi = {
  getKPIs: () =>
    apiClient.get('/reports/dashboard/kpis').then((res) => unwrap<DashboardKPI>(res)),

  getSalesTrend: (days?: number) =>
    apiClient
      .get('/reports/dashboard/sales-trend', { params: { days: days || 30 } })
      .then((res) => unwrap<SalesTrendItem[]>(res)),

  getHourlySales: () =>
    apiClient
      .get('/reports/dashboard/hourly-sales')
      .then((res) => unwrap<HourlySalesItem[]>(res)),

  getPaymentDistribution: () =>
    apiClient
      .get('/reports/dashboard/payment-distribution')
      .then((res) => unwrap<PaymentDistributionItem[]>(res)),

  getCategorySales: () =>
    apiClient
      .get('/reports/dashboard/category-sales')
      .then((res) => unwrap<CategorySalesItem[]>(res)),

  getRecentSales: (count?: number) =>
    apiClient
      .get('/reports/dashboard/recent-sales', { params: { count: count || 10 } })
      .then((res) => unwrap<RecentSale[]>(res)),

  getCriticalAlerts: (count?: number) =>
    apiClient
      .get('/reports/dashboard/critical-alerts', { params: { count: count || 5 } })
      .then((res) => unwrap<StockAlert[]>(res)),

  getExpiringProducts: (count?: number) =>
    apiClient
      .get('/reports/dashboard/expiring-products', { params: { count: count || 5 } })
      .then((res) => unwrap<ExpiringProduct[]>(res)),

  getPendingRequests: (count?: number) =>
    apiClient
      .get('/reports/dashboard/pending-requests', { params: { count: count || 5 } })
      .then((res) => unwrap<PendingRequest[]>(res)),
};
