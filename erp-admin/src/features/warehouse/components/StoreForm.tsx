import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import type { CreateStoreRequest } from '../types/store';

const storeSchema = z.object({
  code: z.string().min(1, 'Kod zorunludur'),
  name: z.string().min(1, 'İsim zorunludur'),
  city: z.string().min(1, 'Şehir zorunludur'),
  district: z.string().min(1, 'İlçe zorunludur'),
  address: z.string().min(1, 'Adres zorunludur'),
  phone: z.string().optional().or(z.literal('')),
});

type StoreFormValues = z.infer<typeof storeSchema>;

interface StoreFormProps {
  defaultValues?: Partial<CreateStoreRequest>;
  onSubmit: (data: CreateStoreRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function StoreForm({
  defaultValues,
  onSubmit,
  onCancel,
  isLoading,
}: StoreFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      code: defaultValues?.code ?? '',
      name: defaultValues?.name ?? '',
      city: defaultValues?.city ?? '',
      district: defaultValues?.district ?? '',
      address: defaultValues?.address ?? '',
      phone: defaultValues?.phone ?? '',
    },
  });

  const handleFormSubmit = (values: StoreFormValues) => {
    onSubmit({
      ...values,
      phone: values.phone || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Mağaza Kodu" required error={errors.code?.message}>
          <Input {...register('code')} placeholder="Örn: STR-001" />
        </FormField>

        <FormField label="Mağaza Adı" required error={errors.name?.message}>
          <Input {...register('name')} placeholder="Mağaza adı" />
        </FormField>

        <FormField label="Şehir" required error={errors.city?.message}>
          <Input {...register('city')} placeholder="Şehir" />
        </FormField>

        <FormField label="İlçe" required error={errors.district?.message}>
          <Input {...register('district')} placeholder="İlçe" />
        </FormField>

        <FormField label="Telefon" error={errors.phone?.message}>
          <Input {...register('phone')} placeholder="0(5XX) XXX XX XX" />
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
