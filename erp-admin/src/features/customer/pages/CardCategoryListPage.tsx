import { useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { cardCategoryApi } from '../api/cardCategoryApi';
import { useCreateCardCategory, useUpdateCardCategory, useDeleteCardCategory } from '../hooks/useCardCategories';
import { formatCurrency } from '../../../lib/utils/formatters';
import type { CardCategoryDto } from '../types/card';

const categorySchema = z.object({
  name: z.string().min(1, 'Kategori adı zorunludur'),
  color: z.string().min(1, 'Renk seçimi zorunludur'),
  discountRate: z.number().min(0).max(100, 'En fazla %100 olabilir'),
  isLoadable: z.boolean(),
  minLoadAmount: z.number().optional(),
  maxLoadAmount: z.number().optional(),
  maxBalance: z.number().optional(),
  validityMonths: z.number().optional(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

const columns: ColDef<CardCategoryDto>[] = [
  { field: 'name', headerName: 'Kategori Adı', flex: 1, minWidth: 180 },
  {
    field: 'color',
    headerName: 'Renk',
    width: 100,
    cellRenderer: (params: { value: string }) => (
      <div className="flex items-center gap-2">
        <div className="h-4 w-4 rounded-full" style={{ backgroundColor: params.value }} />
        <span>{params.value}</span>
      </div>
    ),
  },
  {
    field: 'discountRate',
    headerName: 'İndirim %',
    width: 110,
    type: 'rightAligned',
    valueFormatter: (params: { value: number }) => `%${params.value}`,
  },
  {
    field: 'isLoadable',
    headerName: 'Yüklenebilir',
    width: 120,
    cellRenderer: (params: { value: boolean }) => (
      <Badge variant={params.value ? 'default' : 'secondary'}>
        {params.value ? 'Evet' : 'Hayır'}
      </Badge>
    ),
  },
  {
    field: 'maxBalance',
    headerName: 'Maks. Bakiye',
    width: 130,
    type: 'rightAligned',
    valueFormatter: (params: { value: number | null }) =>
      params.value != null ? formatCurrency(params.value) : '-',
  },
  {
    field: 'validityMonths',
    headerName: 'Süre (Ay)',
    width: 110,
    type: 'rightAligned',
    valueFormatter: (params: { value: number | null }) =>
      params.value != null ? `${params.value} ay` : 'Süresiz',
  },
  {
    field: 'cardCount',
    headerName: 'Kart Sayısı',
    width: 110,
    type: 'rightAligned',
  },
];

export default function CardCategoryListPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CardCategoryDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CardCategoryDto | null>(null);

  const createMutation = useCreateCardCategory();
  const updateMutation = useUpdateCardCategory(editingCategory?.id ?? '');
  const deleteMutation = useDeleteCardCategory();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; search?: string }) =>
      cardCategoryApi.getAll(params),
    []
  );

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setDialogOpen(true);
  };

  const handleEdit = (category: CardCategoryDto) => {
    setEditingCategory(category);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingCategory(null);
  };

  const handleSubmit = (values: CategoryFormValues) => {
    if (editingCategory) {
      updateMutation.mutate(values, { onSuccess: handleCloseDialog });
    } else {
      createMutation.mutate(values, { onSuccess: handleCloseDialog });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kart Kategorileri"
        description="Kart kategorilerini yönetin"
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Kategori
          </Button>
        }
      />

      <DataTable<CardCategoryDto>
        tableId="card-categories"
        columns={columns}
        fetchData={fetchData}
        onRowClick={handleEdit}
        searchPlaceholder="Kategori ara..."
        exportFilename="kart-kategorileri"
      />

      <Dialog open={dialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? 'Kategori Düzenle' : 'Yeni Kart Kategorisi'}
            </DialogTitle>
          </DialogHeader>
          <CategoryForm
            defaultValues={editingCategory ?? undefined}
            onSubmit={handleSubmit}
            onCancel={handleCloseDialog}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Kategoriyi Sil"
        description="Bu kategoriyi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) })}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}

function CategoryForm({
  defaultValues,
  onSubmit,
  onCancel,
  isLoading,
}: {
  defaultValues?: Partial<CardCategoryDto>;
  onSubmit: (values: CategoryFormValues) => void;
  onCancel: () => void;
  isLoading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isDirty },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: defaultValues?.name ?? '',
      color: defaultValues?.color ?? '#3b82f6',
      discountRate: defaultValues?.discountRate ?? 0,
      isLoadable: defaultValues?.isLoadable ?? true,
      minLoadAmount: defaultValues?.minLoadAmount ?? undefined,
      maxLoadAmount: defaultValues?.maxLoadAmount ?? undefined,
      maxBalance: defaultValues?.maxBalance ?? undefined,
      validityMonths: defaultValues?.validityMonths ?? undefined,
    },
  });

  const isLoadable = watch('isLoadable');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Kategori Adı" required error={errors.name?.message}>
        <Input {...register('name')} placeholder="Kategori adı" />
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Renk" required error={errors.color?.message}>
          <div className="flex items-center gap-2">
            <input
              type="color"
              {...register('color')}
              className="h-10 w-14 cursor-pointer rounded border border-input"
            />
            <Input {...register('color')} className="flex-1" />
          </div>
        </FormField>

        <FormField label="İndirim (%)" error={errors.discountRate?.message}>
          <Input
            type="number"
            {...register('discountRate', { valueAsNumber: true })}
            placeholder="0"
            min={0}
            max={100}
          />
        </FormField>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('isLoadable')} className="rounded border-input" />
        Yüklenebilir kart
      </label>

      {isLoadable && (
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Min. Yükleme Tutarı" error={errors.minLoadAmount?.message}>
            <Controller
              name="minLoadAmount"
              control={control}
              render={({ field }) => (
                <CurrencyInput
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="0,00"
                  min={0}
                />
              )}
            />
          </FormField>

          <FormField label="Maks. Yükleme Tutarı" error={errors.maxLoadAmount?.message}>
            <Controller
              name="maxLoadAmount"
              control={control}
              render={({ field }) => (
                <CurrencyInput
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="0,00"
                  min={0}
                />
              )}
            />
          </FormField>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Maks. Bakiye" error={errors.maxBalance?.message}>
          <Controller
            name="maxBalance"
            control={control}
            render={({ field }) => (
              <CurrencyInput
                value={field.value}
                onChange={field.onChange}
                placeholder="0,00"
                min={0}
              />
            )}
          />
        </FormField>

        <FormField label="Geçerlilik Süresi (Ay)" error={errors.validityMonths?.message}>
          <Input
            type="number"
            {...register('validityMonths', { valueAsNumber: true })}
            placeholder="Süresiz"
            min={1}
          />
        </FormField>
      </div>

      <FormActions
        onSave={handleSubmit(onSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
      />
    </form>
  );
}
