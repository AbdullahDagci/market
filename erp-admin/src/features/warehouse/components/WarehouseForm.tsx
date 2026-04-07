import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import type { CreateWarehouseRequest } from '../types/warehouse';

const warehouseSchema = z.object({
  code: z.string().min(1, 'Kod zorunludur'),
  name: z.string().min(1, 'İsim zorunludur'),
  city: z.string().min(1, 'Şehir zorunludur'),
  district: z.string().min(1, 'İlçe zorunludur'),
  address: z.string().min(1, 'Adres zorunludur'),
  isDefault: z.boolean().optional(),
});

type WarehouseFormValues = z.infer<typeof warehouseSchema>;

interface WarehouseFormProps {
  defaultValues?: Partial<CreateWarehouseRequest>;
  onSubmit: (data: CreateWarehouseRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function WarehouseForm({
  defaultValues,
  onSubmit,
  onCancel,
  isLoading,
}: WarehouseFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseSchema),
    defaultValues: {
      code: defaultValues?.code ?? '',
      name: defaultValues?.name ?? '',
      city: defaultValues?.city ?? '',
      district: defaultValues?.district ?? '',
      address: defaultValues?.address ?? '',
      isDefault: defaultValues?.isDefault ?? false,
    },
  });

  const handleFormSubmit = (values: WarehouseFormValues) => {
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Depo Kodu" required error={errors.code?.message}>
          <Input {...register('code')} placeholder="Örn: WH-001" />
        </FormField>

        <FormField label="Depo Adı" required error={errors.name?.message}>
          <Input {...register('name')} placeholder="Depo adı" />
        </FormField>

        <FormField label="Şehir" required error={errors.city?.message}>
          <Input {...register('city')} placeholder="Şehir" />
        </FormField>

        <FormField label="İlçe" required error={errors.district?.message}>
          <Input {...register('district')} placeholder="İlçe" />
        </FormField>

        <div className="md:col-span-2">
          <FormField label="Adres" required error={errors.address?.message}>
            <textarea
              {...register('address')}
              placeholder="Tam adres"
              rows={3}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </FormField>
        </div>

        <FormField label="Varsayılan Depo">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register('isDefault')}
              className="h-4 w-4 rounded border-gray-300"
            />
            <span className="text-sm">Bu depoyu varsayılan olarak ayarla</span>
          </label>
        </FormField>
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
