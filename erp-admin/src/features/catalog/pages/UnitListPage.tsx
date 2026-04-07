import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { unitApi } from '../api/unitApi';
import { useCreateUnit, useUpdateUnit, useDeleteUnit } from '../hooks/useUnits';
import type { UnitDto } from '../types/unit';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const unitSchema = z.object({
  name: z.string().min(1, 'Birim adı zorunludur'),
  symbol: z.string().min(1, 'Kısaltma zorunludur'),
});

type UnitFormValues = z.infer<typeof unitSchema>;

const columns: ColDef<UnitDto>[] = [
  { field: 'name', headerName: 'Birim Adı', flex: 1, minWidth: 200 },
  { field: 'symbol', headerName: 'Kısaltma', width: 120 },
  {
    field: 'isActive',
    headerName: 'Durum',
    width: 100,
    cellRenderer: (props: { value: boolean }) => (
      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${props.value ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
        {props.value ? 'Aktif' : 'Pasif'}
      </span>
    ),
  },
];

export default function UnitListPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<UnitDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UnitDto | null>(null);
  const [tableKey, setTableKey] = useState(0);

  const createMutation = useCreateUnit();
  const updateMutation = useUpdateUnit();
  const deleteMutation = useDeleteUnit();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UnitFormValues>({
    resolver: zodResolver(unitSchema),
  });

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      unitApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    []
  );

  const openCreate = () => {
    setEditingUnit(null);
    reset({ name: '', symbol: '' });
    setDialogOpen(true);
  };

  const openEdit = (unit: UnitDto) => {
    setEditingUnit(unit);
    reset({ name: unit.name, symbol: unit.symbol });
    setDialogOpen(true);
  };

  const onSubmit = (values: UnitFormValues) => {
    if (editingUnit) {
      updateMutation.mutate(
        { id: editingUnit.id, data: values },
        {
          onSuccess: () => {
            setDialogOpen(false);
            setTableKey((k) => k + 1);
          },
        }
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => {
          setDialogOpen(false);
          setTableKey((k) => k + 1);
        },
      });
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
        setTableKey((k) => k + 1);
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Birimler"
        description="Ölçü birimi listesi ve yönetimi"
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Birim
          </Button>
        }
      />
      <DataTable<UnitDto>
        key={tableKey}
        tableId="units"
        columns={columns}
        fetchData={fetchData}
        onRowClick={openEdit}
        searchPlaceholder="Birim ara..."
        exportFilename="birimler"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUnit ? 'Birim Düzenle' : 'Yeni Birim'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField label="Birim Adı" required error={errors.name?.message}>
              <Input {...register('name')} placeholder="Örn: Kilogram" />
            </FormField>
            <FormField label="Kısaltma" required error={errors.symbol?.message}>
              <Input {...register('symbol')} placeholder="Örn: kg" />
            </FormField>
            <div className="flex justify-between">
              {editingUnit && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    setDialogOpen(false);
                    setDeleteTarget(editingUnit);
                  }}
                >
                  Sil
                </Button>
              )}
              <div className="ml-auto">
                <FormActions
                  onSave={handleSubmit(onSubmit)}
                  onCancel={() => setDialogOpen(false)}
                  isLoading={createMutation.isPending || updateMutation.isPending}
                  isDirty={isDirty}
                />
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Birimi Sil"
        description={`"${deleteTarget?.name}" birimini silmek istediğinize emin misiniz?`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
