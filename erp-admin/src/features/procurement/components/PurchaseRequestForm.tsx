import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { UnsavedChangesGuard } from '../../../components/form/UnsavedChangesGuard';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';
import type { CreatePurchaseRequestRequest } from '../types/procurement';

const priorityMap: Record<string, number> = { low: 0, normal: 1, high: 2, urgent: 3 };

const itemSchema = z.object({
  productId: z.string().min(1, 'Ürün seçiniz'),
  productLabel: z.string().optional(),
  quantity: z.number({ error: 'Miktar giriniz' }).min(1, 'Miktar en az 1 olmalıdır'),
  description: z.string().optional(),
});

const schema = z.object({
  urgency: z.string().min(1, 'Öncelik seçiniz'),
  note: z.string().optional(),
  items: z.array(itemSchema).min(1, 'En az bir kalem ekleyiniz'),
});

type FormValues = z.infer<typeof schema>;

const urgencyOptions = [
  { value: 'low', label: 'Düşük' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'Yüksek' },
  { value: 'urgent', label: 'Acil' },
];

interface PurchaseRequestFormProps {
  defaultValues?: {
    urgency?: string;
    note?: string;
    items?: { productId: string; productLabel?: string; quantity: number; description?: string }[];
  };
  onSubmit: (data: CreatePurchaseRequestRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function PurchaseRequestForm({ defaultValues, onSubmit, onCancel, isLoading }: PurchaseRequestFormProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      urgency: defaultValues?.urgency ?? 'normal',
      note: defaultValues?.note ?? '',
      items: (defaultValues?.items ?? []).map((item) => ({
        ...item,
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const handleFormSubmit = (values: FormValues) => {
    onSubmit({
      priority: priorityMap[values.urgency] ?? 1,
      notes: values.note || undefined,
      lines: values.items.map((item) => ({
        productId: item.productId,
        requestedQuantity: item.quantity,
        notes: item.description || undefined,
      })),
    });
  };

  const loadProducts = async (inputValue: string) => {
    const res = await apiClient.get('/products', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', (p) => `${p.code ?? ''} - ${p.name}`);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <UnsavedChangesGuard isDirty={isDirty} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Öncelik" required error={errors.urgency?.message}>
          <SearchableSelect
            options={urgencyOptions}
            value={urgencyOptions.find((o) => o.value === watch('urgency')) ?? null}
            onChange={(opt) => setValue('urgency', opt?.value ?? 'normal', { shouldDirty: true })}
            placeholder="Öncelik seçin"
          />
        </FormField>

        <FormField label="Not" error={errors.note?.message}>
          <Input {...register('note')} placeholder="Talep ile ilgili notlar" />
        </FormField>
      </div>

      {/* Kalemler */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">Kalemler</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({ productId: '', productLabel: '', quantity: 1, description: '' })
            }
          >
            <Plus className="mr-1 h-4 w-4" />
            Kalem Ekle
          </Button>
        </div>

        {errors.items?.message && (
          <p className="text-sm text-red-500">{errors.items.message}</p>
        )}

        {fields.length > 0 && (
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Ürün *</th>
                  <th className="px-3 py-2 text-left font-medium w-32">Miktar *</th>
                  <th className="px-3 py-2 text-left font-medium">Açıklama</th>
                  <th className="px-3 py-2 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {fields.map((field, index) => (
                  <tr key={field.id}>
                    <td className="px-3 py-2">
                      <AsyncSelect
                        loadOptions={loadProducts}
                        value={
                          watch(`items.${index}.productId`)
                            ? { value: watch(`items.${index}.productId`), label: watch(`items.${index}.productLabel`) ?? '' }
                            : null
                        }
                        onChange={(opt) => {
                          setValue(`items.${index}.productId`, opt?.value ?? '', { shouldDirty: true });
                          setValue(`items.${index}.productLabel`, opt?.label ?? '', { shouldDirty: true });
                        }}
                        placeholder="Ürün ara..."
                      />
                      {errors.items?.[index]?.productId && (
                        <p className="mt-1 text-xs text-red-500">{errors.items[index]?.productId?.message}</p>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        min={1}
                        {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                        className="w-28"
                      />
                      {errors.items?.[index]?.quantity && (
                        <p className="mt-1 text-xs text-red-500">{errors.items[index]?.quantity?.message}</p>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <Input {...register(`items.${index}.description`)} placeholder="Açıklama" />
                    </td>
                    <td className="px-3 py-2">
                      <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
