import { useState, useCallback } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { QuantityInput } from '../../../components/form/QuantityInput';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import { locationApi } from '../api/transferApi';
import { toSelectOptions } from '../../../lib/api/helpers';
import apiClient from '../../../lib/api/client';
import type { CreateStoreRequestRequest, StoreRequestPriority } from '../types/transfer';
import { priorityMap } from '../types/transfer';

const storeRequestSchema = z.object({
  storeId: z.string().min(1, 'Mağaza seçimi zorunludur'),
  priority: z.string().min(1, 'Öncelik seçimi zorunludur'),
  note: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Ürün seçimi zorunludur'),
        requestedQuantity: z.number().min(0.01, 'Miktar 0\'dan büyük olmalıdır'),
      })
    )
    .min(1, 'En az bir kalem eklenmelidir'),
});

type FormValues = z.infer<typeof storeRequestSchema>;

const priorityOptions: SelectOption[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'urgent', label: 'Acil' },
  { value: 'critical', label: 'Kritik' },
];

interface StoreRequestFormProps {
  defaultValues?: {
    storeId?: string;
    storeName?: string;
    priority?: StoreRequestPriority;
    note?: string;
    items?: { productId: string; productName: string; requestedQuantity: number }[];
  };
  onSubmit: (data: CreateStoreRequestRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function StoreRequestForm({ defaultValues, onSubmit, onCancel, isLoading }: StoreRequestFormProps) {
  const [storeOption, setStoreOption] = useState<SelectOption | null>(
    defaultValues?.storeId ? { value: defaultValues.storeId, label: defaultValues.storeName ?? '' } : null
  );
  const [productOptions, setProductOptions] = useState<Record<number, SelectOption | null>>(
    () => {
      const opts: Record<number, SelectOption | null> = {};
      defaultValues?.items?.forEach((item, i) => {
        opts[i] = { value: item.productId, label: item.productName };
      });
      return opts;
    }
  );

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(storeRequestSchema),
    defaultValues: {
      storeId: defaultValues?.storeId ?? '',
      priority: defaultValues?.priority ?? 'normal',
      note: defaultValues?.note ?? '',
      items: defaultValues?.items?.map((i) => ({
        productId: i.productId,
        requestedQuantity: i.requestedQuantity,
      })) ?? [{ productId: '', requestedQuantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const loadStores = useCallback(async (input: string) => {
    try {
      const stores = await locationApi.searchStores(input);
      const arr = Array.isArray(stores) ? stores : [];
      return arr.map((s) => ({ value: s.id, label: s.name }));
    } catch {
      const res = await apiClient.get('/stores', { params: { search: input, pageSize: 20 } });
      return toSelectOptions(res, 'id', (s) => s.name);
    }
  }, []);

  const loadProducts = useCallback(async (input: string) => {
    const res = await apiClient.get('/products', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', (p) => p.name);
  }, []);

  const handleFormSubmit = (values: FormValues) => {
    onSubmit({
      requestingStoreId: values.storeId,
      priority: priorityMap[values.priority] ?? 0,
      notes: values.note || undefined,
      lines: values.items.map((i) => ({
        productId: i.productId,
        unitId: '00000000-0000-0000-0000-000000000000',
        requestedQuantity: i.requestedQuantity,
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Mağaza" required error={errors.storeId?.message}>
          <Controller
            name="storeId"
            control={control}
            render={({ field }) => (
              <AsyncSelect
                loadOptions={loadStores}
                value={storeOption}
                onChange={(opt) => {
                  setStoreOption(opt);
                  field.onChange(opt?.value ?? '');
                }}
                placeholder="Mağaza ara..."
              />
            )}
          />
        </FormField>

        <FormField label="Öncelik" required error={errors.priority?.message}>
          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                options={priorityOptions}
                value={priorityOptions.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => field.onChange(opt?.value ?? 'normal')}
                placeholder="Öncelik seçiniz"
                isClearable={false}
              />
            )}
          />
        </FormField>
      </div>

      <FormField label="Not" error={errors.note?.message}>
        <textarea
          {...register('note')}
          placeholder="Talep hakkında not..."
          rows={2}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </FormField>

      {/* Ürün Kalemleri */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Kalemler</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ productId: '', requestedQuantity: 1 })}
          >
            <Plus className="mr-2 h-4 w-4" />
            Kalem Ekle
          </Button>
        </div>

        {errors.items?.root?.message && (
          <p className="text-sm text-red-500">{errors.items.root.message}</p>
        )}

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-4 rounded-lg border p-4">
              <div className="flex-1">
                <FormField label="Ürün" required error={errors.items?.[index]?.productId?.message}>
                  <Controller
                    name={`items.${index}.productId`}
                    control={control}
                    render={({ field: f }) => (
                      <AsyncSelect
                        loadOptions={loadProducts}
                        value={productOptions[index] ?? null}
                        onChange={(opt) => {
                          setProductOptions((prev) => ({ ...prev, [index]: opt }));
                          f.onChange(opt?.value ?? '');
                        }}
                        placeholder="Ürün ara..."
                      />
                    )}
                  />
                </FormField>
              </div>
              <div className="w-40">
                <FormField label="Miktar" required error={errors.items?.[index]?.requestedQuantity?.message}>
                  <Controller
                    name={`items.${index}.requestedQuantity`}
                    control={control}
                    render={({ field: f }) => (
                      <QuantityInput
                        value={f.value}
                        onChange={(v) => f.onChange(v ?? 0)}
                        min={0.01}
                        step={1}
                      />
                    )}
                  />
                </FormField>
              </div>
              {fields.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="mt-7 text-red-500 hover:text-red-700"
                  onClick={() => {
                    remove(index);
                    setProductOptions((prev) => {
                      const next = { ...prev };
                      delete next[index];
                      return next;
                    });
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      <FormActions
        onSave={handleSubmit(handleFormSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
      />
    </form>
  );
}
