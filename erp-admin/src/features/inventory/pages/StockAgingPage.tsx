import { useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { inventoryApi } from '../api/inventoryApi';
import { formatDate, formatQuantity } from '../../../lib/utils/formatters';
import type { StockAgingDto } from '../types/inventory';

const BUCKET_LABELS: Record<string, string> = {
  '0-30': '0-30 Gün',
  '31-60': '31-60 Gün',
  '61-90': '61-90 Gün',
  '91-180': '91-180 Gün',
  '180+': '180+ Gün',
};

const columns: ColDef<StockAgingDto>[] = [
  { field: 'sku', headerName: 'SKU', width: 120 },
  { field: 'productName', headerName: 'Ürün Adı', flex: 1, minWidth: 200 },
  { field: 'locationName', headerName: 'Lokasyon', width: 160 },
  {
    field: 'lastMovementDate',
    headerName: 'Son Hareket Tarihi',
    width: 160,
    valueFormatter: (params) => params.value ? formatDate(params.value) : '—',
  },
  {
    field: 'daysSinceLastMovement',
    headerName: 'Gün Sayısı',
    width: 110,
    type: 'numericColumn',
    valueFormatter: (params) => params.value != null ? `${params.value} gün` : '—',
  },
  {
    field: 'quantity',
    headerName: 'Miktar',
    width: 110,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    field: 'agingBucket',
    headerName: 'Yaşlandırma',
    width: 130,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => BUCKET_LABELS[params.data?.agingBucket ?? ''] ?? params.data?.agingBucket,
  },
];

export default function StockAgingPage() {
  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getAging({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      });
    },
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stok Yaşlandırma"
        description="Son hareket tarihine göre stok yaşlandırma analizi"
      />

      <DataTable<StockAgingDto>
        tableId="stock-aging"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Ürün ara..."
        exportFilename="stok-yaslandirma"
      />
    </div>
  );
}
