import { useState, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef } from 'ag-grid-community';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { ExportButtons } from '../../../components/data-table/ExportButtons';
import { AG_GRID_LOCALE_TR } from '../../../components/data-table/AG_GRID_LOCALE_TR';
import { ReportLayout } from '../components/ReportLayout';
import type { SummaryCardItem } from '../components/ReportSummaryCards';
import { formatCurrency, formatDate } from '../../../lib/utils/formatters';
import type { ReportFilters } from '../types/reports';
import type {
  CardBalanceSummaryRow,
  CardMovementRow,
  ExpiringCardRow,
  CategoryUsageRow,
} from '../types/reports';
import {
  useCardSummary,
  useCardBalances,
  useCardMovements,
  useExpiringCards,
  useCategoryUsage,
} from '../hooks/useReports';

const balanceCols: ColDef<CardBalanceSummaryRow>[] = [
  { field: 'cardNumber', headerName: 'Kart No', width: 150 },
  { field: 'customerName', headerName: 'Müşteri', flex: 1 },
  { field: 'categoryName', headerName: 'Kategori', width: 140 },
  { field: 'balance', headerName: 'Bakiye', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'totalLoaded', headerName: 'Toplam Yükleme', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'totalSpent', headerName: 'Toplam Harcama', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'status', headerName: 'Durum', width: 100 },
];

const movementCols: ColDef<CardMovementRow>[] = [
  { field: 'cardNumber', headerName: 'Kart No', width: 150 },
  { field: 'customerName', headerName: 'Müşteri', flex: 1 },
  { field: 'movementType', headerName: 'İşlem Tipi', width: 120 },
  { field: 'amount', headerName: 'Tutar', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'date', headerName: 'Tarih', valueFormatter: (p) => formatDate(p.value), width: 120 },
  { field: 'storeName', headerName: 'Mağaza', width: 140 },
  { field: 'description', headerName: 'Açıklama', flex: 1 },
];

const expiringCols: ColDef<ExpiringCardRow>[] = [
  { field: 'cardNumber', headerName: 'Kart No', width: 150 },
  { field: 'customerName', headerName: 'Müşteri', flex: 1 },
  { field: 'balance', headerName: 'Bakiye', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'expiryDate', headerName: 'Son Kullanma', valueFormatter: (p) => formatDate(p.value), width: 130 },
  { field: 'daysLeft', headerName: 'Kalan Gün', type: 'numericColumn', cellStyle: (p) => (p.value ?? 0) <= 7 ? { color: '#ef4444', fontWeight: 600 } : undefined },
];

const categoryUsageCols: ColDef<CategoryUsageRow>[] = [
  { field: 'categoryName', headerName: 'Kategori', flex: 1 },
  { field: 'activeCards', headerName: 'Aktif Kart', type: 'numericColumn' },
  { field: 'totalBalance', headerName: 'Toplam Bakiye', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'totalSpent', headerName: 'Toplam Harcama', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'averageBalance', headerName: 'Ort. Bakiye', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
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

export default function CardReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({});
  const balanceRef = useRef<AgGridReact<CardBalanceSummaryRow>>(null);
  const movementRef = useRef<AgGridReact<CardMovementRow>>(null);
  const expiringRef = useRef<AgGridReact<ExpiringCardRow>>(null);
  const categoryRef = useRef<AgGridReact<CategoryUsageRow>>(null);

  const { data: summary, isLoading: summaryLoading } = useCardSummary(filters);
  const { data: balanceData, isLoading: balanceLoading } = useCardBalances(filters);
  const { data: movementData, isLoading: movementLoading } = useCardMovements(filters);
  const { data: expiringData, isLoading: expiringLoading } = useExpiringCards(filters);
  const { data: categoryData, isLoading: categoryLoading } = useCategoryUsage(filters);

  const summaryCards: SummaryCardItem[] = [
    { label: 'Toplam Kart', value: String(summary?.totalCards ?? 0), icon: 'credit-card', iconColor: 'text-blue-500' },
    { label: 'Toplam Bakiye', value: formatCurrency(summary?.totalBalance ?? 0), icon: 'dollar-sign', iconColor: 'text-green-500' },
    { label: 'Toplam Harcama', value: formatCurrency(summary?.totalSpent ?? 0), icon: 'shopping-cart', iconColor: 'text-purple-500' },
    { label: 'Süresi Dolacak', value: String(summary?.expiringCount ?? 0), icon: 'clock', iconColor: 'text-orange-500' },
  ];

  return (
    <ReportLayout
      title="Kart Raporları"
      description="Bakiye özeti, hareketler, süresi dolacak kartlar ve kategori kullanımı"
      filters={filters}
      onFiltersChange={setFilters}
      summaryCards={summaryCards}
      summaryLoading={summaryLoading}
    >
      <Tabs defaultValue="balance">
        <TabsList>
          <TabsTrigger value="balance">Bakiye Özeti</TabsTrigger>
          <TabsTrigger value="movement">Hareket</TabsTrigger>
          <TabsTrigger value="expiring">Süresi Dolacaklar</TabsTrigger>
          <TabsTrigger value="category">Kategori Kullanım</TabsTrigger>
        </TabsList>

        <TabsContent value="balance">
          <GridBlock gridRef={balanceRef} data={balanceData} columns={balanceCols} loading={balanceLoading} exportName="kart-bakiye" />
        </TabsContent>
        <TabsContent value="movement">
          <GridBlock gridRef={movementRef} data={movementData} columns={movementCols} loading={movementLoading} exportName="kart-hareket" />
        </TabsContent>
        <TabsContent value="expiring">
          <GridBlock gridRef={expiringRef} data={expiringData} columns={expiringCols} loading={expiringLoading} exportName="kart-suresi-dolacak" />
        </TabsContent>
        <TabsContent value="category">
          <GridBlock gridRef={categoryRef} data={categoryData} columns={categoryUsageCols} loading={categoryLoading} exportName="kart-kategori-kullanim" />
        </TabsContent>
      </Tabs>
    </ReportLayout>
  );
}
