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
import { useCreateOpeningBalance } from '../hooks/useInventory';

const openingSchema = z.object({
  locationId: z.string().min(1, 'Lokasyon seçiniz'),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Ürün seçiniz'),
        productLabel: z.string(),
        quantity: z.number().min(0.001, 'Miktar giriniz'),
        unitCost: z.number().min(0, 'Birim maliyet giriniz'),
        lotNumber: z.string().optional(),
        expiryDate: z.string().optional(),
      })
    )
    .min(1, 'En az bir kalem ekleyiniz'),
});

type OpeningFormValues = z.infer<typeof openingSchema>;

export default function OpeningBalancePage() {
  const navigate = useNavigate();
  const createMutation = useCreateOpeningBalance();
  const [locationLabel, setLocationLabel] = useState('');

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<OpeningFormValues>({
    resolver: zodResolver(openingSchema),
    defaultValues: {
      locationId: '',
      items: [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const onSubmit = (data: OpeningFormValues) => {
    createMutation.mutate(
      {
        locationType: 0, // default to warehouse
        locationId: data.locationId,
        lines: data.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitCost: item.unitCost,
          lotNumber: item.lotNumber || undefined,
          lotExpiryDate: item.expiryDate || undefined,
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
        title="Açılış Bakiyesi"
        description="Toplu stok girişi yapınız"
        backTo="/inventory/stock"
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Lokasyon Seçimi</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField label="Lokasyon" required error={errors.locationId?.message}>
              <Controller
                name="locationId"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    value={field.value ? { value: field.value, label: locationLabel } : null}
                    onChange={(opt) => {
                      field.onChange(opt?.value ?? '');
                      setLocationLabel(opt?.label ?? '');
                    }}
                    loadOptions={inventoryApi.searchLocations}
                    placeholder="Lokasyon seçiniz..."
                  />
                )}
              />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Stok Kalemleri</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({ productId: '', productLabel: '', quantity: 0, unitCost: 0, lotNumber: '', expiryDate: '' })
              }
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
                <div className="hidden grid-cols-[1fr_100px_120px_120px_120px_40px] gap-2 text-sm font-medium text-muted-foreground md:grid">
                  <span>Ürün</span>
                  <span>Miktar</span>
                  <span>Birim Maliyet</span>
                  <span>Lot No</span>
                  <span>SKT</span>
                  <span />
                </div>
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_100px_120px_120px_120px_40px]">
                    <FormField label="" error={errors.items?.[index]?.productId?.message}>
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
                            }}
                            loadOptions={inventoryApi.searchProducts}
                            placeholder="Ürün arayınız..."
                          />
                        )}
                      />
                    </FormField>
                    <FormField label="" error={errors.items?.[index]?.quantity?.message}>
                      <Input
                        type="number"
                        step="0.001"
                        min={0}
                        placeholder="Miktar"
                        {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                      />
                    </FormField>
                    <FormField label="" error={errors.items?.[index]?.unitCost?.message}>
                      <Input
                        type="number"
                        step="0.01"
                        min={0}
                        placeholder="₺ Maliyet"
                        {...register(`items.${index}.unitCost`, { valueAsNumber: true })}
                      />
                    </FormField>
                    <Input placeholder="Lot No" {...register(`items.${index}.lotNumber`)} />
                    <Input type="date" {...register(`items.${index}.expiryDate`)} />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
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
          saveLabel="Açılış Bakiyesi Kaydet"
        />
      </form>
    </div>
  );
}
