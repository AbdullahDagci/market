import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { waybillApi } from '../api/transferApi';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { WaybillDto } from '../types/transfer';

const STATUS_MAP: Record<string, { label: string; bg: string; text: string }> = {
  active: { label: 'Aktif', bg: 'bg-green-100', text: 'text-green-700' },
  cancelled: { label: 'İptal', bg: 'bg-red-100', text: 'text-red-700' },
};

const columns: ColDef<WaybillDto>[] = [
  { field: 'number', headerName: 'İrsaliye No', width: 150 },
  { field: 'transferOrderNumber', headerName: 'Transfer No', width: 150 },
  {
    headerName: 'Gönderen → Alıcı',
    flex: 1,
    minWidth: 250,
    valueGetter: (params) => {
      const s = params.data?.sender?.name ?? '';
      const r = params.data?.receiver?.name ?? '';
      return `${s} → ${r}`;
    },
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 110,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: STATUS_MAP },
  },
  {
    field: 'issueDate',
    headerName: 'Tarih',
    width: 160,
    valueFormatter: (params) => formatDateTime(params.value),
  },
];

export default function WaybillListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      waybillApi.getAll({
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
        title="İrsaliyeler"
        description="Transfer irsaliye listesi"
      />
      <DataTable<WaybillDto>
        tableId="waybills"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/transfer/waybills/${row.id}`)}
        searchPlaceholder="İrsaliye no veya transfer no ara..."
        exportFilename="irsaliyeler"
      />
    </div>
  );
}
