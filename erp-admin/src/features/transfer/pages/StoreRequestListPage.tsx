import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { storeRequestApi } from '../api/transferApi';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { StoreRequestDto } from '../types/transfer';

const STATUS_MAP: Record<string, { label: string; bg: string; text: string }> = {
  draft: { label: 'Taslak', bg: 'bg-gray-100', text: 'text-gray-700' },
  pending: { label: 'Beklemede', bg: 'bg-yellow-100', text: 'text-yellow-700' },
  approved: { label: 'Onaylandı', bg: 'bg-green-100', text: 'text-green-700' },
  partial: { label: 'Kısmi Onay', bg: 'bg-blue-100', text: 'text-blue-700' },
  rejected: { label: 'Reddedildi', bg: 'bg-red-100', text: 'text-red-700' },
};

const PRIORITY_MAP: Record<string, { label: string; bg: string; text: string }> = {
  normal: { label: 'Normal', bg: 'bg-gray-100', text: 'text-gray-700' },
  urgent: { label: 'Acil', bg: 'bg-orange-100', text: 'text-orange-700' },
  critical: { label: 'Kritik', bg: 'bg-red-100', text: 'text-red-700' },
};

const columns: ColDef<StoreRequestDto>[] = [
  { field: 'number', headerName: 'Talep No', width: 140 },
  {
    field: 'store.name',
    headerName: 'Mağaza',
    flex: 1,
    minWidth: 180,
    valueGetter: (params) => params.data?.store?.name ?? '',
  },
  {
    field: 'priority',
    headerName: 'Öncelik',
    width: 120,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: PRIORITY_MAP },
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 130,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: STATUS_MAP },
  },
  {
    headerName: 'Kalem Sayısı',
    width: 120,
    type: 'numericColumn',
    valueGetter: (params) => params.data?.items?.length ?? 0,
  },
  {
    field: 'createdAt',
    headerName: 'Tarih',
    width: 160,
    valueFormatter: (params) => formatDateTime(params.value),
  },
];

export default function StoreRequestListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      storeRequestApi.getAll({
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
        title="Mağaza Talepleri"
        description="Mağazalardan gelen stok talepleri"
        actions={
          <Button onClick={() => navigate('/transfer/store-requests/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Talep
          </Button>
        }
      />
      <DataTable<StoreRequestDto>
        tableId="store-requests"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/transfer/store-requests/${row.id}`)}
        searchPlaceholder="Talep no veya mağaza ara..."
        exportFilename="magaza-talepleri"
      />
    </div>
  );
}
