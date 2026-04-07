import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { inventoryApi } from '../api/inventoryApi';
import { useCreateInternalTransfer } from '../hooks/useInventory';

const transferSchema = z.object({
  sourceLocationId: z.string().min(1, 'Kaynak lokasyon seçiniz'),
  destinationLocationId: z.string().min(1, 'Hedef lokasyon seçiniz'),
  note: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Ürün seçiniz'),
        productLabel: z.string(),
        quantity: z.number().min(1, 'Miktar en az 1 olmalı'),
      })
    )
    .min(1, 'En az bir kalem ekleyiniz'),
});

type TransferFormValues = z.infer<typeof transferSchema>;

export default function InternalTransferPage() {
  const navigate = useNavigate();
  const createMutation = useCreateInternalTransfer();
  const [sourceLabel, setSourceLabel] = useState('');
  const [destLabel, setDestLabel] = useState('');

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      sourceLocationId: '',
      destinationLocationId: '',
      note: '',
      items: [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const onSubmit = (data: TransferFormValues) => {
    createMutation.mutate(
      {
        warehouseId: data.sourceLocationId,
        fromLocationId: data.sourceLocationId,
        toLocationId: data.destinationLocationId,
        notes: data.note,
        lines: data.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      },
      {
        onSuccess: () => navigate('/inventory/stock'),
      }
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="İç Transfer"
        description="Lokasyonlar arası stok transferi"
        backTo="/inventory/stock"
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Transfer Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="Kaynak Lokasyon" required error={errors.sourceLocationId?.message}>
                <Controller
                  name="sourceLocationId"
                  control={control}
                  render={({ field }) => (
                    <AsyncSelect
                      value={field.value ? { value: field.value, label: sourceLabel } : null}
                      onChange={(opt) => {
                        field.onChange(opt?.value ?? '');
                        setSourceLabel(opt?.label ?? '');
                      }}
                      loadOptions={inventoryApi.searchLocations}
                      placeholder="Lokasyon seçiniz..."
                    />
                  )}
                />
              </FormField>

              <FormField label="Hedef Lokasyon" required error={errors.destinationLocationId?.message}>
                <Controller
                  name="destinationLocationId"
                  control={control}
                  render={({ field }) => (
                    <AsyncSelect
                      value={field.value ? { value: field.value, label: destLabel } : null}
                      onChange={(opt) => {
                        field.onChange(opt?.value ?? '');
                        setDestLabel(opt?.label ?? '');
                      }}
                      loadOptions={inventoryApi.searchLocations}
                      placeholder="Lokasyon seçiniz..."
                    />
                  )}
                />
              </FormField>
            </div>

            <FormField label="Not">
              <Input {...register('note')} placeholder="Transfer notu..." />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Transfer Kalemleri</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ productId: '', productLabel: '', quantity: 1 })}
            >
              <Plus className="mr-2 h-4 w-4" />
              Kalem Ekle
            </Button>
          </CardHeader>
          <CardContent>
            {errors.items?.root && (
              <p className="mb-4 text-sm text-destructive">{errors.items.root.message}</p>
            )}
            {fields.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Henüz kalem eklenmedi. &quot;Kalem Ekle&quot; butonunu kullanınız.
              </p>
            ) : (
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-start gap-4">
                    <div className="flex-1">
                      <FormField label="Ürün" required error={errors.items?.[index]?.productId?.message}>
                        <Controller
                          name={`items.${index}.productId`}
                          control={control}
                          render={({ field: f }) => (
                            <AsyncSelect
                              value={
                                f.value
                                  ? { value: f.value, label: fields[index]?.productLabel || '' }
                                  : null
                              }
                              onChange={(opt) => {
                                f.onChange(opt?.value ?? '');
                                // Update label in form state
                                const items = [...fields];
                                if (items[index]) {
                                  (items[index] as any).productLabel = opt?.label ?? '';
                                }
                              }}
                              loadOptions={inventoryApi.searchProducts}
                              placeholder="Ürün arayınız..."
                            />
                          )}
                        />
                      </FormField>
                    </div>
                    <div className="w-32">
                      <FormField label="Miktar" required error={errors.items?.[index]?.quantity?.message}>
                        <Input
                          type="number"
                          min={1}
                          {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                        />
                      </FormField>
                    </div>
                    <div className="pt-8">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <FormActions
          onSave={handleSubmit(onSubmit)}
          onCancel={() => navigate('/inventory/stock')}
          isLoading={createMutation.isPending}
          isDirty={isDirty}
          saveLabel="Transferi Oluştur"
        />
      </form>
    </div>
  );
}
