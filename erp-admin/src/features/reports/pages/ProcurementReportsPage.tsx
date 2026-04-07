import { useState, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef } from 'ag-grid-community';
import {
  ResponsiveContainer,
  LineChart,
  Line,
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
import { formatCurrency, formatDate } from '../../../lib/utils/formatters';
import type { ReportFilters } from '../types/reports';
import type {
  PurchaseOrderSummaryRow,
  SupplierPerformanceRow,
  SpendingAnalysisRow,
} from '../types/reports';
import {
  useProcurementSummary,
  usePurchaseOrderReport,
  useSupplierPerformance,
  useSpendingAnalysis,
} from '../hooks/useReports';

const poCols: ColDef<PurchaseOrderSummaryRow>[] = [
  { field: 'poNumber', headerName: 'PO No', width: 130 },
  { field: 'supplierName', headerName: 'Tedarikçi', flex: 1 },
  { field: 'orderDate', headerName: 'Sipariş Tarihi', valueFormatter: (p) => formatDate(p.value), width: 130 },
  { field: 'deliveryDate', headerName: 'Teslimat Tarihi', valueFormatter: (p) => formatDate(p.value), width: 130 },
  { field: 'totalAmount', headerName: 'Tutar', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'status', headerName: 'Durum', width: 120 },
  { field: 'receivedPercent', headerName: 'Teslim (%)', valueFormatter: (p) => `%${p.value?.toFixed(0)}`, type: 'numericColumn' },
];

const supplierCols: ColDef<SupplierPerformanceRow>[] = [
  { field: 'supplierName', headerName: 'Tedarikçi', flex: 1 },
  { field: 'totalOrders', headerName: 'Sipariş Sayısı', type: 'numericColumn' },
  { field: 'totalAmount', headerName: 'Toplam Tutar', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'onTimeDeliveryRate', headerName: 'Zamanında Teslimat (%)', valueFormatter: (p) => `%${p.value?.toFixed(1)}`, type: 'numericColumn' },
  { field: 'qualityScore', headerName: 'Kalite Puanı', valueFormatter: (p) => p.value?.toFixed(1), type: 'numericColumn' },
  { field: 'averageLeadDays', headerName: 'Ort. Teslim Süresi (Gün)', type: 'numericColumn' },
];

const spendingCols: ColDef<SpendingAnalysisRow>[] = [
  { field: 'period', headerName: 'Dönem', width: 120 },
  { field: 'categoryName', headerName: 'Kategori', flex: 1 },
  { field: 'supplierName', headerName: 'Tedarikçi', flex: 1 },
  { field: 'totalSpending', headerName: 'Toplam Harcama', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'orderCount', headerName: 'Sipariş Sayısı', type: 'numericColumn' },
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

export default function ProcurementReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({});
  const poRef = useRef<AgGridReact<PurchaseOrderSummaryRow>>(null);
  const supplierRef = useRef<AgGridReact<SupplierPerformanceRow>>(null);
  const spendingRef = useRef<AgGridReact<SpendingAnalysisRow>>(null);

  const { data: summary, isLoading: summaryLoading } = useProcurementSummary(filters);
  const { data: poData, isLoading: poLoading } = usePurchaseOrderReport(filters);
  const { data: supplierData, isLoading: supplierLoading } = useSupplierPerformance(filters);
  const { data: spendingData, isLoading: spendingLoading } = useSpendingAnalysis(filters);

  const summaryCards: SummaryCardItem[] = [
    { label: 'Toplam Harcama', value: formatCurrency(summary?.totalSpending ?? 0), icon: 'dollar-sign', iconColor: 'text-green-500' },
    { label: 'Aktif Siparişler', value: String(summary?.activeOrders ?? 0), icon: 'shopping-cart', iconColor: 'text-blue-500' },
    { label: 'Ort. Teslim Süresi', value: `${summary?.averageLeadTime ?? 0} gün`, icon: 'clock', iconColor: 'text-orange-500' },
    { label: 'Zamanında Teslimat', value: `%${(summary?.onTimeDeliveryRate ?? 0).toFixed(1)}`, icon: 'trending-up', iconColor: 'text-emerald-500' },
  ];

  return (
    <ReportLayout
      title="Satın Alma Raporları"
      description="PO özeti, tedarikçi performansı ve harcama analizi"
      filters={filters}
      onFiltersChange={setFilters}
      summaryCards={summaryCards}
      summaryLoading={summaryLoading}
    >
      <Tabs defaultValue="po">
        <TabsList>
          <TabsTrigger value="po">PO Özeti</TabsTrigger>
          <TabsTrigger value="supplier">Tedarikçi Performansı</TabsTrigger>
          <TabsTrigger value="spending">Harcama Analizi</TabsTrigger>
        </TabsList>

        <TabsContent value="po">
          <GridBlock gridRef={poRef} data={poData} columns={poCols} loading={poLoading} exportName="satinalma-po" />
        </TabsContent>

        <TabsContent value="supplier">
          <GridBlock gridRef={supplierRef} data={supplierData} columns={supplierCols} loading={supplierLoading} exportName="satinalma-tedarikci" />
        </TabsContent>

        <TabsContent value="spending">
          {spendingData && spendingData.length > 0 && (
            <Card className="mb-4">
              <CardHeader><CardTitle className="text-base">Harcama Trendi</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={288}>
                  <LineChart data={spendingData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`} />
                    <Tooltip formatter={(value) => [formatCurrency(Number(value)), 'Harcama']} contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
                    <Line type="monotone" dataKey="totalSpending" stroke="hsl(221, 83%, 53%)" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
          <GridBlock gridRef={spendingRef} data={spendingData} columns={spendingCols} loading={spendingLoading} exportName="satinalma-harcama" />
        </TabsContent>
      </Tabs>
    </ReportLayout>
  );
}
