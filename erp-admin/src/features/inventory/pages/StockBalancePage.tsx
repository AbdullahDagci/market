import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { inventoryApi } from '../api/inventoryApi';
import { formatCurrency, formatQuantity } from '../../../lib/utils/formatters';
import type { StockBalanceDto } from '../types/inventory';

const columns: ColDef<StockBalanceDto>[] = [
  { field: 'sku', headerName: 'SKU', width: 120 },
  { field: 'productName', headerName: 'Ürün Adı', flex: 1, minWidth: 200 },
  { field: 'variantName', headerName: 'Varyant', width: 140 },
  { field: 'locationType', headerName: 'Lokasyon Tipi', width: 120,
    valueGetter: (params) => {
      const t = params.data?.locationType;
      return t === 'warehouse' ? 'Depo' : t === 'store' ? 'Mağaza' : t ?? '';
    },
  },
  { field: 'locationName', headerName: 'Lokasyon', width: 160 },
  {
    field: 'quantity',
    headerName: 'Miktar',
    width: 110,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    field: 'reservedQuantity',
    headerName: 'Rezerve',
    width: 100,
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
  {
    field: 'unitCost',
    headerName: 'Birim Maliyet',
    width: 130,
    type: 'numericColumn',
    valueFormatter: (params) => formatCurrency(params.value ?? 0),
  },
  {
    field: 'totalValue',
    headerName: 'Toplam Değer',
    width: 140,
    type: 'numericColumn',
    valueFormatter: (params) => formatCurrency(params.value ?? 0),
  },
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

export default function StockBalancePage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getBalance({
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
        title="Stok Bakiyesi"
        description="Tüm lokasyonlardaki güncel stok durumu"
      />

      <DataTable<StockBalanceDto>
        tableId="stock-balance"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Ürün veya SKU ara..."
        exportFilename="stok-bakiyesi"
      />
    </div>
  );
}
