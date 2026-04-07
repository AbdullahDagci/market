import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { supplierApi } from '../api/supplierApi';
import { useDeleteSupplier } from '../hooks/useSuppliers';
import type { SupplierDto } from '../types/supplier';

const columns: ColDef<SupplierDto>[] = [
  { field: 'code', headerName: 'Kod', width: 120 },
  { field: 'name', headerName: 'Tedarikçi Adı', flex: 1, minWidth: 200 },
  { field: 'taxNumber', headerName: 'Vergi No', width: 150 },
  { field: 'phone', headerName: 'Telefon', width: 150 },
  { field: 'email', headerName: 'E-posta', width: 200 },
  {
    field: 'isActive',
    headerName: 'Durum',
    width: 120,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => (params.data?.isActive ? 'Aktif' : 'Pasif'),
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

export default function SupplierListPage() {
  const navigate = useNavigate();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const deleteMutation = useDeleteSupplier();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return supplierApi.getAll({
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
    deleteMutation.mutate(deleteId, {
      onSuccess: () => setDeleteId(null),
    });
  };

  const columnsWithActions: ColDef<SupplierDto>[] = columns.map((col) => {
    if (col.colId === 'actions') {
      return {
        ...col,
        cellRendererParams: {
          onView: (data: SupplierDto) => navigate(`/suppliers/${data.id}`),
          onDelete: (data: SupplierDto) => setDeleteId(data.id),
        },
      };
    }
    return col;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tedarikçiler"
        description="Tedarikçi listesi ve yönetimi"
        actions={
          <Button onClick={() => navigate('/suppliers/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Tedarikçi
          </Button>
        }
      />

      <DataTable<SupplierDto>
        tableId="suppliers-list"
        columns={columnsWithActions}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/suppliers/${data.id}`)}
        searchPlaceholder="Tedarikçi ara..."
        exportFilename="tedarikciler"
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Tedarikçiyi Sil"
        description="Bu tedarikçiyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
