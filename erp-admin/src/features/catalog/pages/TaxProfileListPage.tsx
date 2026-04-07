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
import { taxProfileApi } from '../api/taxProfileApi';
import { useCreateTaxProfile, useUpdateTaxProfile, useDeleteTaxProfile } from '../hooks/useTaxProfiles';
import type { TaxProfileDto } from '../types/taxProfile';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const taxProfileSchema = z.object({
  name: z.string().min(1, 'Profil adı zorunludur'),
  taxRate: z.coerce.number().min(0, 'Oran 0 veya üzeri olmalıdır').max(100, 'Oran en fazla 100 olabilir'),
  isDefault: z.boolean().optional(),
});

type TaxProfileFormValues = z.infer<typeof taxProfileSchema>;

const columns: ColDef<TaxProfileDto>[] = [
  { field: 'name', headerName: 'Profil Adı', flex: 1, minWidth: 200 },
  {
    field: 'taxRate',
    headerName: 'Oran (%)',
    width: 120,
    type: 'rightAligned',
    valueFormatter: (params: { value: number }) => `%${params.value}`,
  },
  {
    field: 'isDefault',
    headerName: 'Varsayılan',
    width: 120,
    cellRenderer: 'statusBadge',
    cellRendererParams: {
      statusMap: {
        true: { label: 'Evet', bg: 'bg-blue-100', text: 'text-blue-700' },
        false: { label: 'Hayır', bg: 'bg-gray-100', text: 'text-gray-700' },
      },
    },
  },
  {
    field: 'isActive',
    headerName: 'Durum',
    width: 100,
    cellRenderer: 'statusBadge',
    cellRendererParams: {
      statusMap: {
        true: { label: 'Aktif', bg: 'bg-green-100', text: 'text-green-700' },
        false: { label: 'Pasif', bg: 'bg-gray-100', text: 'text-gray-700' },
      },
    },
  },
];

export default function TaxProfileListPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<TaxProfileDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TaxProfileDto | null>(null);
  const [tableKey, setTableKey] = useState(0);

  const createMutation = useCreateTaxProfile();
  const updateMutation = useUpdateTaxProfile();
  const deleteMutation = useDeleteTaxProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<TaxProfileFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(taxProfileSchema) as any,
  });

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      taxProfileApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    []
  );

  const openCreate = () => {
    setEditingProfile(null);
    reset({ name: '', taxRate: 0, isDefault: false });
    setDialogOpen(true);
  };

  const openEdit = (profile: TaxProfileDto) => {
    setEditingProfile(profile);
    reset({ name: profile.name, taxRate: profile.taxRate, isDefault: profile.isDefault });
    setDialogOpen(true);
  };

  const onSubmit = (values: TaxProfileFormValues) => {
    const data = { name: values.name, taxRate: values.taxRate, isDefault: values.isDefault };
    if (editingProfile) {
      updateMutation.mutate(
        { id: editingProfile.id, data },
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
        title="Vergi Profilleri"
        description="KDV oranları ve vergi profili yönetimi"
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Vergi Profili
          </Button>
        }
      />
      <DataTable<TaxProfileDto>
        key={tableKey}
        tableId="tax-profiles"
        columns={columns}
        fetchData={fetchData}
        onRowClick={openEdit}
        searchPlaceholder="Vergi profili ara..."
        exportFilename="vergi-profilleri"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingProfile ? 'Vergi Profili Düzenle' : 'Yeni Vergi Profili'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField label="Profil Adı" required error={errors.name?.message}>
              <Input {...register('name')} placeholder="Örn: KDV %10" />
            </FormField>
            <FormField label="Oran (%)" required error={errors.taxRate?.message}>
              <Input {...register('taxRate')} type="number" step="0.01" placeholder="Örn: 10" />
            </FormField>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('isDefault')} className="rounded border-input" />
              Varsayılan profil olarak ayarla
            </label>
            <div className="flex justify-between">
              {editingProfile && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    setDialogOpen(false);
                    setDeleteTarget(editingProfile);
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
        title="Vergi Profilini Sil"
        description={`"${deleteTarget?.name}" vergi profilini silmek istediğinize emin misiniz?`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
