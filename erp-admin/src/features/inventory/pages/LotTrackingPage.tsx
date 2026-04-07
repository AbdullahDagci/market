import { useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { inventoryApi } from '../api/inventoryApi';
import { formatDate, formatQuantity } from '../../../lib/utils/formatters';
import type { LotDto } from '../types/inventory';

const LOT_STATUS_LABELS: Record<string, string> = {
  Active: 'Aktif',
  ExpiringLot: 'SKT Yakın',
  Expired: 'Süresi Dolmuş',
  Blocked: 'Bloke',
};

const columns: ColDef<LotDto>[] = [
  { field: 'lotNumber', headerName: 'Lot No', width: 140 },
  { field: 'productName', headerName: 'Ürün', flex: 1, minWidth: 200 },
  { field: 'sku', headerName: 'SKU', width: 120 },
  { field: 'locationName', headerName: 'Lokasyon', width: 160 },
  {
    field: 'expiryDate',
    headerName: 'Son Kullanma Tarihi',
    width: 160,
    valueFormatter: (params) => params.value ? formatDate(params.value) : '—',
  },
  {
    field: 'daysUntilExpiry',
    headerName: 'Kalan Gün',
    width: 110,
    type: 'numericColumn',
    valueFormatter: (params) => params.value != null ? `${params.value} gün` : '—',
  },
  {
    field: 'quantity',
    headerName: 'Kalan Miktar',
    width: 120,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 130,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => LOT_STATUS_LABELS[params.data?.status ?? ''] ?? params.data?.status,
  },
  {
    field: 'receivedAt',
    headerName: 'Alım Tarihi',
    width: 130,
    valueFormatter: (params) => params.value ? formatDate(params.value) : '',
  },
];

export default function LotTrackingPage() {
  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getLots({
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
        title="Lot Takibi"
        description="Lot numarası ve son kullanma tarihine göre stok takibi"
      />

      <DataTable<LotDto>
        tableId="lot-tracking"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Lot no veya ürün ara..."
        exportFilename="lot-takibi"
      />
    </div>
  );
}
