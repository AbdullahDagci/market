import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { rfqApi } from '../api/procurementApi';
import type { RfqDto } from '../types/procurement';

const STATUS_MAP: Record<string, string> = {
  open: 'Açık',
  closed: 'Kapalı',
  converted: 'Dönüştürüldü',
};

const columns: ColDef<RfqDto>[] = [
  { field: 'number', headerName: 'RFQ No', width: 150 },
  { field: 'purchaseRequestId', headerName: 'Talep ID', width: 150 },
  {
    field: 'suppliers',
    headerName: 'Tedarikçiler',
    flex: 1,
    minWidth: 200,
    valueGetter: (params) =>
      params.data?.suppliers?.map((s) => s.name).join(', ') ?? '',
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 130,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => STATUS_MAP[params.data?.status ?? ''] ?? params.data?.status,
  },
  {
    field: 'submissionDeadline',
    headerName: 'Son Tarih',
    width: 130,
    valueFormatter: (params) =>
      params.value ? new Date(params.value).toLocaleDateString('tr-TR') : '—',
  },
  {
    field: 'createdAt',
    headerName: 'Oluşturulma',
    width: 130,
    valueFormatter: (params) =>
      params.value ? new Date(params.value).toLocaleDateString('tr-TR') : '',
  },
  {
    colId: 'actions',
    headerName: 'İşlemler',
    width: 120,
    sortable: false,
    filter: false,
    floatingFilter: false,
    cellRenderer: 'actionsCellRenderer',
  },
];

export default function RfqListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return rfqApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      });
    },
    []
  );

  const columnsWithActions: ColDef<RfqDto>[] = columns.map((col) => {
    if (col.colId === 'actions') {
      return {
        ...col,
        cellRendererParams: {
          onView: (data: RfqDto) => navigate(`/purchasing/rfq/${data.id}`),
        },
      };
    }
    return col;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teklif Talepleri (RFQ)"
        description="Teklif taleplerini görüntüle ve yönet"
        actions={
          <Button onClick={() => navigate('/purchasing/rfq/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni RFQ
          </Button>
        }
      />

      <DataTable<RfqDto>
        tableId="rfq-list"
        columns={columnsWithActions}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/purchasing/rfq/${data.id}`)}
        searchPlaceholder="RFQ ara..."
        exportFilename="teklif-talepleri"
      />
    </div>
  );
}
