import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { discrepancyApi } from '../api/transferApi';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { DiscrepancyDto } from '../types/transfer';

const STATUS_MAP: Record<string, { label: string; bg: string; text: string }> = {
  open: { label: 'Açık', bg: 'bg-red-100', text: 'text-red-700' },
  investigating: { label: 'İnceleniyor', bg: 'bg-yellow-100', text: 'text-yellow-700' },
  resolved: { label: 'Çözüldü', bg: 'bg-green-100', text: 'text-green-700' },
  closed: { label: 'Kapatıldı', bg: 'bg-gray-100', text: 'text-gray-700' },
};

const TYPE_MAP: Record<string, { label: string; bg: string; text: string }> = {
  shortage: { label: 'Eksik', bg: 'bg-red-100', text: 'text-red-700' },
  surplus: { label: 'Fazla', bg: 'bg-blue-100', text: 'text-blue-700' },
  damage: { label: 'Hasar', bg: 'bg-orange-100', text: 'text-orange-700' },
};

const columns: ColDef<DiscrepancyDto>[] = [
  { field: 'number', headerName: 'Tutarsızlık No', width: 150 },
  { field: 'transferOrderNumber', headerName: 'Transfer No', width: 150 },
  {
    field: 'type',
    headerName: 'Tip',
    width: 110,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: TYPE_MAP },
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 130,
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

export default function DiscrepancyListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      discrepancyApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
        status: 'open',
      }),
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tutarsızlıklar"
        description="Transfer tutarsızlıkları — varsayılan filtre: açık"
      />
      <DataTable<DiscrepancyDto>
        tableId="discrepancies"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/transfer/discrepancies/${row.id}`)}
        searchPlaceholder="Tutarsızlık no veya transfer no ara..."
        exportFilename="tutarsizliklar"
      />
    </div>
  );
}
