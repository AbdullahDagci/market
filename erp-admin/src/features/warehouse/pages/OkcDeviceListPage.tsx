import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { okcDeviceApi } from '../api/okcDeviceApi';
import { useDeleteOkcDevice } from '../hooks/useOkcDevices';
import type { OkcDeviceDto } from '../types/okcDevice';

const columns: ColDef<OkcDeviceDto>[] = [
  { field: 'storeName', headerName: 'Mağaza', flex: 1 },
  { field: 'cashRegisterName', headerName: 'Kasa', width: 130 },
  { field: 'brand', headerName: 'Marka', width: 130 },
  { field: 'model', headerName: 'Model', width: 130 },
  { field: 'serialNumber', headerName: 'Seri No', width: 160 },
  {
    field: 'status',
    headerName: 'Durum',
    width: 140,
    cellRenderer: 'statusBadge',
  },
];

export default function OkcDeviceListPage() {
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<OkcDeviceDto | null>(null);
  const deleteDevice = useDeleteOkcDevice();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      okcDeviceApi.getAll({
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
    deleteDevice.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="ÖKC Cihazları"
        description="Ödeme kaydedici cihaz yönetimi"
        actions={
          <Button onClick={() => navigate('/locations/pos-devices/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Cihaz
          </Button>
        }
      />

      <DataTable<OkcDeviceDto>
        tableId="okc-devices"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/locations/pos-devices/${data.id}`)}
        searchPlaceholder="Cihaz ara..."
        exportFilename="okc-cihazlari"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Cihazı Sil"
        description={`"${deleteTarget?.serialNumber}" seri numaralı cihazı silmek istediğinize emin misiniz?`}
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteDevice.isPending}
      />
    </div>
  );
}
