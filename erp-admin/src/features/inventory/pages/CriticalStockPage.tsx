import { useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { inventoryApi } from '../api/inventoryApi';
import { formatQuantity } from '../../../lib/utils/formatters';
import type { StockBalanceDto } from '../types/inventory';

const columns: ColDef<StockBalanceDto>[] = [
  { field: 'sku', headerName: 'SKU', width: 120 },
  { field: 'productName', headerName: 'Ürün Adı', flex: 1, minWidth: 200 },
  { field: 'locationName', headerName: 'Lokasyon', width: 160 },
  {
    field: 'quantity',
    headerName: 'Mevcut Stok',
    width: 120,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
    cellStyle: (params) => {
      const data = params.data;
      if (data && data.reorderPoint != null && (data.quantity ?? 0) <= data.reorderPoint) {
        return { color: '#dc2626', fontWeight: 'bold' };
      }
      return null;
    },
  },
  {
    field: 'reorderPoint',
    headerName: 'Yeniden Sipariş Noktası',
    width: 180,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    field: 'minLevel',
    headerName: 'Min. Seviye',
    width: 120,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    field: 'availableQuantity',
    headerName: 'Kullanılabilir',
    width: 120,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  { field: 'unit', headerName: 'Birim', width: 80 },
  {
    field: 'status',
    headerName: 'Durum',
    width: 110,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => {
      const s = params.data?.status;
      if (s === 'critical') return 'Kritik';
      if (s === 'zero') return 'Sıfır';
      if (s === 'negative') return 'Negatif';
      return 'Normal';
    },
  },
];

export default function CriticalStockPage() {
  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getCriticalStock({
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
        title="Kritik Stok"
        description="Yeniden sipariş noktasının altındaki ürünler"
      />

      <DataTable<StockBalanceDto>
        tableId="critical-stock"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Ürün ara..."
        exportFilename="kritik-stok"
      />
    </div>
  );
}
