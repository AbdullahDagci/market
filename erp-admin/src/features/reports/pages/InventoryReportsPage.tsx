import { useState, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef } from 'ag-grid-community';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { ExportButtons } from '../../../components/data-table/ExportButtons';
import { AG_GRID_LOCALE_TR } from '../../../components/data-table/AG_GRID_LOCALE_TR';
import { ReportLayout } from '../components/ReportLayout';
import type { SummaryCardItem } from '../components/ReportSummaryCards';
import { formatCurrency, formatQuantity, formatDate } from '../../../lib/utils/formatters';
import type { ReportFilters } from '../types/reports';
import type {
  StockStatusRow,
  StockValuationRow,
  StockAgingRow,
  AbcAnalysisRow,
  CriticalStockRow,
  ExpiryReportRow,
  TransitStockRow,
  InactiveStockRow,
  ConsignmentStockRow,
} from '../types/reports';
import {
  useInventorySummary,
  useStockStatus,
  useStockValuation,
  useStockAging,
  useAbcAnalysis,
  useCriticalStockReport,
  useExpiryReport,
  useTransitStockReport,
  useInactiveStockReport,
  useConsignmentReport,
} from '../hooks/useReports';

const stockStatusCols: ColDef<StockStatusRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'categoryName', headerName: 'Kategori', width: 140 },
  { field: 'storeName', headerName: 'Mağaza', width: 140 },
  { field: 'currentStock', headerName: 'Mevcut Stok', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'minStock', headerName: 'Min Stok', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'unit', headerName: 'Birim', width: 80 },
  { field: 'stockValue', headerName: 'Stok Değeri', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
];

const valuationCols: ColDef<StockValuationRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'quantity', headerName: 'Miktar', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'averageCost', headerName: 'Ort. Maliyet', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'totalValue', headerName: 'Toplam Değer', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'lastPurchasePrice', headerName: 'Son Alış Fiyatı', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
];

const agingCols: ColDef<StockAgingRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'quantity', headerName: 'Toplam Miktar', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'days0to30', headerName: '0-30 Gün', type: 'numericColumn' },
  { field: 'days31to60', headerName: '31-60 Gün', type: 'numericColumn' },
  { field: 'days61to90', headerName: '61-90 Gün', type: 'numericColumn' },
  { field: 'days90plus', headerName: '90+ Gün', type: 'numericColumn' },
];

const abcCols: ColDef<AbcAnalysisRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'category', headerName: 'Sınıf', width: 80 },
  { field: 'annualValue', headerName: 'Yıllık Değer', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'percentage', headerName: 'Oran (%)', valueFormatter: (p) => `%${p.value?.toFixed(1)}`, type: 'numericColumn' },
  { field: 'cumulativePercentage', headerName: 'Kümülatif (%)', valueFormatter: (p) => `%${p.value?.toFixed(1)}`, type: 'numericColumn' },
];

const criticalCols: ColDef<CriticalStockRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'storeName', headerName: 'Mağaza', width: 140 },
  { field: 'currentStock', headerName: 'Mevcut', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'minStock', headerName: 'Minimum', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'deficit', headerName: 'Açık', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'lastOrderDate', headerName: 'Son Sipariş', valueFormatter: (p) => p.value ? formatDate(p.value) : '-' },
];

const expiryCols: ColDef<ExpiryReportRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'lotNumber', headerName: 'Lot No', width: 120 },
  { field: 'storeName', headerName: 'Mağaza', width: 140 },
  { field: 'quantity', headerName: 'Miktar', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'expiryDate', headerName: 'SKT', valueFormatter: (p) => formatDate(p.value) },
  { field: 'daysLeft', headerName: 'Kalan Gün', type: 'numericColumn', cellStyle: (p) => (p.value ?? 0) <= 7 ? { color: '#ef4444', fontWeight: 600 } : undefined },
];

const transitCols: ColDef<TransitStockRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'fromStore', headerName: 'Gönderen', width: 140 },
  { field: 'toStore', headerName: 'Alan', width: 140 },
  { field: 'quantity', headerName: 'Miktar', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'shippedDate', headerName: 'Sevk Tarihi', valueFormatter: (p) => formatDate(p.value) },
  { field: 'estimatedArrival', headerName: 'Tahmini Varış', valueFormatter: (p) => formatDate(p.value) },
];

const inactiveCols: ColDef<InactiveStockRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'storeName', headerName: 'Mağaza', width: 140 },
  { field: 'currentStock', headerName: 'Mevcut Stok', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'lastMovementDate', headerName: 'Son Hareket', valueFormatter: (p) => formatDate(p.value) },
  { field: 'daysSinceMovement', headerName: 'Gün', type: 'numericColumn' },
  { field: 'stockValue', headerName: 'Stok Değeri', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
];

const consignmentCols: ColDef<ConsignmentStockRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'supplierName', headerName: 'Tedarikçi', width: 160 },
  { field: 'storeName', headerName: 'Mağaza', width: 140 },
  { field: 'quantity', headerName: 'Miktar', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'consignmentValue', headerName: 'Konsinye Değer', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'receivedDate', headerName: 'Kabul Tarihi', valueFormatter: (p) => formatDate(p.value) },
];

function GridBlock<T>({ gridRef, data, columns, loading, exportName }: {
  gridRef: React.RefObject<AgGridReact<T> | null>;
  data?: T[];
  columns: ColDef<T>[];
  loading: boolean;
  exportName: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <ExportButtons gridRef={gridRef as React.RefObject<AgGridReact | null>} filename={exportName} />
      </div>
      <div className="ag-theme-quartz w-full" style={{ height: 420 }}>
        <AgGridReact<T>
          ref={gridRef}
          rowData={data ?? []}
          columnDefs={columns}
          defaultColDef={{ resizable: true, sortable: true, filter: true, floatingFilter: true, minWidth: 80 }}
          localeText={AG_GRID_LOCALE_TR}
          loading={loading}
          overlayNoRowsTemplate="Görüntülenecek kayıt bulunamadı"
          suppressCellFocus
          animateRows={false}
        />
      </div>
    </div>
  );
}

export default function InventoryReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({});
  const statusRef = useRef<AgGridReact<StockStatusRow>>(null);
  const valuationRef = useRef<AgGridReact<StockValuationRow>>(null);
  const agingRef = useRef<AgGridReact<StockAgingRow>>(null);
  const abcRef = useRef<AgGridReact<AbcAnalysisRow>>(null);
  const criticalRef = useRef<AgGridReact<CriticalStockRow>>(null);
  const expiryRef = useRef<AgGridReact<ExpiryReportRow>>(null);
  const transitRef = useRef<AgGridReact<TransitStockRow>>(null);
  const inactiveRef = useRef<AgGridReact<InactiveStockRow>>(null);
  const consignmentRef = useRef<AgGridReact<ConsignmentStockRow>>(null);

  const { data: summary, isLoading: summaryLoading } = useInventorySummary(filters);
  const { data: statusData, isLoading: statusLoading } = useStockStatus(filters);
  const { data: valuationData, isLoading: valuationLoading } = useStockValuation(filters);
  const { data: agingData, isLoading: agingLoading } = useStockAging(filters);
  const { data: abcData, isLoading: abcLoading } = useAbcAnalysis(filters);
  const { data: criticalData, isLoading: criticalLoading } = useCriticalStockReport(filters);
  const { data: expiryData, isLoading: expiryLoading } = useExpiryReport(filters);
  const { data: transitData, isLoading: transitLoading } = useTransitStockReport(filters);
  const { data: inactiveData, isLoading: inactiveLoading } = useInactiveStockReport(filters);
  const { data: consignmentData, isLoading: consignmentLoading } = useConsignmentReport(filters);

  const summaryCards: SummaryCardItem[] = [
    { label: 'Toplam Ürün', value: String(summary?.totalProducts ?? 0), icon: 'package', iconColor: 'text-blue-500' },
    { label: 'Toplam Stok Değeri', value: formatCurrency(summary?.totalStockValue ?? 0), icon: 'dollar-sign', iconColor: 'text-green-500' },
    { label: 'Kritik Stok', value: String(summary?.criticalStockCount ?? 0), icon: 'alert-triangle', iconColor: 'text-red-500' },
    { label: 'SKT Yaklaşan', value: String(summary?.expiringCount ?? 0), icon: 'clock', iconColor: 'text-orange-500' },
  ];

  return (
    <ReportLayout
      title="Stok Raporları"
      description="Stok durumu, değerleme, yaşlandırma ve ABC analizi"
      filters={filters}
      onFiltersChange={setFilters}
      showCategoryFilter
      summaryCards={summaryCards}
      summaryLoading={summaryLoading}
    >
      <Tabs defaultValue="status">
        <TabsList className="flex-wrap">
          <TabsTrigger value="status">Stok Durumu</TabsTrigger>
          <TabsTrigger value="valuation">Değerleme</TabsTrigger>
          <TabsTrigger value="aging">Yaşlandırma</TabsTrigger>
          <TabsTrigger value="abc">ABC Analizi</TabsTrigger>
          <TabsTrigger value="critical">Kritik Stok</TabsTrigger>
          <TabsTrigger value="expiry">SKT Raporu</TabsTrigger>
          <TabsTrigger value="transit">Transit Stok</TabsTrigger>
          <TabsTrigger value="inactive">Hareketsiz Stok</TabsTrigger>
          <TabsTrigger value="consignment">Konsinye Stok</TabsTrigger>
        </TabsList>

        <TabsContent value="status">
          <GridBlock gridRef={statusRef} data={statusData} columns={stockStatusCols} loading={statusLoading} exportName="stok-durumu" />
        </TabsContent>
        <TabsContent value="valuation">
          <GridBlock gridRef={valuationRef} data={valuationData} columns={valuationCols} loading={valuationLoading} exportName="stok-degerleme" />
        </TabsContent>
        <TabsContent value="aging">
          <GridBlock gridRef={agingRef} data={agingData} columns={agingCols} loading={agingLoading} exportName="stok-yaslandirma" />
        </TabsContent>
        <TabsContent value="abc">
          {abcData && abcData.length > 0 && (
            <Card className="mb-4">
              <CardHeader><CardTitle className="text-base">ABC Sınıf Dağılımı</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={288}>
                  <BarChart data={[
                    { category: 'A', count: abcData.filter((r) => r.category === 'A').length },
                    { category: 'B', count: abcData.filter((r) => r.category === 'B').length },
                    { category: 'C', count: abcData.filter((r) => r.category === 'C').length },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
                    <Bar dataKey="count" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} name="Ürün Sayısı" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
          <GridBlock gridRef={abcRef} data={abcData} columns={abcCols} loading={abcLoading} exportName="stok-abc" />
        </TabsContent>
        <TabsContent value="critical">
          <GridBlock gridRef={criticalRef} data={criticalData} columns={criticalCols} loading={criticalLoading} exportName="stok-kritik" />
        </TabsContent>
        <TabsContent value="expiry">
          <GridBlock gridRef={expiryRef} data={expiryData} columns={expiryCols} loading={expiryLoading} exportName="stok-skt" />
        </TabsContent>
        <TabsContent value="transit">
          <GridBlock gridRef={transitRef} data={transitData} columns={transitCols} loading={transitLoading} exportName="stok-transit" />
        </TabsContent>
        <TabsContent value="inactive">
          <GridBlock gridRef={inactiveRef} data={inactiveData} columns={inactiveCols} loading={inactiveLoading} exportName="stok-hareketsiz" />
        </TabsContent>
        <TabsContent value="consignment">
          <GridBlock gridRef={consignmentRef} data={consignmentData} columns={consignmentCols} loading={consignmentLoading} exportName="stok-konsinye" />
        </TabsContent>
      </Tabs>
    </ReportLayout>
  );
}
