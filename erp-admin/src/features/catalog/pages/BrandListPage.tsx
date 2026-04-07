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
import { brandApi } from '../api/brandApi';
import { useCreateBrand, useUpdateBrand, useDeleteBrand } from '../hooks/useBrands';
import type { BrandDto } from '../types/brand';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const brandSchema = z.object({
  name: z.string().min(1, 'Marka adı zorunludur'),
  logoUrl: z.string().optional().or(z.literal('')),
});

type BrandFormValues = z.infer<typeof brandSchema>;

function ActiveBadge(props: { value: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${props.value ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
      {props.value ? 'Aktif' : 'Pasif'}
    </span>
  );
}

const columns: ColDef<BrandDto>[] = [
  { field: 'name', headerName: 'Marka Adı', flex: 1, minWidth: 200 },
  { field: 'isActive', headerName: 'Durum', width: 100, cellRenderer: ActiveBadge },
];

export default function BrandListPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<BrandDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BrandDto | null>(null);
  const [tableKey, setTableKey] = useState(0);

  const createMutation = useCreateBrand();
  const updateMutation = useUpdateBrand();
  const deleteMutation = useDeleteBrand();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<BrandFormValues>({
    resolver: zodResolver(brandSchema),
  });

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      brandApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    []
  );

  const openCreate = () => {
    setEditingBrand(null);
    reset({ name: '', logoUrl: '' });
    setDialogOpen(true);
  };

  const openEdit = (brand: BrandDto) => {
    setEditingBrand(brand);
    reset({ name: brand.name, logoUrl: brand.logoUrl ?? '' });
    setDialogOpen(true);
  };

  const onSubmit = (values: BrandFormValues) => {
    const data = { name: values.name, logoUrl: values.logoUrl || undefined };
    if (editingBrand) {
      updateMutation.mutate(
        { id: editingBrand.id, data },
        {
          onSuccess: () => {
            setDialogOpen(false);
            setTableKey((k) => k + 1);
          },
        }
      );
    } else {
      createMutation.mutate(data, {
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
        title="Markalar"
        description="Marka listesi ve yönetimi"
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Marka
          </Button>
        }
      />
      <DataTable<BrandDto>
        key={tableKey}
        tableId="brands"
        columns={columns}
        fetchData={fetchData}
        onRowClick={openEdit}
        searchPlaceholder="Marka ara..."
        exportFilename="markalar"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBrand ? 'Marka Düzenle' : 'Yeni Marka'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField label="Marka Adı" required error={errors.name?.message}>
              <Input {...register('name')} placeholder="Marka adı giriniz" />
            </FormField>
            <FormField label="Logo URL" error={errors.logoUrl?.message}>
              <Input {...register('logoUrl')} placeholder="https://..." />
            </FormField>
            <div className="flex justify-between">
              {editingBrand && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    setDialogOpen(false);
                    setDeleteTarget(editingBrand);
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
        title="Markayı Sil"
        description={`"${deleteTarget?.name}" markasını silmek istediğinize emin misiniz?`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
