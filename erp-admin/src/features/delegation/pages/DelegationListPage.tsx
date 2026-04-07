import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { delegationApi } from '../api/delegationApi';
import { useRevokeDelegation } from '../hooks/useDelegations';
import type { DelegationListDto, DelegationStatus } from '../types/delegation';

const statusConfig: Record<DelegationStatus, { label: string; className: string }> = {
  Active: {
    label: 'Aktif',
    className: 'bg-green-100 text-green-800 border-green-200',
  },
  Expired: {
    label: 'Süresi Dolmuş',
    className: 'bg-gray-100 text-gray-800 border-gray-200',
  },
  Revoked: {
    label: 'İptal Edildi',
    className: 'bg-red-100 text-red-800 border-red-200',
  },
};

const formatDate = (dateStr: string) => {
  try {
    return format(new Date(dateStr), 'dd MMM yyyy', { locale: tr });
  } catch {
    return dateStr;
  }
};

const columns: ColDef<DelegationListDto>[] = [
  { field: 'delegatorName', headerName: 'Vekalet Veren', flex: 1, minWidth: 180 },
  { field: 'delegateName', headerName: 'Vekil', flex: 1, minWidth: 180 },
  {
    field: 'startDate',
    headerName: 'Başlangıç',
    width: 140,
    valueFormatter: (params) => (params.value ? formatDate(params.value) : ''),
  },
  {
    field: 'endDate',
    headerName: 'Bitiş',
    width: 140,
    valueFormatter: (params) => (params.value ? formatDate(params.value) : ''),
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 140,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => {
      const status = params.data?.status;
      return status ? statusConfig[status]?.label ?? status : '';
    },
  },
  { field: 'roleCount', headerName: 'Rol Sayısı', width: 120 },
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

export default function DelegationListPage() {
  const navigate = useNavigate();
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const revokeMutation = useRevokeDelegation();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return delegationApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      });
    },
    []
  );

  const handleRevoke = () => {
    if (!revokeId) return;
    revokeMutation.mutate(revokeId, {
      onSuccess: () => setRevokeId(null),
    });
  };

  const columnsWithActions: ColDef<DelegationListDto>[] = columns.map((col) => {
    if (col.colId === 'actions') {
      return {
        ...col,
        cellRendererParams: {
          onView: (data: DelegationListDto) => navigate(`/delegations/${data.id}`),
          onDelete: (data: DelegationListDto) => {
            if (data.status === 'Active') {
              setRevokeId(data.id);
            }
          },
          deleteLabel: 'İptal Et',
          hideDelete: (data: DelegationListDto) => data.status !== 'Active',
        },
      };
    }
    return col;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vekaletler"
        description="Vekalet listesi ve yönetimi"
        actions={
          <Button onClick={() => navigate('/delegations/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Vekalet
          </Button>
        }
      />

      <DataTable<DelegationListDto>
        tableId="delegations-list"
        columns={columnsWithActions}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/delegations/${data.id}`)}
        searchPlaceholder="Vekalet ara..."
        exportFilename="vekaletler"
      />

      <ConfirmDialog
        open={!!revokeId}
        onOpenChange={(open) => !open && setRevokeId(null)}
        title="Vekaleti İptal Et"
        description="Bu vekaleti iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="İptal Et"
        variant="destructive"
        onConfirm={handleRevoke}
        isLoading={revokeMutation.isPending}
      />
    </div>
  );
}
