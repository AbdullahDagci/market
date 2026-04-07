import { useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { inventoryApi } from '../api/inventoryApi';
import { formatDate, formatQuantity } from '../../../lib/utils/formatters';
import type { MovementDto } from '../types/inventory';

// Backend enum: GoodsReceipt=0, TransferShipment=1, TransferReceive=2, SaleComplete=3, SaleReturn=4,
// CountAdjustmentPlus=5, CountAdjustmentMinus=6, WasteOut=7, OpeningStock=8, InternalTransfer=9, ...
const DOC_TYPE_MAP: Record<number, { label: string; cls: string }> = {
  0: { label: 'Mal Kabul', cls: 'bg-green-100 text-green-700' },
  1: { label: 'Transfer Çıkış', cls: 'bg-orange-100 text-orange-700' },
  2: { label: 'Transfer Giriş', cls: 'bg-blue-100 text-blue-700' },
  3: { label: 'Satış', cls: 'bg-purple-100 text-purple-700' },
  4: { label: 'Satış İade', cls: 'bg-teal-100 text-teal-700' },
  5: { label: 'Sayım (+)', cls: 'bg-green-100 text-green-700' },
  6: { label: 'Sayım (-)', cls: 'bg-red-100 text-red-700' },
  7: { label: 'Fire', cls: 'bg-red-100 text-red-700' },
  8: { label: 'Açılış Stoku', cls: 'bg-blue-100 text-blue-700' },
  9: { label: 'Depo İçi Transfer', cls: 'bg-yellow-100 text-yellow-700' },
};

const LOCATION_TYPE_MAP: Record<number, string> = {
  0: 'Depo',
  1: 'Mağaza',
};

function DocTypeBadge(props: { value: number }) {
  const info = DOC_TYPE_MAP[props.value] ?? { label: `Tip ${props.value}`, cls: 'bg-gray-100 text-gray-700' };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${info.cls}`}>{info.label}</span>;
}

const columns: ColDef<MovementDto>[] = [
  {
    field: 'movementDate',
    headerName: 'Tarih',
    width: 140,
    filter: 'agDateColumnFilter',
    filterParams: {
      browserDatePicker: true,
      comparator: (filterDate: Date, cellValue: string) => {
        if (!cellValue) return -1;
        const cellDate = new Date(cellValue);
        const cell = new Date(cellDate.getFullYear(), cellDate.getMonth(), cellDate.getDate());
        const filter = new Date(filterDate.getFullYear(), filterDate.getMonth(), filterDate.getDate());
        if (cell < filter) return -1;
        if (cell > filter) return 1;
        return 0;
      },
    },
    valueGetter: (params) => {
      if (!params.data?.movementDate) return null;
      // AG Grid date filter için Date objesi dön
      return new Date(params.data.movementDate);
    },
    valueFormatter: (params) => {
      if (!params.value) return '';
      const d = params.value instanceof Date ? params.value : new Date(params.value);
      return d.toLocaleDateString('tr-TR');
    },
  },
  {
    field: 'documentType',
    headerName: 'Belge Tipi',
    width: 150,
    cellRenderer: DocTypeBadge,
  },
  { field: 'documentNumber', headerName: 'Belge No', width: 150 },
  {
    colId: 'productNames',
    headerName: 'Ürün',
    flex: 1,
    minWidth: 200,
    cellRenderer: (params: any) => {
      const lines = params.data?.lines;
      if (!lines || lines.length === 0) return <span className="text-muted-foreground">-</span>;
      return <span>{lines.map((l: any) => l.productName ?? l.productCode ?? '?').join(', ')}</span>;
    },
  },
  {
    colId: 'totalQty',
    headerName: 'Miktar',
    width: 130,
    cellRenderer: (params: any) => {
      const lines = params.data?.lines;
      if (!lines || lines.length === 0) return <span className="text-muted-foreground">-</span>;
      const total = lines.reduce((sum: number, l: any) => sum + (l.quantity ?? 0), 0);
      return <span className="font-medium">{formatQuantity(total)}</span>;
    },
  },
  {
    field: 'locationType',
    headerName: 'Lokasyon',
    width: 100,
    valueFormatter: (params) => LOCATION_TYPE_MAP[params.value] ?? String(params.value ?? ''),
  },
  { field: 'createdBy', headerName: 'İşlemi Yapan', width: 140, valueFormatter: (p) => p.value ?? '-' },
  { field: 'notes', headerName: 'Not', width: 200, valueFormatter: (p) => p.value ?? '-' },
];

export default function MovementHistoryPage() {
  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getMovements({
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
        title="Stok Hareketleri"
        description="Tüm stok giriş ve çıkış hareketleri"
      />

      <DataTable<MovementDto>
        tableId="movement-history"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Belge no ara..."
        exportFilename="stok-hareketleri"
      />
    </div>
  );
}
