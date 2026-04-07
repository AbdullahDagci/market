import { useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { inventoryApi } from '../api/inventoryApi';
import { formatCurrency, formatQuantity } from '../../../lib/utils/formatters';
import type { ConsignmentStockDto } from '../types/inventory';

const CONSIGNMENT_STATUS_LABELS: Record<string, string> = {
  Active: 'Aktif',
  Completed: 'Tamamlandı',
  Cancelled: 'İptal',
};

const columns: ColDef<ConsignmentStockDto>[] = [
  { field: 'supplierName', headerName: 'Tedarikçi', width: 180 },
  { field: 'productName', headerName: 'Ürün', flex: 1, minWidth: 200 },
  { field: 'sku', headerName: 'SKU', width: 120 },
  { field: 'locationName', headerName: 'Lokasyon', width: 160 },
  {
    field: 'quantity',
    headerName: 'Miktar',
    width: 110,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    field: 'agreedPrice',
    headerName: 'Anlaşmalı Fiyat',
    width: 140,
    type: 'numericColumn',
    valueFormatter: (params) => formatCurrency(params.value ?? 0),
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 120,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => CONSIGNMENT_STATUS_LABELS[params.data?.status ?? ''] ?? params.data?.status,
  },
];

export default function ConsignmentStockPage() {
  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getConsignmentStock({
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
        title="Konsinye Stok"
        description="Tedarikçiye ait konsinye stok bilgileri"
      />

      <DataTable<ConsignmentStockDto>
        tableId="consignment-stock"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Tedarikçi veya ürün ara..."
        exportFilename="konsinye-stok"
      />
    </div>
  );
}
