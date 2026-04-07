import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus, Eye, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { purchaseRequestApi } from '../api/procurementApi';
import { useDeletePurchaseRequest } from '../hooks/useProcurement';
import type { PurchaseRequestDto } from '../types/procurement';

const PRIORITY_MAP: Record<number, { label: string; cls: string }> = {
  0: { label: 'Düşük', cls: 'bg-gray-100 text-gray-700' },
  1: { label: 'Normal', cls: 'bg-blue-100 text-blue-700' },
  2: { label: 'Yüksek', cls: 'bg-yellow-100 text-yellow-700' },
  3: { label: 'Acil', cls: 'bg-red-100 text-red-700' },
};
const STATUS_MAP: Record<number, { label: string; cls: string }> = {
  0: { label: 'Taslak', cls: 'bg-gray-100 text-gray-700' },
  1: { label: 'Gönderildi', cls: 'bg-blue-100 text-blue-700' },
  2: { label: 'Onaylandı', cls: 'bg-green-100 text-green-700' },
  3: { label: 'Reddedildi', cls: 'bg-red-100 text-red-700' },
};

function PriorityBadge(props: { value: number }) {
  const info = PRIORITY_MAP[props.value] ?? PRIORITY_MAP[1];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${info.cls}`}>{info.label}</span>;
}

function StatusBadgeCell(props: { value: number }) {
  const info = STATUS_MAP[props.value] ?? { label: String(props.value), cls: 'bg-gray-100 text-gray-700' };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${info.cls}`}>{info.label}</span>;
}

const columns: ColDef<PurchaseRequestDto>[] = [
  { field: 'requestNumber', headerName: 'Talep No', width: 150 },
  {
    field: 'requestedBy',
    headerName: 'Talep Eden',
    flex: 1,
    minWidth: 160,
    valueFormatter: (params) => params.value ?? '-',
  },
  {
    field: 'priority',
    headerName: 'Öncelik',
    width: 120,
    cellRenderer: PriorityBadge,
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 130,
    cellRenderer: StatusBadgeCell,
  },
  {
    field: 'createdAt',
    headerName: 'Tarih',
    width: 140,
    valueFormatter: (params) =>
      params.value ? new Date(params.value).toLocaleDateString('tr-TR') : '',
  },
];

export default function PurchaseRequestListPage() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [tableKey, setTableKey] = useState(0);
  const deleteMutation = useDeletePurchaseRequest();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return purchaseRequestApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      });
    },
    []
  );

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate(deleteId, { onSuccess: () => { setDeleteId(null); setTableKey((k) => k + 1); } });
  };

  const columnsWithActions: ColDef<PurchaseRequestDto>[] = [
    ...columns,
    {
      colId: 'actions',
      headerName: '',
      width: 100,
      sortable: false,
      filter: false,
      floatingFilter: false,
      cellRenderer: (params: { data: PurchaseRequestDto }) => {
        if (!params.data) return null;
        return (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => navigate(`/purchasing/requests/${params.data.id}`)}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => setDeleteId(params.data.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Satın Alma Talepleri"
        description="Satın alma taleplerini görüntüle ve yönet"
        actions={
          <Button onClick={() => navigate('/purchasing/requests/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Talep
          </Button>
        }
      />

      <DataTable<PurchaseRequestDto>
        key={tableKey}
        tableId="purchase-requests-list"
        columns={columnsWithActions}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/purchasing/requests/${data.id}`)}
        searchPlaceholder="Talep ara..."
        exportFilename="satin-alma-talepleri"
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Talebi Sil"
        description="Bu talebi silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
