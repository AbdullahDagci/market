import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { storeApi } from '../api/storeApi';
import { useDeleteStore } from '../hooks/useStores';
import type { StoreDto } from '../types/store';

const columns: ColDef<StoreDto>[] = [
  { field: 'code', headerName: 'Kod', width: 120 },
  { field: 'name', headerName: 'Mağaza Adı', flex: 1 },
  { field: 'city', headerName: 'Şehir', width: 140 },
  {
    field: 'cashRegisterCount',
    headerName: 'Kasa Sayısı',
    width: 130,
    type: 'rightAligned',
  },
  {
    field: 'sectionCount',
    headerName: 'Bölüm Sayısı',
    width: 130,
    type: 'rightAligned',
  },
];

export default function StoreListPage() {
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<StoreDto | null>(null);
  const deleteStore = useDeleteStore();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      storeApi.getAll({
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
    deleteStore.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mağazalar"
        description="Mağaza yönetimi"
        actions={
          <Button onClick={() => navigate('/locations/stores/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Mağaza
          </Button>
        }
      />

      <DataTable<StoreDto>
        tableId="stores"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/locations/stores/${data.id}`)}
        searchPlaceholder="Mağaza ara..."
        exportFilename="magazalar"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Mağazayı Sil"
        description={`"${deleteTarget?.name}" mağazasını silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`}
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteStore.isPending}
      />
    </div>
  );
}
