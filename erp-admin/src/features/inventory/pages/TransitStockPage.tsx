import { useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { inventoryApi } from '../api/inventoryApi';
import { formatDateTime, formatQuantity } from '../../../lib/utils/formatters';
import type { TransitStockDto } from '../types/inventory';

const TRANSIT_STATUS_LABELS: Record<string, string> = {
  Shipped: 'Sevk Edildi',
  InTransit: 'Yolda',
  Delivered: 'Teslim Edildi',
};

const columns: ColDef<TransitStockDto>[] = [
  { field: 'transferNumber', headerName: 'Transfer No', width: 140 },
  { field: 'productName', headerName: 'Ürün', flex: 1, minWidth: 200 },
  {
    field: 'quantity',
    headerName: 'Miktar',
    width: 110,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    colId: 'source',
    headerName: 'Kaynak',
    width: 160,
    valueGetter: (params) => params.data?.sourceLocation?.name ?? '',
  },
  {
    colId: 'destination',
    headerName: 'Hedef',
    width: 160,
    valueGetter: (params) => params.data?.destinationLocation?.name ?? '',
  },
  {
    field: 'shippedAt',
    headerName: 'Sevk Tarihi',
    width: 160,
    valueFormatter: (params) => params.value ? formatDateTime(params.value) : '',
  },
  {
    field: 'estimatedArrival',
    headerName: 'Beklenen Varış',
    width: 160,
    valueFormatter: (params) => params.value ? formatDateTime(params.value) : '—',
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 130,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => TRANSIT_STATUS_LABELS[params.data?.status ?? ''] ?? params.data?.status,
  },
];

export default function TransitStockPage() {
  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getTransitStock({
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
        title="Transit Stok"
        description="Transferde olan ürünler"
      />

      <DataTable<TransitStockDto>
        tableId="transit-stock"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Ürün veya transfer no ara..."
        exportFilename="transit-stok"
      />
    </div>
  );
}
