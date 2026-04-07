import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { warehouseApi } from '../api/warehouseApi';
import { useDeleteWarehouse } from '../hooks/useWarehouses';
import type { WarehouseDto } from '../types/warehouse';

const columns: ColDef<WarehouseDto>[] = [
  { field: 'code', headerName: 'Kod', width: 120 },
  { field: 'name', headerName: 'Depo Adı', flex: 1 },
  { field: 'city', headerName: 'Şehir', width: 140 },
  {
    field: 'isDefault',
    headerName: 'Varsayılan',
    width: 130,
    cellRenderer: ({ value }: { value: boolean }) =>
      value ? (
        <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
          Varsayılan
        </Badge>
      ) : null,
  },
  {
    field: 'zoneCount',
    headerName: 'Bölge Sayısı',
    width: 130,
    type: 'rightAligned',
  },
];

export default function WarehouseListPage() {
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<WarehouseDto | null>(null);
  const deleteWarehouse = useDeleteWarehouse();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      warehouseApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    []
  );

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteWarehouse.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Depolar"
        description="Depo yönetimi"
        actions={
          <Button onClick={() => navigate('/locations/warehouses/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Depo
          </Button>
        }
      />

      <DataTable<WarehouseDto>
        tableId="warehouses"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/locations/warehouses/${data.id}`)}
        searchPlaceholder="Depo ara..."
        exportFilename="depolar"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Depoyu Sil"
        description={`"${deleteTarget?.name}" deposunu silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`}
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteWarehouse.isPending}
      />
    </div>
  );
}
