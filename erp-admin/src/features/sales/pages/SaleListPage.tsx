import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Badge } from '../../../components/ui/badge';
import { saleApi } from '../api/saleApi';
import { formatCurrency, formatDateTime } from '../../../lib/utils/formatters';
import type { SaleListDto } from '../types/sale';
import { SaleStatus, PaymentMethod } from '../types/sale';

const STATUS_MAP: Record<SaleStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  [SaleStatus.Completed]: { label: 'Tamamlandı', variant: 'default' },
  [SaleStatus.PartiallyReturned]: { label: 'Kısmi İade', variant: 'outline' },
  [SaleStatus.FullyReturned]: { label: 'Tam İade', variant: 'secondary' },
  [SaleStatus.Cancelled]: { label: 'İptal', variant: 'destructive' },
};

const PAYMENT_MAP: Record<string, string> = {
  [PaymentMethod.Cash]: 'Nakit',
  [PaymentMethod.CreditCard]: 'Kredi Kartı',
  [PaymentMethod.DebitCard]: 'Banka Kartı',
  [PaymentMethod.MealCard]: 'Yemek Kartı',
  [PaymentMethod.CustomerCard]: 'Müşteri Kartı',
  [PaymentMethod.Mixed]: 'Karma',
};

function StatusBadgeRenderer(props: ICellRendererParams) {
  const info = STATUS_MAP[props.value as SaleStatus];
  if (!info) return <span>{props.value}</span>;
  return <Badge variant={info.variant}>{info.label}</Badge>;
}

function PaymentBadgeRenderer(props: ICellRendererParams) {
  if (!props.value) return <span>-</span>;
  const label = PAYMENT_MAP[props.value as string] ?? props.value;
  return <Badge variant="outline">{label}</Badge>;
}

const columns: ColDef<SaleListDto>[] = [
  { field: 'saleNumber', headerName: 'Satış No', width: 140 },
  { field: 'storeName', headerName: 'Mağaza', width: 160, valueFormatter: (p) => p.value ?? '-' },
  {
    field: 'saleDate',
    headerName: 'Tarih',
    width: 160,
    valueFormatter: (p) => (p.value ? formatDateTime(p.value) : '-'),
  },
  { field: 'customerName', headerName: 'Müşteri', width: 160, valueFormatter: (p) => p.value ?? '-' },
  { field: 'itemCount', headerName: 'Kalem', width: 80 },
  {
    field: 'grandTotal',
    headerName: 'Tutar',
    width: 130,
    type: 'rightAligned',
    valueFormatter: (p) => formatCurrency(p.value),
  },
  { field: 'paymentMethod', headerName: 'Ödeme', width: 130, cellRenderer: PaymentBadgeRenderer },
  { field: 'status', headerName: 'Durum', width: 130, cellRenderer: StatusBadgeRenderer },
];

export default function SaleListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      saleApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Satışlar"
        description="Tüm mağaza satışlarının listesi"
      />
      <DataTable<SaleListDto>
        tableId="sales"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/sales/${row.id}`)}
        searchPlaceholder="Satış no, mağaza veya müşteri ara..."
        exportFilename="satislar"
      />
    </div>
  );
}
