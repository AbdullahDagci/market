import { useCallback } from 'react';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Badge } from '../../../components/ui/badge';
import { priceHistoryApi } from '../api/pricingApi';
import { formatCurrency, formatDateTime } from '../../../lib/utils/formatters';
import type { PriceHistoryDto } from '../types/pricing';
import { PriceChangeSource } from '../types/pricing';

const SOURCE_MAP: Record<PriceChangeSource, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  [PriceChangeSource.PriceList]: { label: 'Fiyat Listesi', variant: 'default' },
  [PriceChangeSource.StoreOverride]: { label: 'Mağaza Tanımı', variant: 'outline' },
  [PriceChangeSource.Promotion]: { label: 'Promosyon', variant: 'secondary' },
  [PriceChangeSource.Manual]: { label: 'Manuel', variant: 'destructive' },
};

function SourceBadge(props: ICellRendererParams) {
  const info = SOURCE_MAP[props.value as PriceChangeSource];
  if (!info) return <span>{props.value}</span>;
  return <Badge variant={info.variant}>{info.label}</Badge>;
}

function PriceChangeRenderer(props: ICellRendererParams) {
  const row = props.data as PriceHistoryDto;
  return (
    <span className="text-sm">
      <span className="text-muted-foreground">{formatCurrency(row.oldPrice)}</span>
      <span className="mx-1">→</span>
      <span className="font-medium">{formatCurrency(row.newPrice)}</span>
    </span>
  );
}

const columns: ColDef<PriceHistoryDto>[] = [
  {
    field: 'changeDate',
    headerName: 'Tarih',
    width: 160,
    valueFormatter: (p) => (p.value ? formatDateTime(p.value) : '-'),
  },
  { field: 'productCode', headerName: 'Ürün Kodu', width: 130 },
  { field: 'productName', headerName: 'Ürün Adı', flex: 1, minWidth: 200 },
  {
    headerName: 'Fiyat Değişimi',
    width: 220,
    cellRenderer: PriceChangeRenderer,
  },
  { field: 'changedBy', headerName: 'Değiştiren', width: 150 },
  { field: 'source', headerName: 'Kaynak', width: 140, cellRenderer: SourceBadge },
];

export default function PriceHistoryPage() {
  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      priceHistoryApi.getAll({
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
        title="Fiyat Geçmişi"
        description="Tüm ürün fiyat değişikliklerinin geçmişi"
      />
      <DataTable<PriceHistoryDto>
        tableId="price-history"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Ürün kodu veya adı ile ara..."
        exportFilename="fiyat-gecmisi"
      />
    </div>
  );
}
