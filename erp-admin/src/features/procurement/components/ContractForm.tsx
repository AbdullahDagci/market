import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { DatePicker } from '../../../components/form/DatePicker';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { UnsavedChangesGuard } from '../../../components/form/UnsavedChangesGuard';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';
import type { CreateContractRequest } from '../types/procurement';

const itemSchema = z.object({
  productId: z.string().min(1, 'Ürün seçiniz'),
  productLabel: z.string().optional(),
  unitPrice: z.number({ error: 'Birim fiyat giriniz' }).min(0),
  minQuantity: z.number({ error: 'Minimum miktar giriniz' }).min(1),
  maxQuantity: z.number().optional(),
});

const schema = z.object({
  supplierId: z.string().min(1, 'Tedarikçi seçiniz'),
  supplierLabel: z.string().optional(),
  startDate: z.date({ error: 'Başlangıç tarihi zorunludur' }),
  endDate: z.date({ error: 'Bitiş tarihi zorunludur' }),
  paymentTerms: z.string().optional(),
  notes: z.string().optional(),
  autoRenew: z.boolean(),
  items: z.array(itemSchema).min(1, 'En az bir kalem ekleyiniz'),
});

type FormValues = z.infer<typeof schema>;

interface ContractFormProps {
  defaultValues?: {
    supplierId?: string;
    supplierLabel?: string;
    startDate?: string;
    endDate?: string;
    paymentTerms?: string;
    notes?: string;
    autoRenew?: boolean;
    items?: { productId: string; productLabel?: string; unitPrice: number; minQuantity: number; maxQuantity?: number }[];
  };
  onSubmit: (data: CreateContractRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ContractForm({ defaultValues, onSubmit, onCancel, isLoading }: ContractFormProps) {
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
      supplierId: defaultValues?.supplierId ?? '',
      supplierLabel: defaultValues?.supplierLabel ?? '',
      startDate: defaultValues?.startDate ? new Date(defaultValues.startDate) : undefined,
      endDate: defaultValues?.endDate ? new Date(defaultValues.endDate) : undefined,
      paymentTerms: defaultValues?.paymentTerms ?? '',
      notes: defaultValues?.notes ?? '',
      autoRenew: defaultValues?.autoRenew ?? false,
      items: defaultValues?.items ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const loadSuppliers = async (inputValue: string) => {
    const res = await apiClient.get('/suppliers', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  };

  const loadProducts = async (inputValue: string) => {
    const res = await apiClient.get('/products', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', (p) => `${p.code ?? ''} - ${p.name}`);
  };

  const handleFormSubmit = (values: FormValues) => {
    const paymentTermDays = values.paymentTerms ? parseInt(values.paymentTerms, 10) : undefined;
    onSubmit({
      supplierId: values.supplierId,
      startDate: format(values.startDate, 'yyyy-MM-dd'),
      endDate: format(values.endDate, 'yyyy-MM-dd'),
      paymentTermDays: paymentTermDays && !isNaN(paymentTermDays) ? paymentTermDays : undefined,
      notes: values.notes || undefined,
      autoRenew: values.autoRenew,
      lines: values.items.map((item) => ({
        productId: item.productId,
        agreedPrice: item.unitPrice,
        minQuantity: item.minQuantity,
        maxQuantity: item.maxQuantity || undefined,
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <UnsavedChangesGuard isDirty={isDirty} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Tedarikçi" required error={errors.supplierId?.message}>
          <AsyncSelect
            loadOptions={loadSuppliers}
            value={
              watch('supplierId')
                ? { value: watch('supplierId'), label: watch('supplierLabel') ?? '' }
                : null
            }
            onChange={(opt) => {
              setValue('supplierId', opt?.value ?? '', { shouldDirty: true });
              setValue('supplierLabel', opt?.label ?? '', { shouldDirty: true });
            }}
            placeholder="Tedarikçi ara..."
          />
        </FormField>

        <FormField label="Ödeme Vadesi (gün)" error={errors.paymentTerms?.message}>
          <Input {...register('paymentTerms')} placeholder="Örn: 30" type="number" min={0} />
        </FormField>

        <FormField label="Başlangıç Tarihi" required error={errors.startDate?.message}>
          <DatePicker
            value={watch('startDate')}
            onChange={(d) => setValue('startDate', d as Date, { shouldDirty: true })}
            placeholder="Başlangıç tarihi"
          />
        </FormField>

        <FormField label="Bitiş Tarihi" required error={errors.endDate?.message}>
          <DatePicker
            value={watch('endDate')}
            onChange={(d) => setValue('endDate', d as Date, { shouldDirty: true })}
            placeholder="Bitiş tarihi"
          />
        </FormField>

        <FormField label="Otomatik Yenileme">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register('autoRenew')}
              className="h-4 w-4 rounded border-gray-300"
            />
            <span className="text-sm">Sözleşme otomatik yenilensin</span>
          </label>
        </FormField>
      </div>

      <FormField label="Notlar" error={errors.notes?.message}>
        <textarea
          {...register('notes')}
          placeholder="Sözleşme notları..."
          rows={2}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </FormField>

      {/* Kalemler */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">Kalemler</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({ productId: '', productLabel: '', unitPrice: 0, minQuantity: 1, maxQuantity: undefined })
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
                  <th className="px-3 py-2 text-left font-medium w-36">Birim Fiyat *</th>
                  <th className="px-3 py-2 text-left font-medium w-32">Min Miktar *</th>
                  <th className="px-3 py-2 text-left font-medium w-32">Maks Miktar</th>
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
                    </td>
                    <td className="px-3 py-2">
                      <CurrencyInput
                        value={watch(`items.${index}.unitPrice`)}
                        onChange={(val) => setValue(`items.${index}.unitPrice`, val ?? 0, { shouldDirty: true })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        min={1}
                        {...register(`items.${index}.minQuantity`, { valueAsNumber: true })}
                        className="w-28"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        min={0}
                        {...register(`items.${index}.maxQuantity`, { valueAsNumber: true })}
                        className="w-28"
                      />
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
