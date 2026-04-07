import { useState, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef } from 'ag-grid-community';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { ExportButtons } from '../../../components/data-table/ExportButtons';
import { AG_GRID_LOCALE_TR } from '../../../components/data-table/AG_GRID_LOCALE_TR';
import { ReportLayout } from '../components/ReportLayout';
import type { SummaryCardItem } from '../components/ReportSummaryCards';
import { formatCurrency, formatQuantity, formatDate } from '../../../lib/utils/formatters';
import type { ReportFilters } from '../types/reports';
import type {
  TransferSummaryRow,
  TransferDiscrepancyRow,
  StoreRequestFrequencyRow,
  WaybillReportRow,
} from '../types/reports';
import {
  useTransferSummary,
  useTransferReport,
  useTransferDiscrepancies,
  useStoreRequestFrequency,
  useWaybillReport,
} from '../hooks/useReports';

const transferCols: ColDef<TransferSummaryRow>[] = [
  { field: 'transferId', headerName: 'Transfer No', width: 130 },
  { field: 'fromStore', headerName: 'Gönderen', flex: 1 },
  { field: 'toStore', headerName: 'Alan', flex: 1 },
  { field: 'itemCount', headerName: 'Kalem Sayısı', type: 'numericColumn' },
  { field: 'totalValue', headerName: 'Toplam Değer', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'status', headerName: 'Durum', width: 120 },
  { field: 'createdDate', headerName: 'Oluşturma', valueFormatter: (p) => formatDate(p.value), width: 120 },
  { field: 'completedDate', headerName: 'Tamamlanma', valueFormatter: (p) => p.value ? formatDate(p.value) : '-', width: 120 },
];

const discrepancyCols: ColDef<TransferDiscrepancyRow>[] = [
  { field: 'transferId', headerName: 'Transfer No', width: 130 },
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'fromStore', headerName: 'Gönderen', width: 140 },
  { field: 'toStore', headerName: 'Alan', width: 140 },
  { field: 'sentQuantity', headerName: 'Gönderilen', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'receivedQuantity', headerName: 'Teslim Alınan', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'difference', headerName: 'Fark', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn', cellStyle: (p) => (p.value ?? 0) !== 0 ? { color: '#ef4444', fontWeight: 600 } : undefined },
];

const frequencyCols: ColDef<StoreRequestFrequencyRow>[] = [
  { field: 'storeName', headerName: 'Mağaza', flex: 1 },
  { field: 'totalRequests', headerName: 'Toplam Talep', type: 'numericColumn' },
  { field: 'approvedRequests', headerName: 'Onaylanan', type: 'numericColumn' },
  { field: 'rejectedRequests', headerName: 'Reddedilen', type: 'numericColumn' },
  { field: 'averageItemsPerRequest', headerName: 'Ort. Kalem/Talep', valueFormatter: (p) => p.value?.toFixed(1), type: 'numericColumn' },
];

const waybillCols: ColDef<WaybillReportRow>[] = [
  { field: 'waybillNumber', headerName: 'İrsaliye No', width: 140 },
  { field: 'fromStore', headerName: 'Gönderen', flex: 1 },
  { field: 'toStore', headerName: 'Alan', flex: 1 },
  { field: 'itemCount', headerName: 'Kalem Sayısı', type: 'numericColumn' },
  { field: 'shippedDate', headerName: 'Sevk Tarihi', valueFormatter: (p) => formatDate(p.value), width: 120 },
  { field: 'deliveredDate', headerName: 'Teslim Tarihi', valueFormatter: (p) => p.value ? formatDate(p.value) : '-', width: 120 },
  { field: 'status', headerName: 'Durum', width: 120 },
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

export default function TransferReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({});
  const transferRef = useRef<AgGridReact<TransferSummaryRow>>(null);
  const discrepancyRef = useRef<AgGridReact<TransferDiscrepancyRow>>(null);
  const frequencyRef = useRef<AgGridReact<StoreRequestFrequencyRow>>(null);
  const waybillRef = useRef<AgGridReact<WaybillReportRow>>(null);

  const { data: summary, isLoading: summaryLoading } = useTransferSummary(filters);
  const { data: transferData, isLoading: transferLoading } = useTransferReport(filters);
  const { data: discrepancyData, isLoading: discrepancyLoading } = useTransferDiscrepancies(filters);
  const { data: frequencyData, isLoading: frequencyLoading } = useStoreRequestFrequency(filters);
  const { data: waybillData, isLoading: waybillLoading } = useWaybillReport(filters);

  const summaryCards: SummaryCardItem[] = [
    { label: 'Toplam Transfer', value: String(summary?.totalTransfers ?? 0), icon: 'truck', iconColor: 'text-blue-500' },
    { label: 'Toplam Değer', value: formatCurrency(summary?.totalValue ?? 0), icon: 'dollar-sign', iconColor: 'text-green-500' },
    { label: 'Bekleyen Transfer', value: String(summary?.pendingTransfers ?? 0), icon: 'clock', iconColor: 'text-orange-500' },
    { label: 'Tutarsızlık', value: String(summary?.discrepancyCount ?? 0), icon: 'alert-triangle', iconColor: 'text-red-500' },
  ];

  return (
    <ReportLayout
      title="Transfer Raporları"
      description="Transfer özeti, tutarsızlıklar, talep sıklığı ve irsaliyeler"
      filters={filters}
      onFiltersChange={setFilters}
      summaryCards={summaryCards}
      summaryLoading={summaryLoading}
    >
      <Tabs defaultValue="summary">
        <TabsList>
          <TabsTrigger value="summary">Özet</TabsTrigger>
          <TabsTrigger value="discrepancy">Tutarsızlık Raporu</TabsTrigger>
          <TabsTrigger value="frequency">Mağaza Talep Sıklığı</TabsTrigger>
          <TabsTrigger value="waybill">İrsaliye</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <GridBlock gridRef={transferRef} data={transferData} columns={transferCols} loading={transferLoading} exportName="transfer-ozet" />
        </TabsContent>
        <TabsContent value="discrepancy">
          <GridBlock gridRef={discrepancyRef} data={discrepancyData} columns={discrepancyCols} loading={discrepancyLoading} exportName="transfer-tutarsizlik" />
        </TabsContent>
        <TabsContent value="frequency">
          <GridBlock gridRef={frequencyRef} data={frequencyData} columns={frequencyCols} loading={frequencyLoading} exportName="transfer-talep-sikligi" />
        </TabsContent>
        <TabsContent value="waybill">
          <GridBlock gridRef={waybillRef} data={waybillData} columns={waybillCols} loading={waybillLoading} exportName="transfer-irsaliye" />
        </TabsContent>
      </Tabs>
    </ReportLayout>
  );
}
