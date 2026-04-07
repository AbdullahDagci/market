import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { transferOrderApi } from '../api/transferApi';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { TransferOrderDto } from '../types/transfer';

const STATUS_MAP: Record<string, { label: string; bg: string; text: string }> = {
  draft: { label: 'Taslak', bg: 'bg-gray-100', text: 'text-gray-700' },
  approved: { label: 'Onaylandı', bg: 'bg-green-100', text: 'text-green-700' },
  picking: { label: 'Toplama', bg: 'bg-blue-100', text: 'text-blue-700' },
  shipped: { label: 'Sevk Edildi', bg: 'bg-indigo-100', text: 'text-indigo-700' },
  partial_delivered: { label: 'Kısmi Teslim', bg: 'bg-orange-100', text: 'text-orange-700' },
  delivered: { label: 'Teslim Edildi', bg: 'bg-teal-100', text: 'text-teal-700' },
  completed: { label: 'Tamamlandı', bg: 'bg-emerald-100', text: 'text-emerald-700' },
  cancelled: { label: 'İptal', bg: 'bg-red-100', text: 'text-red-700' },
};

const TYPE_MAP: Record<string, { label: string; bg: string; text: string }> = {
  store_request: { label: 'Mağaza Talebi', bg: 'bg-purple-100', text: 'text-purple-700' },
  manual: { label: 'Manuel', bg: 'bg-blue-100', text: 'text-blue-700' },
  rebalance: { label: 'Dengeleme', bg: 'bg-cyan-100', text: 'text-cyan-700' },
};

const columns: ColDef<TransferOrderDto>[] = [
  { field: 'number', headerName: 'Emir No', width: 140 },
  {
    field: 'type',
    headerName: 'Tip',
    width: 140,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: TYPE_MAP },
  },
  {
    headerName: 'Kaynak → Hedef',
    flex: 1,
    minWidth: 250,
    valueGetter: (params) => {
      const s = params.data?.source?.name ?? '';
      const d = params.data?.destination?.name ?? '';
      return `${s} → ${d}`;
    },
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 140,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: STATUS_MAP },
  },
  {
    field: 'createdAt',
    headerName: 'Tarih',
    width: 160,
    valueFormatter: (params) => formatDateTime(params.value),
  },
];

export default function TransferOrderListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      transferOrderApi.getAll({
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
        title="Transfer Emirleri"
        description="Depo ve mağaza arası transfer emirleri"
        actions={
          <Button onClick={() => navigate('/transfer/orders/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Transfer Emri
          </Button>
        }
      />
      <DataTable<TransferOrderDto>
        tableId="transfer-orders"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/transfer/orders/${row.id}`)}
        searchPlaceholder="Emir no veya lokasyon ara..."
        exportFilename="transfer-emirleri"
      />
    </div>
  );
}
