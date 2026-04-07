import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { purchaseOrderApi } from '../api/procurementApi';
import { formatCurrency } from '../../../lib/utils/formatters';
import type { PurchaseOrderDto } from '../types/procurement';

const STATUS_MAP: Record<number, { label: string; cls: string }> = {
  0: { label: 'Taslak', cls: 'bg-gray-100 text-gray-700' },
  1: { label: 'Onaylandı', cls: 'bg-blue-100 text-blue-700' },
  2: { label: 'Kısmi Teslim', cls: 'bg-green-100 text-green-700' },
  3: { label: 'Tamamlandı', cls: 'bg-yellow-100 text-yellow-700' },
  4: { label: 'Kapatıldı', cls: 'bg-green-100 text-green-700' },
  5: { label: 'İptal', cls: 'bg-red-100 text-red-700' },
};

const PRICE_SOURCE_MAP: Record<number, { label: string; cls: string }> = {
  0: { label: 'Manuel', cls: 'bg-gray-100 text-gray-700' },
  1: { label: 'Tekliften', cls: 'bg-blue-100 text-blue-700' },
  2: { label: 'Sözleşmeden', cls: 'bg-purple-100 text-purple-700' },
};

function StatusBadge(props: { value: number }) {
  const info = STATUS_MAP[props.value] ?? { label: String(props.value), cls: 'bg-gray-100 text-gray-700' };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${info.cls}`}>{info.label}</span>;
}

function PriceSourceBadge(props: { value: number }) {
  const info = PRICE_SOURCE_MAP[props.value] ?? PRICE_SOURCE_MAP[0];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${info.cls}`}>{info.label}</span>;
}

const columns: ColDef<PurchaseOrderDto>[] = [
  { field: 'orderNumber', headerName: 'Sipariş No', width: 150 },
  { field: 'supplierName', headerName: 'Tedarikçi', flex: 1, minWidth: 180, valueFormatter: (p) => p.value ?? '-' },
  { field: 'warehouseName', headerName: 'Depo', width: 140, valueFormatter: (p) => p.value ?? '-' },
  { field: 'priceSource', headerName: 'Fiyat Kaynağı', width: 130, cellRenderer: PriceSourceBadge },
  { field: 'status', headerName: 'Durum', width: 130, cellRenderer: StatusBadge },
  {
    field: 'totalAmount',
    headerName: 'Tutar',
    width: 140,
    cellClass: 'text-right',
    valueFormatter: (params) => (params.value != null ? formatCurrency(params.value) : ''),
  },
  {
    field: 'createdAt',
    headerName: 'Tarih',
    width: 120,
    valueFormatter: (p) => p.value ? new Date(p.value).toLocaleDateString('tr-TR') : '',
  },
];

export default function PurchaseOrderListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return purchaseOrderApi.getAll({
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
        title="Satın Alma Siparişleri"
        description="Satın alma siparişlerini görüntüle ve yönet"
        actions={
          <Button onClick={() => navigate('/purchasing/orders/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Sipariş
          </Button>
        }
      />

      <DataTable<PurchaseOrderDto>
        tableId="purchase-orders-list"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/purchasing/orders/${data.id}`)}
        searchPlaceholder="Sipariş ara..."
        exportFilename="satin-alma-siparisleri"
      />
    </div>
  );
}
