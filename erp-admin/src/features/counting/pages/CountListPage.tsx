import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { countingApi } from '../api/countingApi';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { StockCountDto } from '../types/counting';

const STATUS_MAP: Record<string, { label: string; bg: string; text: string }> = {
  draft: { label: 'Taslak', bg: 'bg-gray-100', text: 'text-gray-700' },
  in_progress: { label: 'Devam Ediyor', bg: 'bg-blue-100', text: 'text-blue-700' },
  completed: { label: 'Tamamlandı', bg: 'bg-yellow-100', text: 'text-yellow-700' },
  approved: { label: 'Onaylandı', bg: 'bg-green-100', text: 'text-green-700' },
  cancelled: { label: 'İptal', bg: 'bg-red-100', text: 'text-red-700' },
};

const TYPE_MAP: Record<string, { label: string; bg: string; text: string }> = {
  full: { label: 'Tam Sayım', bg: 'bg-blue-100', text: 'text-blue-700' },
  partial: { label: 'Kısmi Sayım', bg: 'bg-purple-100', text: 'text-purple-700' },
  cycle: { label: 'Döngüsel Sayım', bg: 'bg-cyan-100', text: 'text-cyan-700' },
};

const columns: ColDef<StockCountDto>[] = [
  { field: 'number', headerName: 'Sayım No', width: 140 },
  {
    field: 'type',
    headerName: 'Sayım Tipi',
    width: 150,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: TYPE_MAP },
  },
  {
    field: 'locationId',
    headerName: 'Lokasyon',
    flex: 1,
    minWidth: 180,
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
    headerName: 'Oluşturma Tarihi',
    width: 170,
    valueFormatter: (params) => formatDateTime(params.value),
  },
];

export default function CountListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      countingApi.getAll({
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
        title="Sayım Listesi"
        description="Stok sayım işlemleri"
        actions={
          <Button onClick={() => navigate('/counting/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Sayım
          </Button>
        }
      />
      <DataTable<StockCountDto>
        tableId="stock-counts"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/counting/${row.id}`)}
        searchPlaceholder="Sayım no veya lokasyon ara..."
        exportFilename="sayim-listesi"
      />
    </div>
  );
}
