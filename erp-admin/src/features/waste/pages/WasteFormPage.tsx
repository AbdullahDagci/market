import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Trash2, Plus } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { QuantityInput } from '../../../components/form/QuantityInput';
import { DatePicker } from '../../../components/form/DatePicker';
import { FileUploader } from '../../../components/form/FileUploader';
import { useWasteRecord, useCreateWasteRecord, useUpdateWasteRecord } from '../hooks/useWaste';
import { locationApi } from '../../transfer/api/transferApi';
import { inventoryApi } from '../../inventory/api/inventoryApi';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';
import type { WasteReasonCode } from '../types/waste';

const REASON_OPTIONS = [
  { value: 'expired', label: 'Son Kullanma Tarihi Geçmiş' },
  { value: 'damaged', label: 'Hasarlı' },
  { value: 'spoiled', label: 'Bozulmuş' },
  { value: 'broken', label: 'Kırık' },
  { value: 'shrinkage', label: 'Fire/Çekme' },
  { value: 'quality_fail', label: 'Kalite Hatası' },
  { value: 'other', label: 'Diğer' },
];

const wasteFormSchema = z.object({
  locationId: z.string().min(1, 'Lokasyon seçimi zorunludur'),
  date: z.string().min(1, 'Tarih zorunludur'),
  note: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Ürün seçimi zorunludur'),
        quantity: z.number().min(0.01, "Miktar 0'dan büyük olmalıdır"),
        reasonCode: z.string().min(1, 'Sebep kodu zorunludur'),
      })
    )
    .min(1, 'En az bir kalem eklenmelidir'),
});

type WasteFormValues = z.infer<typeof wasteFormSchema>;

export default function WasteFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: record, isLoading: isLoadingRecord } = useWasteRecord(id ?? '');
  const createMutation = useCreateWasteRecord();
  const updateMutation = useUpdateWasteRecord(id ?? '');

  const [photos, setPhotos] = useState<File[]>([]);
  const [locationOption, setLocationOption] = useState<{ value: string; label: string } | null>(null);
  const [productOptions, setProductOptions] = useState<Record<number, { value: string; label: string } | null>>({});

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<WasteFormValues>({
    resolver: zodResolver(wasteFormSchema),
    defaultValues: {
      locationId: '',
      date: '',
      note: '',
      items: [{ productId: '', quantity: 0, reasonCode: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  // Populate form when editing
  useEffect(() => {
    if (isEdit && record) {
      setValue('locationId', record.locationId);
      setValue('date', record.wasteDate);
      setValue('note', record.notes ?? '');
      setValue(
        'items',
        record.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          reasonCode: item.reasonCode,
        }))
      );
      setLocationOption({ value: record.locationId, label: record.locationName });
      const opts: Record<number, { value: string; label: string }> = {};
      record.items.forEach((item, idx) => {
        opts[idx] = { value: item.productId, label: `${item.productSku} - ${item.productName}` };
      });
      setProductOptions(opts);
    }
  }, [isEdit, record, setValue]);

  if (isEdit && isLoadingRecord) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (isEdit && !record) {
    return <div className="text-center text-muted-foreground">Fire kaydı bulunamadı</div>;
  }

  const onSubmit = (values: WasteFormValues) => {
    const payload = {
      locationId: values.locationId,
      wasteDate: values.date,
      notes: values.note,
      items: values.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        reasonCode: item.reasonCode as WasteReasonCode,
      })),
      photos: photos.length > 0 ? photos : undefined,
    };

    if (isEdit) {
      updateMutation.mutate(payload, {
        onSuccess: () => navigate(`/wastage/${id}`),
      });
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => navigate('/wastage'),
      });
    }
  };

  const loadLocationOptions = async (query: string) => {
    try {
      const results = await locationApi.searchAll(query);
      const arr = Array.isArray(results) ? results : [];
      return arr.map((loc) => ({ value: loc.id, label: loc.name }));
    } catch {
      const [wRes, sRes] = await Promise.all([
        apiClient.get('/warehouses', { params: { search: query, pageSize: 10 } }),
        apiClient.get('/stores', { params: { search: query, pageSize: 10 } }),
      ]);
      return [...toSelectOptions(wRes, 'id', 'name'), ...toSelectOptions(sRes, 'id', 'name')];
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? `Fire Kaydı Düzenle — ${record!.wasteNumber}` : 'Yeni Fire Kaydı'}
        description={isEdit ? 'Fire kaydını düzenleyin' : 'Yeni fire kaydı oluşturun'}
        backTo="/wastage"
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          {/* Genel Bilgiler */}
          <Card>
            <CardHeader>
              <CardTitle>Genel Bilgiler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField label="Lokasyon" required error={errors.locationId?.message}>
                  <AsyncSelect
                    loadOptions={loadLocationOptions}
                    value={locationOption}
                    onChange={(opt) => {
                      setLocationOption(opt);
                      setValue('locationId', opt?.value ?? '', { shouldValidate: true });
                    }}
                    placeholder="Lokasyon seçin..."
                  />
                </FormField>

                <FormField label="Tarih" required error={errors.date?.message}>
                  <DatePicker
                    value={watch('date') ? new Date(watch('date')) : undefined}
                    onChange={(date) => {
                      setValue('date', date ? date.toISOString().split('T')[0] : '', {
                        shouldValidate: true,
                      });
                    }}
                    placeholder="Tarih seçin..."
                  />
                </FormField>
              </div>

              <FormField label="Notlar" error={errors.note?.message}>
                <textarea
                  {...register('note')}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Fire kaydı ile ilgili notlar..."
                />
              </FormField>
            </CardContent>
          </Card>

          {/* Kalemler */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Kalemler</CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ productId: '', quantity: 0, reasonCode: '' })}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Kalem Ekle
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {errors.items?.root && (
                <p className="mb-4 text-sm text-destructive">{errors.items.root.message}</p>
              )}
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex items-start gap-3 rounded-lg border p-4"
                  >
                    <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-3">
                      <FormField
                        label="Ürün"
                        required
                        error={errors.items?.[index]?.productId?.message}
                      >
                        <AsyncSelect
                          loadOptions={inventoryApi.searchProducts}
                          value={productOptions[index] ?? null}
                          onChange={(opt) => {
                            setProductOptions((prev) => ({ ...prev, [index]: opt }));
                            setValue(`items.${index}.productId`, opt?.value ?? '', {
                              shouldValidate: true,
                            });
                          }}
                          placeholder="Ürün ara..."
                        />
                      </FormField>

                      <FormField
                        label="Miktar"
                        required
                        error={errors.items?.[index]?.quantity?.message}
                      >
                        <QuantityInput
                          value={watch(`items.${index}.quantity`)}
                          onChange={(val) =>
                            setValue(`items.${index}.quantity`, val ?? 0, { shouldValidate: true })
                          }
                          min={0.01}
                          step={1}
                          decimalScale={2}
                        />
                      </FormField>

                      <FormField
                        label="Sebep Kodu"
                        required
                        error={errors.items?.[index]?.reasonCode?.message}
                      >
                        <SearchableSelect
                          options={REASON_OPTIONS}
                          value={REASON_OPTIONS.find((o) => o.value === watch(`items.${index}.reasonCode`)) ?? null}
                          onChange={(val) =>
                            setValue(`items.${index}.reasonCode`, val?.value ?? '', { shouldValidate: true })
                          }
                          placeholder="Sebep seçin..."
                        />
                      </FormField>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mt-8 shrink-0 text-destructive hover:text-destructive"
                      onClick={() => {
                        remove(index);
                        setProductOptions((prev) => {
                          const next = { ...prev };
                          delete next[index];
                          return next;
                        });
                      }}
                      disabled={fields.length <= 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Fotoğraflar */}
          <Card>
            <CardHeader>
              <CardTitle>Fotoğraflar</CardTitle>
            </CardHeader>
            <CardContent>
              <FileUploader
                accept="image/*"
                multiple
                maxSizeMB={5}
                value={photos}
                onChange={setPhotos}
              />
            </CardContent>
          </Card>

          {/* Form Actions */}
          <FormActions
            onSave={handleSubmit(onSubmit)}
            onCancel={() => navigate(isEdit ? `/wastage/${id}` : '/wastage')}
            isLoading={isEdit ? updateMutation.isPending : createMutation.isPending}
            isDirty={isDirty || photos.length > 0}
          />
        </div>
      </form>
    </div>
  );
}
