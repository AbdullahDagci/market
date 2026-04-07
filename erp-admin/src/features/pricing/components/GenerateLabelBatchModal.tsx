import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';
import { FormField } from '../../../components/form/FormField';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { useGenerateLabelBatch } from '../hooks/usePriceLabels';
import { productApi } from '../../catalog/api/productApi';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';
import type { LabelSize } from '../types/priceLabel';

const batchSchema = z.object({
  storeId: z.string().min(1, 'Mağaza seçiniz'),
  allChangedProducts: z.boolean(),
  productIds: z.array(z.string()),
  labelSize: z.enum(['Small', 'Standard', 'Large', 'Shelf'] as const).optional(),
});

type FormData = z.infer<typeof batchSchema>;

const LABEL_SIZE_OPTIONS = [
  { value: 'Small', label: 'Küçük' },
  { value: 'Standard', label: 'Standart' },
  { value: 'Large', label: 'Büyük' },
  { value: 'Shelf', label: 'Raf' },
];

interface GenerateLabelBatchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function GenerateLabelBatchModal({ open, onOpenChange, onSuccess }: GenerateLabelBatchModalProps) {
  const generateMutation = useGenerateLabelBatch();
  const [selectedStore, setSelectedStore] = useState<{ value: string; label: string } | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<{ value: string; label: string }[]>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(batchSchema),
    defaultValues: {
      storeId: '',
      allChangedProducts: true,
      productIds: [],
      labelSize: 'Standard',
    },
  });

  const watchAllChanged = form.watch('allChangedProducts');

  const loadStoreOptions = async (input: string) => {
    const res = await apiClient.get('/stores', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  };

  const loadProductOptions = async (input: string) => {
    const products = await productApi.search(input);
    return products.map((p) => ({ value: p.id, label: `${p.code} — ${p.name}` }));
  };

  const handleSubmit = form.handleSubmit((data) => {
    generateMutation.mutate(
      {
        storeId: data.storeId,
        allChangedProducts: data.allChangedProducts || undefined,
        productIds: data.allChangedProducts ? undefined : data.productIds,
        labelSize: data.labelSize as LabelSize,
      },
      {
        onSuccess: () => {
          form.reset();
          setSelectedStore(null);
          setSelectedProducts([]);
          onSuccess();
        },
      }
    );
  });

  const handleClose = () => {
    form.reset();
    setSelectedStore(null);
    setSelectedProducts([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manuel Batch Oluştur</DialogTitle>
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

          <FormField label="Etiket Boyutu">
            <SearchableSelect
              options={LABEL_SIZE_OPTIONS}
              value={LABEL_SIZE_OPTIONS.find((o) => o.value === form.watch('labelSize')) ?? null}
              onChange={(option) =>
                form.setValue('labelSize', (option?.value as LabelSize) ?? 'Standard')
              }
              placeholder="Boyut seçiniz..."
            />
          </FormField>

          <FormField label="Ürün Seçimi">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={watchAllChanged}
                onChange={(e) => {
                  form.setValue('allChangedProducts', e.target.checked);
                  if (e.target.checked) {
                    setSelectedProducts([]);
                    form.setValue('productIds', []);
                  }
                }}
                className="rounded border-input"
              />
              Fiyatı Değişen Tüm Ürünler
            </label>
          </FormField>

          {!watchAllChanged && (
            <>
              <FormField label="Ürünler" description="Etiket oluşturulacak ürünleri seçin">
                <AsyncSelect
                  loadOptions={loadProductOptions}
                  value={selectedProducts.length > 0 ? selectedProducts[selectedProducts.length - 1] : null}
                  onChange={(option) => {
                    if (option && !selectedProducts.find((p) => p.value === option.value)) {
                      const updated = [...selectedProducts, option];
                      setSelectedProducts(updated);
                      form.setValue('productIds', updated.map((p) => p.value));
                    }
                  }}
                  placeholder="Ürün ara ve ekle..."
                />
              </FormField>
              {selectedProducts.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedProducts.map((product) => (
                    <span
                      key={product.value}
                      className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm"
                    >
                      {product.label}
                      <button
                        type="button"
                        className="ml-1 text-muted-foreground hover:text-foreground"
                        onClick={() => {
                          const updated = selectedProducts.filter((p) => p.value !== product.value);
                          setSelectedProducts(updated);
                          form.setValue('productIds', updated.map((p) => p.value));
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              İptal
            </Button>
            <Button type="submit" disabled={generateMutation.isPending}>
              {generateMutation.isPending ? 'Oluşturuluyor...' : 'Batch Oluştur'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
