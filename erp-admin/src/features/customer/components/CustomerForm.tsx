import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { CustomerType } from '../types/customer';
import type { CreateCustomerRequest } from '../types/customer';

const customerSchema = z.object({
  code: z.string().min(1, 'Müşteri kodu zorunludur'),
  name: z.string().min(1, 'Ad zorunludur'),
  phone: z.string().min(10, 'Geçerli bir telefon numarası giriniz'),
  email: z.string().email('Geçerli bir e-posta adresi giriniz').optional().or(z.literal('')),
  taxNumber: z.string().optional().or(z.literal('')),
  customerType: z.nativeEnum(CustomerType),
  notes: z.string().optional().or(z.literal('')),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

const customerTypeOptions = [
  { value: String(CustomerType.Individual), label: 'Bireysel' },
  { value: String(CustomerType.Corporate), label: 'Kurumsal' },
];

interface CustomerFormProps {
  defaultValues?: Partial<CreateCustomerRequest>;
  onSubmit: (data: CreateCustomerRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function CustomerForm({ defaultValues, onSubmit, onCancel, isLoading }: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      code: defaultValues?.code ?? '',
      name: defaultValues?.name ?? '',
      phone: defaultValues?.phone ?? '',
      email: defaultValues?.email ?? '',
      taxNumber: defaultValues?.taxNumber ?? '',
      customerType: defaultValues?.customerType ?? CustomerType.Individual,
      notes: defaultValues?.notes ?? '',
    },
  });

  const handleFormSubmit = (values: CustomerFormValues) => {
    onSubmit({
      ...values,
      email: values.email || undefined,
      taxNumber: values.taxNumber || undefined,
      notes: values.notes || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Müşteri Kodu" required error={errors.code?.message}>
          <Input {...register('code')} placeholder="MUS001" />
        </FormField>

        <FormField label="Ad Soyad" required error={errors.name?.message}>
          <Input {...register('name')} placeholder="Müşteri adı" />
        </FormField>

        <FormField label="Telefon" required error={errors.phone?.message}>
          <Input {...register('phone')} placeholder="05XX XXX XX XX" />
        </FormField>

        <FormField label="E-posta" error={errors.email?.message}>
          <Input {...register('email')} placeholder="ornek@email.com" type="email" />
        </FormField>

        <FormField label="Müşteri Tipi" required error={errors.customerType?.message}>
          <Controller
            name="customerType"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                options={customerTypeOptions}
                value={customerTypeOptions.find((o) => o.value === String(field.value)) ?? null}
                onChange={(opt) => field.onChange(opt ? Number(opt.value) : CustomerType.Individual)}
                placeholder="Tip seçiniz"
                isClearable={false}
              />
            )}
          />
        </FormField>

        <FormField label="Vergi Numarası" error={errors.taxNumber?.message}>
          <Input {...register('taxNumber')} placeholder="Vergi numarası" />
        </FormField>
      </div>

      <FormField label="Notlar" error={errors.notes?.message}>
        <textarea
          {...register('notes')}
          placeholder="Müşteri hakkında notlar..."
          rows={3}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </FormField>

      <FormActions
        onSave={handleSubmit(handleFormSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
      />
    </form>
  );
}
