export interface PerformanceScoreDto {
  id: string;
  supplierId: string;
  period: string; // YYYY-MM
  overallScore: number;
  deliveryOnTimeRate: number;
  quantityAccuracyRate: number;
  qualityScore: number;
  priceCompetitivenessScore: number;
  totalOrders: number;
  evaluatedOrders: number;
  calculatedAt: string;
}

export interface PerformanceLogDto {
  id: string;
  supplierId: string;
  period: string;
  metricType: string;
  oldValue: number | null;
  newValue: number;
  reason: string | null;
  createdAt: string;
  createdBy: string | null;
}

export interface SupplierRankingDto {
  supplierId: string;
  supplierCode: string;
  supplierName: string;
  overallScore: number;
  deliveryOnTimeRate: number;
  quantityAccuracyRate: number;
  qualityScore: number;
  priceCompetitivenessScore: number;
  latestPeriod: string;
  rank: number;
}

export interface SupplierSuggestionDto {
  supplierId: string;
  supplierCode: string;
  supplierName: string;
  overallScore: number;
  deliveryOnTimeRate: number;
  qualityScore: number;
  priceCompetitivenessScore: number;
  lastSupplyDate: string | null;
  averageLeadTimeDays: number | null;
}

export interface PerformanceFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  metricType?: string;
  periodFrom?: string;
  periodTo?: string;
}
