import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Trash2, Plus } from 'lucide-react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import { locationApi } from '../api/transferApi';
import { toSelectOptions } from '../../../lib/api/helpers';
import apiClient from '../../../lib/api/client';
import { DAY_OF_WEEK_LABELS } from '../types/deliverySchedule';
import type { DayOfWeek, CreateScheduleRequest, UpdateScheduleRequest, CreateExceptionRequest } from '../types/deliverySchedule';
import {
  useSchedule,
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
  useAddScheduleException,
  useRemoveScheduleException,
} from '../hooks/useDeliverySchedules';
import { formatDateTime } from '../../../lib/utils/formatters';

const scheduleSchema = z.object({
  storeId: z.string().min(1, 'Magaza secimi zorunludur'),
  warehouseId: z.string().min(1, 'Depo secimi zorunludur'),
  dayOfWeek: z.string().min(1, 'Gun secimi zorunludur'),
  cutoffTime: z.string().min(1, 'Son siparis saati zorunludur'),
  deliveryTime: z.string().min(1, 'Teslimat saati zorunludur'),
});

type FormValues = z.infer<typeof scheduleSchema>;

const dayOptions: SelectOption[] = ([1, 2, 3, 4, 5, 6, 0] as DayOfWeek[]).map((d) => ({
  value: String(d),
  label: DAY_OF_WEEK_LABELS[d],
}));

const exceptionSchema = z.object({
  date: z.string().min(1, 'Tarih zorunludur'),
  reason: z.string().optional(),
  isAdditional: z.boolean(),
  alternativeTime: z.string().optional(),
});

type ExceptionFormValues = z.infer<typeof exceptionSchema>;

export default function DeliveryScheduleFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: schedule, isLoading: isLoadingSchedule } = useSchedule(id ?? '');
  const createMutation = useCreateSchedule();
  const updateMutation = useUpdateSchedule(id ?? '');
  const deleteMutation = useDeleteSchedule();
  const addExceptionMutation = useAddScheduleException(id ?? '');
  const removeExceptionMutation = useRemoveScheduleException(id ?? '');

  const [storeOption, setStoreOption] = useState<SelectOption | null>(
    isEdit && schedule ? { value: schedule.storeId, label: schedule.storeName } : null
  );
  const [warehouseOption, setWarehouseOption] = useState<SelectOption | null>(
    isEdit && schedule ? { value: schedule.warehouseId, label: schedule.warehouseName } : null
  );
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showExceptionForm, setShowExceptionForm] = useState(false);
  const [removeExceptionId, setRemoveExceptionId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      storeId: schedule?.storeId ?? '',
      warehouseId: schedule?.warehouseId ?? '',
      dayOfWeek: schedule ? String(schedule.dayOfWeek) : '',
      cutoffTime: schedule?.cutoffTime ?? '',
      deliveryTime: schedule?.deliveryTime ?? '',
    },
    values: isEdit && schedule ? {
      storeId: schedule.storeId,
      warehouseId: schedule.warehouseId,
      dayOfWeek: String(schedule.dayOfWeek),
      cutoffTime: schedule.cutoffTime,
      deliveryTime: schedule.deliveryTime,
    } : undefined,
  });

  // Exception form
  const exceptionForm = useForm<ExceptionFormValues>({
    resolver: zodResolver(exceptionSchema),
    defaultValues: {
      date: '',
      reason: '',
      isAdditional: false,
      alternativeTime: '',
    },
  });

  // Update storeOption and warehouseOption when schedule loads
  if (isEdit && schedule && !storeOption) {
    setStoreOption({ value: schedule.storeId, label: schedule.storeName });
  }
  if (isEdit && schedule && !warehouseOption) {
    setWarehouseOption({ value: schedule.warehouseId, label: schedule.warehouseName });
  }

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

  const loadWarehouses = useCallback(async (input: string) => {
    try {
      const warehouses = await locationApi.searchWarehouses(input);
      const arr = Array.isArray(warehouses) ? warehouses : [];
      return arr.map((w) => ({ value: w.id, label: w.name }));
    } catch {
      const res = await apiClient.get('/warehouses', { params: { search: input, pageSize: 20 } });
      return toSelectOptions(res, 'id', (w) => w.name);
    }
  }, []);

  const handleFormSubmit = (values: FormValues) => {
    const payload = {
      storeId: values.storeId,
      warehouseId: values.warehouseId,
      dayOfWeek: Number(values.dayOfWeek),
      cutoffTime: values.cutoffTime,
      deliveryTime: values.deliveryTime,
    };

    if (isEdit) {
      updateMutation.mutate(payload, {
        onSuccess: () => navigate('/transfer/delivery-schedules'),
      });
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => navigate('/transfer/delivery-schedules'),
      });
    }
  };

  const handleAddException = (values: ExceptionFormValues) => {
    const data: CreateExceptionRequest = {
      date: values.date,
      reason: values.reason || undefined,
      isAdditional: values.isAdditional,
      alternativeTime: values.alternativeTime || undefined,
    };
    addExceptionMutation.mutate(data, {
      onSuccess: () => {
        setShowExceptionForm(false);
        exceptionForm.reset();
      },
    });
  };

  if (isEdit && isLoadingSchedule) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (isEdit && !schedule && !isLoadingSchedule) {
    return <div className="text-center text-muted-foreground">Teslimat takvimi bulunamadi</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? `Teslimat Takvimi Duzenle` : 'Yeni Teslimat Takvimi'}
        description={isEdit ? 'Teslimat takvimini duzenleyin' : 'Yeni teslimat takvimi olusturun'}
        backTo="/transfer/delivery-schedules"
        actions={
          isEdit ? (
            <Button
              variant="outline"
              className="text-red-600 hover:text-red-700"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Sil
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Takvim Bilgileri</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField label="Magaza" required error={errors.storeId?.message}>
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
                      placeholder="Magaza ara..."
                    />
                  )}
                />
              </FormField>

              <FormField label="Depo" required error={errors.warehouseId?.message}>
                <Controller
                  name="warehouseId"
                  control={control}
                  render={({ field }) => (
                    <AsyncSelect
                      loadOptions={loadWarehouses}
                      value={warehouseOption}
                      onChange={(opt) => {
                        setWarehouseOption(opt);
                        field.onChange(opt?.value ?? '');
                      }}
                      placeholder="Depo ara..."
                    />
                  )}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <FormField label="Teslimat Gunu" required error={errors.dayOfWeek?.message}>
                <Controller
                  name="dayOfWeek"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      options={dayOptions}
                      value={dayOptions.find((o) => o.value === field.value) ?? null}
                      onChange={(opt) => field.onChange(opt?.value ?? '')}
                      placeholder="Gun seciniz"
                      isClearable={false}
                    />
                  )}
                />
              </FormField>

              <FormField label="Son Siparis Saati" required error={errors.cutoffTime?.message}>
                <Input
                  type="time"
                  {...register('cutoffTime')}
                />
              </FormField>

              <FormField label="Teslimat Saati" required error={errors.deliveryTime?.message}>
                <Input
                  type="time"
                  {...register('deliveryTime')}
                />
              </FormField>
            </div>

            <FormActions
              onSave={handleSubmit(handleFormSubmit)}
              onCancel={() => navigate('/transfer/delivery-schedules')}
              isLoading={isEdit ? updateMutation.isPending : createMutation.isPending}
              isDirty={isDirty}
            />
          </form>
        </CardContent>
      </Card>

      {/* Istisnalar - sadece duzenleme modunda */}
      {isEdit && schedule && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Istisnalar</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowExceptionForm(!showExceptionForm)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Istisna Ekle
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Istisna Ekleme Formu */}
            {showExceptionForm && (
              <div className="mb-4 rounded-lg border p-4">
                <form
                  onSubmit={exceptionForm.handleSubmit(handleAddException)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    <FormField label="Tarih" required error={exceptionForm.formState.errors.date?.message}>
                      <Input type="date" {...exceptionForm.register('date')} />
                    </FormField>

                    <FormField label="Sebep">
                      <Input {...exceptionForm.register('reason')} placeholder="Istisna sebebi..." />
                    </FormField>

                    <FormField label="Ek Teslimat">
                      <Controller
                        name="isAdditional"
                        control={exceptionForm.control}
                        render={({ field }) => (
                          <SearchableSelect
                            options={[
                              { value: 'false', label: 'Iptal (teslimat yapilmayacak)' },
                              { value: 'true', label: 'Ek Teslimat' },
                            ]}
                            value={field.value
                              ? { value: 'true', label: 'Ek Teslimat' }
                              : { value: 'false', label: 'Iptal (teslimat yapilmayacak)' }}
                            onChange={(opt) => field.onChange(opt?.value === 'true')}
                            isClearable={false}
                          />
                        )}
                      />
                    </FormField>

                    <FormField label="Alternatif Saat">
                      <Input type="time" {...exceptionForm.register('alternativeTime')} />
                    </FormField>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => {
                      setShowExceptionForm(false);
                      exceptionForm.reset();
                    }}>
                      Vazgec
                    </Button>
                    <Button type="submit" size="sm" disabled={addExceptionMutation.isPending}>
                      {addExceptionMutation.isPending ? 'Ekleniyor...' : 'Ekle'}
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Istisna Listesi */}
            {schedule.exceptions.length === 0 ? (
              <p className="text-sm text-muted-foreground">Henuz istisna bulunmuyor.</p>
            ) : (
              <div className="space-y-2">
                {schedule.exceptions.map((exc) => (
                  <div key={exc.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{exc.date}</span>
                      {exc.isAdditional ? (
                        <Badge className="bg-blue-100 text-blue-700">Ek Teslimat</Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-700">Iptal</Badge>
                      )}
                      {exc.alternativeTime && (
                        <span className="text-muted-foreground">Saat: {exc.alternativeTime}</span>
                      )}
                      {exc.reason && (
                        <span className="text-muted-foreground">— {exc.reason}</span>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => setRemoveExceptionId(exc.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Silme Dialog */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Teslimat Takvimini Sil"
        description="Bu teslimat takvimini silmek istediginize emin misiniz? Bu islem geri alinamaz."
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={() =>
          deleteMutation.mutate(id!, {
            onSuccess: () => navigate('/transfer/delivery-schedules'),
          })
        }
        isLoading={deleteMutation.isPending}
      />

      {/* Istisna Kaldirma Dialog */}
      <ConfirmDialog
        open={!!removeExceptionId}
        onOpenChange={(open) => { if (!open) setRemoveExceptionId(null); }}
        title="Istisnayi Kaldir"
        description="Bu istisnayi kaldirmak istediginize emin misiniz?"
        confirmLabel="Kaldir"
        variant="destructive"
        onConfirm={() => {
          if (removeExceptionId) {
            removeExceptionMutation.mutate(removeExceptionId, {
              onSuccess: () => setRemoveExceptionId(null),
            });
          }
        }}
        isLoading={removeExceptionMutation.isPending}
      />
    </div>
  );
}
