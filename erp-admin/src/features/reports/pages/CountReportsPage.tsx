import { useState, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef } from 'ag-grid-community';
import { ExportButtons } from '../../../components/data-table/ExportButtons';
import { AG_GRID_LOCALE_TR } from '../../../components/data-table/AG_GRID_LOCALE_TR';
import { ReportLayout } from '../components/ReportLayout';
import type { SummaryCardItem } from '../components/ReportSummaryCards';
import { formatCurrency, formatDate } from '../../../lib/utils/formatters';
import type { ReportFilters } from '../types/reports';
import type { CountResultRow } from '../types/reports';
import { useCountSummary, useCountResults } from '../hooks/useReports';

const countCols: ColDef<CountResultRow>[] = [
  { field: 'countId', headerName: 'Sayım No', width: 120 },
  { field: 'storeName', headerName: 'Mağaza', flex: 1 },
  { field: 'countDate', headerName: 'Sayım Tarihi', valueFormatter: (p) => formatDate(p.value), width: 130 },
  { field: 'totalProducts', headerName: 'Toplam Ürün', type: 'numericColumn' },
  { field: 'matchedCount', headerName: 'Eşleşen', type: 'numericColumn' },
  { field: 'surplusCount', headerName: 'Fazla', type: 'numericColumn', cellStyle: (p) => (p.value ?? 0) > 0 ? { color: '#22c55e', fontWeight: 600 } : undefined },
  { field: 'deficitCount', headerName: 'Eksik', type: 'numericColumn', cellStyle: (p) => (p.value ?? 0) > 0 ? { color: '#ef4444', fontWeight: 600 } : undefined },
  { field: 'totalDifferenceValue', headerName: 'Fark Değeri', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'status', headerName: 'Durum', width: 120 },
];

export default function CountReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({});
  const gridRef = useRef<AgGridReact<CountResultRow>>(null);

  const { data: summary, isLoading: summaryLoading } = useCountSummary(filters);
  const { data: resultData, isLoading: resultLoading } = useCountResults(filters);

  const summaryCards: SummaryCardItem[] = [
    { label: 'Toplam Sayım', value: String(summary?.totalCounts ?? 0), icon: 'bar-chart', iconColor: 'text-blue-500' },
    { label: 'Eşleşme Oranı', value: `%${(summary?.matchRate ?? 0).toFixed(1)}`, icon: 'trending-up', iconColor: 'text-green-500' },
    { label: 'Fazla Değeri', value: formatCurrency(summary?.totalSurplusValue ?? 0), icon: 'trending-up', iconColor: 'text-emerald-500' },
    { label: 'Eksik Değeri', value: formatCurrency(summary?.totalDeficitValue ?? 0), icon: 'trending-down', iconColor: 'text-red-500' },
  ];

  return (
    <ReportLayout
      title="Sayım Raporları"
      description="Sayım sonuç özeti ve eşleşme analizi"
      filters={filters}
      onFiltersChange={setFilters}
      summaryCards={summaryCards}
      summaryLoading={summaryLoading}
    >
      <div className="space-y-3">
        <div className="flex justify-end">
          <ExportButtons gridRef={gridRef as React.RefObject<AgGridReact | null>} filename="sayim-sonuc" />
        </div>
        <div className="ag-theme-quartz w-full" style={{ height: 500 }}>
          <AgGridReact<CountResultRow>
            ref={gridRef}
            rowData={resultData ?? []}
            columnDefs={countCols}
            defaultColDef={{ resizable: true, sortable: true, filter: true, floatingFilter: true, minWidth: 80 }}
            localeText={AG_GRID_LOCALE_TR}
            loading={resultLoading}
            overlayNoRowsTemplate="Görüntülenecek kayıt bulunamadı"
            suppressCellFocus
            animateRows={false}
          />
        </div>
      </div>
    </ReportLayout>
  );
}
