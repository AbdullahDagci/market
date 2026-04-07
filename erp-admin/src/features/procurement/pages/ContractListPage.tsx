import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { contractApi } from '../api/procurementApi';
import { useCreateContract } from '../hooks/useProcurement';
import { ContractForm } from '../components/ContractForm';
import type { ContractDto } from '../types/procurement';

const STATUS_MAP: Record<string, string> = {
  active: 'Aktif',
  expired: 'Süresi Doldu',
  cancelled: 'İptal Edildi',
};

const columns: ColDef<ContractDto>[] = [
  { field: 'number', headerName: 'Sözleşme No', width: 150 },
  {
    field: 'supplier',
    headerName: 'Tedarikçi',
    flex: 1,
    minWidth: 180,
    valueGetter: (params) => params.data?.supplier?.name ?? '',
  },
  {
    field: 'startDate',
    headerName: 'Başlangıç',
    width: 120,
    valueFormatter: (params) =>
      params.value ? new Date(params.value).toLocaleDateString('tr-TR') : '',
  },
  {
    field: 'endDate',
    headerName: 'Bitiş',
    width: 120,
    valueFormatter: (params) =>
      params.value ? new Date(params.value).toLocaleDateString('tr-TR') : '',
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 130,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => STATUS_MAP[params.data?.status ?? ''] ?? params.data?.status,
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

export default function ContractListPage() {
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const createMutation = useCreateContract();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return contractApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      });
    },
    []
  );

  const columnsWithActions: ColDef<ContractDto>[] = columns.map((col) => {
    if (col.colId === 'actions') {
      return {
        ...col,
        cellRendererParams: {
          onView: (data: ContractDto) => navigate(`/purchasing/contracts/${data.id}`),
        },
      };
    }
    return col;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sözleşmeler"
        description="Tedarikçi sözleşmelerini görüntüle ve yönet"
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Sözleşme
          </Button>
        }
      />

      <DataTable<ContractDto>
        tableId="contracts-list"
        columns={columnsWithActions}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/purchasing/contracts/${data.id}`)}
        searchPlaceholder="Sözleşme ara..."
        exportFilename="sozlesmeler"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Yeni Sözleşme</DialogTitle>
          </DialogHeader>
          <ContractForm
            onSubmit={(data) => {
              createMutation.mutate(data, {
                onSuccess: () => setDialogOpen(false),
              });
            }}
            onCancel={() => setDialogOpen(false)}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
