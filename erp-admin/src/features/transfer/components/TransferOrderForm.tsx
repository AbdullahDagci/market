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
import type { CreateTransferOrderRequest, TransferOrderType } from '../types/transfer';
import { transferTypeMap, locationTypeMap } from '../types/transfer';

const transferOrderSchema = z.object({
  type: z.string().min(1, 'Transfer tipi zorunludur'),
  sourceId: z.string().min(1, 'Kaynak seçimi zorunludur'),
  sourceType: z.enum(['warehouse', 'store']),
  destinationId: z.string().min(1, 'Hedef seçimi zorunludur'),
  destinationType: z.enum(['warehouse', 'store']),
  storeRequestId: z.string().optional(),
  note: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Ürün seçimi zorunludur'),
        quantity: z.number().min(0.01, 'Miktar 0\'dan büyük olmalıdır'),
      })
    )
    .min(1, 'En az bir kalem eklenmelidir'),
});

type FormValues = z.infer<typeof transferOrderSchema>;

const typeOptions: SelectOption[] = [
  { value: 'manual', label: 'Manuel' },
  { value: 'store_request', label: 'Mağaza Talebi' },
  { value: 'rebalance', label: 'Dengeleme' },
];

interface TransferOrderFormProps {
  defaultValues?: {
    type?: TransferOrderType;
    sourceId?: string;
    sourceName?: string;
    sourceType?: 'warehouse' | 'store';
    destinationId?: string;
    destinationName?: string;
    destinationType?: 'warehouse' | 'store';
    storeRequestId?: string;
    note?: string;
    items?: { productId: string; productName: string; quantity: number }[];
  };
  onSubmit: (data: CreateTransferOrderRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function TransferOrderForm({ defaultValues, onSubmit, onCancel, isLoading }: TransferOrderFormProps) {
  const [sourceOption, setSourceOption] = useState<SelectOption | null>(
    defaultValues?.sourceId ? { value: defaultValues.sourceId, label: defaultValues.sourceName ?? '' } : null
  );
  const [destOption, setDestOption] = useState<SelectOption | null>(
    defaultValues?.destinationId ? { value: defaultValues.destinationId, label: defaultValues.destinationName ?? '' } : null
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
    watch,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(transferOrderSchema),
    defaultValues: {
      type: defaultValues?.type ?? 'manual',
      sourceId: defaultValues?.sourceId ?? '',
      sourceType: defaultValues?.sourceType ?? 'warehouse',
      destinationId: defaultValues?.destinationId ?? '',
      destinationType: defaultValues?.destinationType ?? 'store',
      storeRequestId: defaultValues?.storeRequestId ?? '',
      note: defaultValues?.note ?? '',
      items: defaultValues?.items?.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      })) ?? [{ productId: '', quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const sourceType = watch('sourceType');
  const destType = watch('destinationType');

  const loadLocations = useCallback(
    async (input: string, type: 'warehouse' | 'store') => {
      try {
        const items = type === 'warehouse'
          ? await locationApi.searchWarehouses(input)
          : await locationApi.searchStores(input);
        const arr = Array.isArray(items) ? items : [];
        return arr.map((l) => ({ value: l.id, label: l.name }));
      } catch {
        // Fallback: search warehouses/stores directly
        const endpoint = type === 'warehouse' ? '/warehouses' : '/stores';
        const res = await apiClient.get(endpoint, { params: { search: input, pageSize: 20 } });
        return toSelectOptions(res, 'id', (i) => i.name);
      }
    },
    []
  );

  const loadSourceOptions = useCallback(
    (input: string) => loadLocations(input, sourceType),
    [loadLocations, sourceType]
  );

  const loadDestOptions = useCallback(
    (input: string) => loadLocations(input, destType),
    [loadLocations, destType]
  );

  const loadProducts = useCallback(async (input: string) => {
    const res = await apiClient.get('/products', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', (p) => p.name);
  }, []);

  const sourceTypeOptions: SelectOption[] = [
    { value: 'warehouse', label: 'Depo' },
    { value: 'store', label: 'Mağaza' },
  ];

  const handleFormSubmit = (values: FormValues) => {
    onSubmit({
      transferType: transferTypeMap[values.type] ?? 1,
      sourceLocationType: locationTypeMap[values.sourceType] ?? 0,
      sourceLocationId: values.sourceId,
      destLocationType: locationTypeMap[values.destinationType] ?? 1,
      destLocationId: values.destinationId,
      notes: values.note || undefined,
      lines: values.items.map((i) => ({
        productId: i.productId,
        unitId: '00000000-0000-0000-0000-000000000000',
        requestedQuantity: i.quantity,
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <FormField label="Transfer Tipi" required error={errors.type?.message}>
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                options={typeOptions}
                value={typeOptions.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => field.onChange(opt?.value ?? 'manual')}
                placeholder="Tip seçiniz"
                isClearable={false}
              />
            )}
          />
        </FormField>

        <FormField label="Kaynak Tipi" required>
          <Controller
            name="sourceType"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                options={sourceTypeOptions}
                value={sourceTypeOptions.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => {
                  field.onChange(opt?.value ?? 'warehouse');
                  setSourceOption(null);
                }}
                isClearable={false}
              />
            )}
          />
        </FormField>

        <FormField label="Hedef Tipi" required>
          <Controller
            name="destinationType"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                options={sourceTypeOptions}
                value={sourceTypeOptions.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => {
                  field.onChange(opt?.value ?? 'store');
                  setDestOption(null);
                }}
                isClearable={false}
              />
            )}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Kaynak" required error={errors.sourceId?.message}>
          <Controller
            name="sourceId"
            control={control}
            render={({ field }) => (
              <AsyncSelect
                loadOptions={loadSourceOptions}
                value={sourceOption}
                onChange={(opt) => {
                  setSourceOption(opt);
                  field.onChange(opt?.value ?? '');
                }}
                placeholder={`${sourceType === 'warehouse' ? 'Depo' : 'Mağaza'} ara...`}
              />
            )}
          />
        </FormField>

        <FormField label="Hedef" required error={errors.destinationId?.message}>
          <Controller
            name="destinationId"
            control={control}
            render={({ field }) => (
              <AsyncSelect
                loadOptions={loadDestOptions}
                value={destOption}
                onChange={(opt) => {
                  setDestOption(opt);
                  field.onChange(opt?.value ?? '');
                }}
                placeholder={`${destType === 'warehouse' ? 'Depo' : 'Mağaza'} ara...`}
              />
            )}
          />
        </FormField>
      </div>

      <FormField label="Not" error={errors.note?.message}>
        <textarea
          {...register('note')}
          placeholder="Transfer hakkında not..."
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
            onClick={() => append({ productId: '', quantity: 1 })}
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
                <FormField label="Miktar" required error={errors.items?.[index]?.quantity?.message}>
                  <Controller
                    name={`items.${index}.quantity`}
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
