import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { storeApi } from '../api/storeApi';
import { ConnectionType } from '../types/okcDevice';
import type { CreateOkcDeviceRequest } from '../types/okcDevice';
import type { SelectOption } from '../../../components/form/SearchableSelect';

const okcDeviceSchema = z.object({
  storeId: z.string().min(1, 'Mağaza zorunludur'),
  cashRegisterId: z.string().min(1, 'Kasa zorunludur'),
  brand: z.string().min(1, 'Marka zorunludur'),
  model: z.string().min(1, 'Model zorunludur'),
  serialNumber: z.string().min(1, 'Seri numarası zorunludur'),
  connectionType: z.nativeEnum(ConnectionType, { message: 'Bağlantı tipi zorunludur' }),
  ipAddress: z.string().optional().or(z.literal('')),
  port: z.string().optional().or(z.literal('')),
});

type OkcDeviceFormValues = z.infer<typeof okcDeviceSchema>;

const connectionTypeOptions = [
  { value: ConnectionType.TCP, label: 'TCP/IP' },
  { value: ConnectionType.Serial, label: 'Seri Port' },
  { value: ConnectionType.USB, label: 'USB' },
];

interface OkcDeviceFormProps {
  defaultValues?: Partial<CreateOkcDeviceRequest>;
  defaultStoreOption?: SelectOption | null;
  defaultCashRegisterOption?: SelectOption | null;
  onSubmit: (data: CreateOkcDeviceRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function OkcDeviceForm({
  defaultValues,
  defaultStoreOption,
  defaultCashRegisterOption,
  onSubmit,
  onCancel,
  isLoading,
}: OkcDeviceFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isDirty },
  } = useForm<OkcDeviceFormValues>({
    resolver: zodResolver(okcDeviceSchema),
    defaultValues: {
      storeId: defaultValues?.storeId ?? '',
      cashRegisterId: defaultValues?.cashRegisterId ?? '',
      brand: defaultValues?.brand ?? '',
      model: defaultValues?.model ?? '',
      serialNumber: defaultValues?.serialNumber ?? '',
      connectionType: defaultValues?.connectionType ?? ConnectionType.TCP,
      ipAddress: defaultValues?.ipAddress ?? '',
      port: defaultValues?.port?.toString() ?? '',
    },
  });

  const connectionType = watch('connectionType');
  const storeId = watch('storeId');

  const loadStoreOptions = async (inputValue: string): Promise<SelectOption[]> => {
    const stores = await storeApi.search(inputValue);
    return (stores ?? []).map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` }));
  };

  const loadCashRegisterOptions = async (inputValue: string): Promise<SelectOption[]> => {
    if (!storeId) return [];
    const registers = await storeApi.getCashRegisters(storeId);
    return (registers ?? [])
      .filter(
        (cr) =>
          cr.code.toLowerCase().includes(inputValue.toLowerCase()) ||
          cr.name.toLowerCase().includes(inputValue.toLowerCase())
      )
      .map((cr) => ({ value: cr.id, label: `${cr.code} - ${cr.name}` }));
  };

  const handleFormSubmit = (values: OkcDeviceFormValues) => {
    onSubmit({
      ...values,
      ipAddress: values.ipAddress || undefined,
      port: values.port ? Number(values.port) : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Mağaza" required error={errors.storeId?.message}>
          <Controller
            name="storeId"
            control={control}
            render={({ field }) => (
              <AsyncSelect
                loadOptions={loadStoreOptions}
                value={
                  field.value
                    ? defaultStoreOption ?? { value: field.value, label: field.value }
                    : null
                }
                onChange={(opt) => field.onChange(opt?.value ?? '')}
                placeholder="Mağaza arayın..."
              />
            )}
          />
        </FormField>

        <FormField label="Kasa" required error={errors.cashRegisterId?.message}>
          <Controller
            name="cashRegisterId"
            control={control}
            render={({ field }) => (
              <AsyncSelect
                loadOptions={loadCashRegisterOptions}
                value={
                  field.value
                    ? defaultCashRegisterOption ?? { value: field.value, label: field.value }
                    : null
                }
                onChange={(opt) => field.onChange(opt?.value ?? '')}
                placeholder={storeId ? 'Kasa arayın...' : 'Önce mağaza seçin'}
                isDisabled={!storeId}
              />
            )}
          />
        </FormField>

        <FormField label="Marka" required error={errors.brand?.message}>
          <Input {...register('brand')} placeholder="Örn: Ingenico" />
        </FormField>

        <FormField label="Model" required error={errors.model?.message}>
          <Input {...register('model')} placeholder="Örn: iWL250" />
        </FormField>

        <FormField label="Seri Numarası" required error={errors.serialNumber?.message}>
          <Input {...register('serialNumber')} placeholder="Cihaz seri numarası" />
        </FormField>

        <FormField label="Bağlantı Tipi" required error={errors.connectionType?.message}>
          <Controller
            name="connectionType"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                options={connectionTypeOptions}
                value={connectionTypeOptions.find((o) => o.value === field.value) ?? null}
                onChange={(opt) => field.onChange(opt?.value ?? ConnectionType.TCP)}
                placeholder="Bağlantı tipi seçiniz"
                isClearable={false}
              />
            )}
          />
        </FormField>

        {connectionType === ConnectionType.TCP && (
          <>
            <FormField label="IP Adresi" error={errors.ipAddress?.message}>
              <Input {...register('ipAddress')} placeholder="Örn: 192.168.1.100" />
            </FormField>

            <FormField label="Port" error={errors.port?.message}>
              <Input
                {...register('port')}
                type="number"
                placeholder="Örn: 9100"
              />
            </FormField>
          </>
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
