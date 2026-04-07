// @ts-nocheck
import { useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { DatePicker } from '../../../components/form/DatePicker';
import { PageHeader } from '../../../components/common/PageHeader';
import { UnsavedChangesGuard } from '../../../components/form/UnsavedChangesGuard';
import { useCreateRfq, usePurchaseRequest } from '../hooks/useProcurement';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';
import type { SelectOption } from '../../../components/form/SearchableSelect';

const itemSchema = z.object({
  productId: z.string().min(1, 'Ürün seçiniz'),
  productLabel: z.string().optional(),
  quantity: z.number({ error: 'Miktar giriniz' }).min(1, 'Miktar en az 1'),
});

const schema = z.object({
  requestId: z.string().optional(),
  deadline: z.date().optional(),
  notes: z.string().optional(),
  items: z.array(itemSchema).min(1, 'En az bir kalem ekleyiniz'),
});

type FormValues = z.infer<typeof schema>;

export default function RfqCreatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get('requestId') ?? '';
  const { data: request } = usePurchaseRequest(requestId);
  const createMutation = useCreateRfq();

  const [selectedSuppliers, setSelectedSuppliers] = useState<SelectOption[]>([]);
  const [supplierError, setSupplierError] = useState('');

  const defaultItems =
    request?.lines.map((item) => ({
      productId: item.productId,
      productLabel: item.productName,
      quantity: item.requestedQuantity,
    })) ?? [];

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
      requestId,
      deadline: undefined,
      notes: '',
      items: defaultItems,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const loadSuppliers = useCallback(async (inputValue: string) => {
    const res = await apiClient.get('/suppliers', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  }, []);

  const loadProducts = useCallback(async (inputValue: string) => {
    const res = await apiClient.get('/products', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', (p) => `${p.code ?? ''} - ${p.name}`);
  }, []);

  const handleFormSubmit = (values: FormValues) => {
    if (selectedSuppliers.length === 0) {
      setSupplierError('En az bir tedarikçi seçiniz');
      return;
    }
    setSupplierError('');

    createMutation.mutate(
      {
        purchaseRequestId: values.requestId || undefined,
        supplierIds: selectedSuppliers.map((s) => s.value),
        lines: values.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        submissionDeadline: values.deadline ? format(values.deadline, 'yyyy-MM-dd') : undefined,
      },
      { onSuccess: () => navigate('/purchasing/rfq') }
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeni Teklif Talebi (RFQ)"
        description={request ? `Talep: ${request.number}` : 'Tedarikçilerden teklif toplayın'}
        backTo="/purchasing/rfq"
      />

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            <UnsavedChangesGuard isDirty={isDirty} />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {requestId && (
                <FormField label="Bağlı Talep">
                  <Input value={request?.number ?? requestId} disabled />
                </FormField>
              )}

              <FormField label="Tedarikçiler" required error={supplierError}>
                <AsyncSelect
                  loadOptions={loadSuppliers}
                  value={selectedSuppliers.length > 0 ? selectedSuppliers[selectedSuppliers.length - 1] : null}
                  onChange={(opt) => {
                    if (opt && !selectedSuppliers.find((s) => s.value === opt.value)) {
                      setSelectedSuppliers((prev) => [...prev, opt]);
                    }
                    setSupplierError('');
                  }}
                  placeholder="Tedarikçi ara ve ekle..."
                />
                {selectedSuppliers.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {selectedSuppliers.map((s) => (
                      <span
                        key={s.value}
                        className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs"
                      >
                        {s.label}
                        <button
                          type="button"
                          onClick={() => setSelectedSuppliers((prev) => prev.filter((x) => x.value !== s.value))}
                          className="ml-1 text-muted-foreground hover:text-foreground"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </FormField>

              <FormField label="Son Tarih" error={errors.deadline?.message}>
                <DatePicker
                  value={watch('deadline')}
                  onChange={(d) => setValue('deadline', d, { shouldDirty: true })}
                  placeholder="Son teklif tarihi"
                />
              </FormField>

              <FormField label="Notlar" error={errors.notes?.message}>
                <Input {...register('notes')} placeholder="RFQ notları" />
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
                  onClick={() => append({ productId: '', productLabel: '', quantity: 1 })}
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
                                  ? {
                                      value: watch(`items.${index}.productId`),
                                      label: watch(`items.${index}.productLabel`) ?? '',
                                    }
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
                            <Input
                              type="number"
                              min={1}
                              {...register(`items.${index}.quantity`, { valueAsNumber: true })}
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
              onCancel={() => navigate('/purchasing/rfq')}
              isLoading={createMutation.isPending}
              isDirty={isDirty || selectedSuppliers.length > 0}
            />
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
