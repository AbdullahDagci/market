import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { FormField } from '../../../components/form/FormField';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { DatePicker } from '../../../components/form/DatePicker';
import { storeOverrideApi } from '../api/pricingApi';
import { useCreateStoreOverride, useDeleteStoreOverride } from '../hooks/usePricing';
import { formatCurrency, formatDate } from '../../../lib/utils/formatters';
import type { StoreOverrideDto } from '../types/pricing';
import { productApi } from '../../catalog/api/productApi';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';

const overrideSchema = z.object({
  storeId: z.string().min(1, 'Mağaza seçiniz'),
  productId: z.string().min(1, 'Ürün seçiniz'),
  overridePrice: z.number().min(0, 'Geçerli fiyat giriniz'),
  validFrom: z.date().optional(),
  validTo: z.date().optional(),
});

type OverrideFormData = z.infer<typeof overrideSchema>;

const columns: ColDef<StoreOverrideDto>[] = [
  { field: 'storeName', headerName: 'Mağaza', width: 180 },
  { field: 'productCode', headerName: 'Ürün Kodu', width: 130 },
  { field: 'productName', headerName: 'Ürün Adı', flex: 1, minWidth: 200 },
  {
    field: 'overridePrice',
    headerName: 'Fiyat',
    width: 130,
    type: 'rightAligned',
    valueFormatter: (p) => formatCurrency(p.value),
  },
  {
    field: 'effectiveFrom',
    headerName: 'Başlangıç',
    width: 120,
    valueFormatter: (p) => (p.value ? formatDate(p.value) : '-'),
  },
  {
    field: 'effectiveTo',
    headerName: 'Bitiş',
    width: 120,
    valueFormatter: (p) => (p.value ? formatDate(p.value) : '-'),
  },
];

async function loadStoreOptions(input: string) {
  const res = await apiClient.get('/stores', { params: { search: input, pageSize: 20 } });
  return toSelectOptions(res, 'id', 'name');
}

export default function StoreOverrideListPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedStore, setSelectedStore] = useState<{ value: string; label: string } | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<{ value: string; label: string } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const createMutation = useCreateStoreOverride();
  const deleteMutation = useDeleteStoreOverride();

  const form = useForm<OverrideFormData>({
    resolver: zodResolver(overrideSchema),
    defaultValues: { storeId: '', productId: '', overridePrice: 0 },
  });

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      storeOverrideApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [refreshKey]
  );

  const loadProductOptions = async (input: string) => {
    const products = await productApi.search(input);
    return products.map((p) => ({ value: p.id, label: `${p.code} — ${p.name}` }));
  };

  const openDialog = () => {
    setSelectedStore(null);
    setSelectedProduct(null);
    form.reset({ storeId: '', productId: '', overridePrice: 0, validFrom: undefined, validTo: undefined });
    setIsDialogOpen(true);
  };

  const handleSubmit = form.handleSubmit((data) => {
    createMutation.mutate(
      {
        storeId: data.storeId,
        productId: data.productId,
        overridePrice: data.overridePrice,
        effectiveFrom: data.validFrom?.toISOString(),
        effectiveTo: data.validTo?.toISOString(),
      },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
          setRefreshKey((k) => k + 1);
        },
      }
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mağaza Fiyat Tanımları"
        description="Mağazaya özel ürün fiyat tanımları"
        actions={
          <Button onClick={openDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Tanım
          </Button>
        }
      />
      <DataTable<StoreOverrideDto>
        tableId="store-overrides"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Mağaza veya ürün ara..."
        exportFilename="magaza-fiyat-tanimlari"
      />

      {/* Add Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Mağaza Fiyat Tanımı</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Mağaza" required error={form.formState.errors.storeId?.message}>
              <AsyncSelect
                loadOptions={loadStoreOptions}
                value={selectedStore}
                onChange={(option) => {
                  setSelectedStore(option);
                  form.setValue('storeId', option?.value ?? '', { shouldValidate: true });
                }}
                placeholder="Mağaza ara..."
              />
            </FormField>
            <FormField label="Ürün" required error={form.formState.errors.productId?.message}>
              <AsyncSelect
                loadOptions={loadProductOptions}
                value={selectedProduct}
                onChange={(option) => {
                  setSelectedProduct(option);
                  form.setValue('productId', option?.value ?? '', { shouldValidate: true });
                }}
                placeholder="Ürün ara..."
              />
            </FormField>
            <FormField label="Fiyat" required error={form.formState.errors.overridePrice?.message}>
              <CurrencyInput
                value={form.watch('overridePrice')}
                onChange={(val) => form.setValue('overridePrice', val ?? 0, { shouldValidate: true })}
              />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Geçerlilik Başlangıç">
                <DatePicker
                  value={form.watch('validFrom')}
                  onChange={(date) => form.setValue('validFrom', date)}
                />
              </FormField>
              <FormField label="Geçerlilik Bitiş">
                <DatePicker
                  value={form.watch('validTo')}
                  onChange={(date) => form.setValue('validTo', date)}
                />
              </FormField>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                Kaydet
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Tanımı Sil"
        description="Bu mağaza fiyat tanımını silmek istediğinize emin misiniz?"
        variant="destructive"
        confirmLabel="Sil"
        onConfirm={() => {
          if (deleteId) {
            deleteMutation.mutate(deleteId, {
              onSuccess: () => {
                setDeleteId(null);
                setRefreshKey((k) => k + 1);
              },
            });
          }
        }}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
