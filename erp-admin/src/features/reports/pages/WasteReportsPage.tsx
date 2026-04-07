import { useState, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef } from 'ag-grid-community';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Skeleton } from '../../../components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { ExportButtons } from '../../../components/data-table/ExportButtons';
import { AG_GRID_LOCALE_TR } from '../../../components/data-table/AG_GRID_LOCALE_TR';
import { ReportLayout } from '../components/ReportLayout';
import type { SummaryCardItem } from '../components/ReportSummaryCards';
import { formatCurrency, formatQuantity, formatDate } from '../../../lib/utils/formatters';
import type { ReportFilters } from '../types/reports';
import type {
  WasteSummaryRow,
  WasteByTypeRow,
  WasteRateRow,
} from '../types/reports';
import {
  useWasteSummary,
  useWasteList,
  useWasteByType,
  useWasteRate,
} from '../hooks/useReports';

const PIE_COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#22c55e'];

const wasteCols: ColDef<WasteSummaryRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'storeName', headerName: 'Mağaza', width: 140 },
  { field: 'wasteType', headerName: 'Fire Tipi', width: 120 },
  { field: 'wasteQuantity', headerName: 'Miktar', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'wasteValue', headerName: 'Değer', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'date', headerName: 'Tarih', valueFormatter: (p) => formatDate(p.value), width: 120 },
];

const byTypeCols: ColDef<WasteByTypeRow>[] = [
  { field: 'wasteType', headerName: 'Fire Tipi', width: 120 },
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'quantity', headerName: 'Miktar', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'value', headerName: 'Değer', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'percentage', headerName: 'Oran (%)', valueFormatter: (p) => `%${p.value?.toFixed(1)}`, type: 'numericColumn' },
];

const rateCols: ColDef<WasteRateRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'categoryName', headerName: 'Kategori', width: 140 },
  { field: 'totalPurchased', headerName: 'Toplam Alım', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'totalWasted', headerName: 'Toplam Fire', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'wasteRate', headerName: 'Fire Oranı (%)', valueFormatter: (p) => `%${p.value?.toFixed(2)}`, type: 'numericColumn' },
  { field: 'wasteValue', headerName: 'Fire Değeri', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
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

export default function WasteReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({});
  const wasteRef = useRef<AgGridReact<WasteSummaryRow>>(null);
  const byTypeRef = useRef<AgGridReact<WasteByTypeRow>>(null);
  const rateRef = useRef<AgGridReact<WasteRateRow>>(null);

  const { data: summary, isLoading: summaryLoading } = useWasteSummary(filters);
  const { data: wasteData, isLoading: wasteLoading } = useWasteList(filters);
  const { data: byTypeData, isLoading: byTypeLoading } = useWasteByType(filters);
  const { data: rateData, isLoading: rateLoading } = useWasteRate(filters);

  const summaryCards: SummaryCardItem[] = [
    { label: 'Toplam Fire Değeri', value: formatCurrency(summary?.totalWasteValue ?? 0), icon: 'trending-down', iconColor: 'text-red-500' },
    { label: 'Toplam Fire Miktarı', value: formatQuantity(summary?.totalWasteQuantity ?? 0), icon: 'package', iconColor: 'text-orange-500' },
    { label: 'SKT Kaynaklı', value: `%${(summary?.sktWastePercent ?? 0).toFixed(1)}`, icon: 'clock', iconColor: 'text-yellow-500' },
    { label: 'Manuel Fire', value: `%${(summary?.manualWastePercent ?? 0).toFixed(1)}`, icon: 'users', iconColor: 'text-blue-500' },
  ];

  // Prepare pie data from byTypeData
  const pieData = byTypeData
    ? Object.entries(
        byTypeData.reduce<Record<string, number>>((acc, row) => {
          acc[row.wasteType] = (acc[row.wasteType] ?? 0) + row.value;
          return acc;
        }, {})
      ).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <ReportLayout
      title="Fire Raporları"
      description="Fire özeti, SKT vs manuel karşılaştırma ve fire oranı analizi"
      filters={filters}
      onFiltersChange={setFilters}
      showCategoryFilter
      summaryCards={summaryCards}
      summaryLoading={summaryLoading}
    >
      <Tabs defaultValue="summary">
        <TabsList>
          <TabsTrigger value="summary">Özet</TabsTrigger>
          <TabsTrigger value="byType">SKT vs Manuel</TabsTrigger>
          <TabsTrigger value="rate">Fire Oranı</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <GridBlock gridRef={wasteRef} data={wasteData} columns={wasteCols} loading={wasteLoading} exportName="fire-ozet" />
        </TabsContent>

        <TabsContent value="byType">
          {byTypeLoading ? (
            <Card><CardContent className="p-6"><Skeleton className="h-72 w-full" /></CardContent></Card>
          ) : pieData.length > 0 ? (
            <Card className="mb-4">
              <CardHeader><CardTitle className="text-base">Fire Tipi Dağılımı</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={100} label={({ percent }) => `%${((percent ?? 0) * 100).toFixed(1)}`}>
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [formatCurrency(Number(value)), 'Değer']} contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          ) : null}
          <GridBlock gridRef={byTypeRef} data={byTypeData} columns={byTypeCols} loading={byTypeLoading} exportName="fire-tip" />
        </TabsContent>

        <TabsContent value="rate">
          <GridBlock gridRef={rateRef} data={rateData} columns={rateCols} loading={rateLoading} exportName="fire-orani" />
        </TabsContent>
      </Tabs>
    </ReportLayout>
  );
}
