import { useState, useCallback } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { QuantityInput } from '../../../components/form/QuantityInput';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import { locationApi } from '../api/transferApi';
import { toSelectOptions } from '../../../lib/api/helpers';
import apiClient from '../../../lib/api/client';
import type { CreateTemplateRequest, UpdateTemplateRequest } from '../types/requisitionTemplate';

const templateSchema = z.object({
  name: z.string().min(1, 'Şablon adı zorunludur'),
  storeId: z.string().optional(),
  description: z.string().optional(),
  lines: z
    .array(
      z.object({
        productId: z.string().min(1, 'Ürün seçimi zorunludur'),
        productVariantId: z.string().optional(),
        unitId: z.string().optional(),
        quantity: z.number().min(0.01, 'Miktar 0\'dan büyük olmalıdır'),
        sortOrder: z.number(),
      })
    )
    .min(1, 'En az bir kalem eklenmelidir'),
});

type FormValues = z.infer<typeof templateSchema>;

interface TemplateFormProps {
  defaultValues?: {
    name?: string;
    storeId?: string;
    storeName?: string;
    description?: string;
    lines?: {
      productId: string;
      productName: string;
      productVariantId?: string;
      variantName?: string;
      unitId?: string;
      unitName?: string;
      quantity: number;
      sortOrder: number;
    }[];
  };
  onSubmit: (data: CreateTemplateRequest | UpdateTemplateRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function TemplateForm({ defaultValues, onSubmit, onCancel, isLoading }: TemplateFormProps) {
  const [storeOption, setStoreOption] = useState<SelectOption | null>(
    defaultValues?.storeId ? { value: defaultValues.storeId, label: defaultValues.storeName ?? '' } : null
  );
  const [productOptions, setProductOptions] = useState<Record<number, SelectOption | null>>(
    () => {
      const opts: Record<number, SelectOption | null> = {};
      defaultValues?.lines?.forEach((line, i) => {
        opts[i] = { value: line.productId, label: line.productName };
      });
      return opts;
    }
  );
  const [variantOptions, setVariantOptions] = useState<Record<number, SelectOption | null>>(
    () => {
      const opts: Record<number, SelectOption | null> = {};
      defaultValues?.lines?.forEach((line, i) => {
        if (line.productVariantId) {
          opts[i] = { value: line.productVariantId, label: line.variantName ?? '' };
        }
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
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: defaultValues?.name ?? '',
      storeId: defaultValues?.storeId ?? '',
      description: defaultValues?.description ?? '',
      lines: defaultValues?.lines?.map((l, i) => ({
        productId: l.productId,
        productVariantId: l.productVariantId ?? '',
        unitId: l.unitId ?? '00000000-0000-0000-0000-000000000000',
        quantity: l.quantity,
        sortOrder: l.sortOrder ?? i,
      })) ?? [{ productId: '', productVariantId: '', unitId: '00000000-0000-0000-0000-000000000000', quantity: 1, sortOrder: 0 }],
    },
  });

  const { fields, append, remove, move } = useFieldArray({ control, name: 'lines' });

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

  const loadVariants = useCallback(async (input: string, productId: string) => {
    if (!productId) return [];
    const res = await apiClient.get(`/products/${productId}/variants`, { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', (v) => v.name);
  }, []);

  const handleFormSubmit = (values: FormValues) => {
    onSubmit({
      name: values.name,
      description: values.description || undefined,
      storeId: values.storeId || undefined,
      lines: values.lines.map((l, i) => ({
        productId: l.productId,
        productVariantId: l.productVariantId || undefined,
        unitId: l.unitId || '00000000-0000-0000-0000-000000000000',
        quantity: l.quantity,
        sortOrder: l.sortOrder ?? i,
      })),
    });
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) move(index, index - 1);
  };

  const handleMoveDown = (index: number) => {
    if (index < fields.length - 1) move(index, index + 1);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Şablon Adı" required error={errors.name?.message}>
          <Input
            {...register('name')}
            placeholder="Şablon adı giriniz"
          />
        </FormField>

        <FormField label="Mağaza" error={errors.storeId?.message}>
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
                placeholder="Mağaza ara... (opsiyonel)"
                isClearable
              />
            )}
          />
        </FormField>
      </div>

      <FormField label="Açıklama" error={errors.description?.message}>
        <textarea
          {...register('description')}
          placeholder="Şablon açıklaması..."
          rows={2}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </FormField>

      {/* Kalemler */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Kalemler</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({
                productId: '',
                productVariantId: '',
                unitId: '00000000-0000-0000-0000-000000000000',
                quantity: 1,
                sortOrder: fields.length,
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Kalem Ekle
          </Button>
        </div>

        {errors.lines?.root?.message && (
          <p className="text-sm text-red-500">{errors.lines.root.message}</p>
        )}

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-3 rounded-lg border p-4">
              {/* Sıralama */}
              <div className="mt-8 flex flex-col gap-1">
                <button
                  type="button"
                  className="rounded p-1 text-muted-foreground hover:bg-muted disabled:opacity-30"
                  onClick={() => handleMoveUp(index)}
                  disabled={index === 0}
                  title="Yukarı taşı"
                >
                  <GripVertical className="h-4 w-4" />
                </button>
              </div>

              {/* Ürün */}
              <div className="flex-1">
                <FormField label="Ürün" required error={errors.lines?.[index]?.productId?.message}>
                  <Controller
                    name={`lines.${index}.productId`}
                    control={control}
                    render={({ field: f }) => (
                      <AsyncSelect
                        loadOptions={loadProducts}
                        value={productOptions[index] ?? null}
                        onChange={(opt) => {
                          setProductOptions((prev) => ({ ...prev, [index]: opt }));
                          setVariantOptions((prev) => ({ ...prev, [index]: null }));
                          f.onChange(opt?.value ?? '');
                        }}
                        placeholder="Ürün ara..."
                      />
                    )}
                  />
                </FormField>
              </div>

              {/* Varyant */}
              <div className="w-48">
                <FormField label="Varyant">
                  <Controller
                    name={`lines.${index}.productVariantId`}
                    control={control}
                    render={({ field: f }) => (
                      <AsyncSelect
                        loadOptions={(input) => {
                          const pid = productOptions[index]?.value ?? '';
                          return loadVariants(input, pid);
                        }}
                        value={variantOptions[index] ?? null}
                        onChange={(opt) => {
                          setVariantOptions((prev) => ({ ...prev, [index]: opt }));
                          f.onChange(opt?.value ?? '');
                        }}
                        placeholder="Varyant..."
                        isClearable
                      />
                    )}
                  />
                </FormField>
              </div>

              {/* Miktar */}
              <div className="w-32">
                <FormField label="Miktar" required error={errors.lines?.[index]?.quantity?.message}>
                  <Controller
                    name={`lines.${index}.quantity`}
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

              {/* Sil */}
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
                    setVariantOptions((prev) => {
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
