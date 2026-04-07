import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { useStockCount, useCreateStockCount, useUpdateStockCount } from '../hooks/useCounting';
import { COUNT_TYPE_REVERSE } from '../types/counting';
import { locationApi } from '../../transfer/api/transferApi';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';

const countTypeOptions = [
  { value: 'full', label: 'Tam Sayım' },
  { value: 'partial', label: 'Kısmi Sayım' },
  { value: 'cycle', label: 'Döngüsel Sayım' },
];

const schema = z.object({
  locationId: z.string().min(1, 'Lokasyon seçiniz'),
  locationName: z.string().optional(),
  type: z.string().min(1, 'Sayım tipi seçiniz'),
  note: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CountFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: stockCount, isLoading: isLoadingData } = useStockCount(id ?? '');
  const createMutation = useCreateStockCount();
  const updateMutation = useUpdateStockCount(id ?? '');

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: isEdit && stockCount
      ? {
          locationId: stockCount.locationId,
          locationName: '',
          type: stockCount.type,
          note: stockCount.note ?? '',
        }
      : {
          locationId: '',
          locationName: '',
          type: '',
          note: '',
        },
  });

  if (isEdit && isLoadingData) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (isEdit && !stockCount) {
    return <div className="text-center text-muted-foreground">Sayım bulunamadı</div>;
  }

  const onSubmit = (data: FormData) => {
    const payload = {
      locationId: data.locationId,
      countType: COUNT_TYPE_REVERSE[data.type] ?? 0,
      notes: data.note || undefined,
    };

    if (isEdit) {
      updateMutation.mutate(payload, {
        onSuccess: () => navigate('/counting'),
      });
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => navigate('/counting'),
      });
    }
  };

  const loadLocationOptions = async (inputValue: string) => {
    try {
      const locations = await locationApi.searchAll(inputValue);
      const arr = Array.isArray(locations) ? locations : [];
      return arr.map((loc) => ({ value: loc.id, label: loc.name }));
    } catch {
      // Fallback: search warehouses + stores
      const [wRes, sRes] = await Promise.all([
        apiClient.get('/warehouses', { params: { search: inputValue, pageSize: 10 } }),
        apiClient.get('/stores', { params: { search: inputValue, pageSize: 10 } }),
      ]);
      return [...toSelectOptions(wRes, 'id', 'name'), ...toSelectOptions(sRes, 'id', 'name')];
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? `Sayım Düzenle — ${stockCount!.number}` : 'Yeni Sayım'}
        description={isEdit ? 'Sayım bilgilerini düzenleyin' : 'Yeni stok sayımı oluşturun'}
        backTo="/counting"
      />
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <FormField label="Lokasyon" required error={errors.locationId?.message}>
              <Controller
                name="locationId"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    loadOptions={loadLocationOptions}
                    value={
                      field.value
                        ? { value: field.value, label: control._formValues.locationName || field.value }
                        : null
                    }
                    onChange={(option) => {
                      field.onChange(option?.value ?? '');
                      control._formValues.locationName = option?.label ?? '';
                    }}
                    placeholder="Lokasyon ara..."
                    isClearable
                  />
                )}
              />
            </FormField>

            <FormField label="Sayım Tipi" required error={errors.type?.message}>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    options={countTypeOptions}
                    value={countTypeOptions.find((o) => o.value === field.value) ?? null}
                    onChange={(option) => field.onChange(option?.value ?? '')}
                    placeholder="Sayım tipi seçiniz..."
                    isClearable
                  />
                )}
              />
            </FormField>

            <FormField label="Notlar" error={errors.note?.message}>
              <Controller
                name="note"
                control={control}
                render={({ field }) => (
                  <textarea
                    {...field}
                    rows={3}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Sayım ile ilgili notlar..."
                  />
                )}
              />
            </FormField>

            <FormActions
              onSave={handleSubmit(onSubmit)}
              onCancel={() => navigate('/counting')}
              isLoading={isEdit ? updateMutation.isPending : createMutation.isPending}
              isDirty={isDirty}
            />
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
