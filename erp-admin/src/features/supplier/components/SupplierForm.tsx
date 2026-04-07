import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { UnsavedChangesGuard } from '../../../components/form/UnsavedChangesGuard';
import type { CreateSupplierRequest } from '../types/supplier';

const supplierSchema = z.object({
  code: z.string().min(1, 'Tedarikçi kodu zorunludur'),
  name: z.string().min(1, 'Tedarikçi adı zorunludur'),
  taxNumber: z.string().optional().or(z.literal('')),
  taxOffice: z.string().optional().or(z.literal('')),
  email: z.string().email('Geçerli bir e-posta adresi giriniz').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  website: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

interface SupplierFormProps {
  defaultValues?: Partial<CreateSupplierRequest>;
  onSubmit: (data: CreateSupplierRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function SupplierForm({ defaultValues, onSubmit, onCancel, isLoading }: SupplierFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      code: defaultValues?.code ?? '',
      name: defaultValues?.name ?? '',
      taxNumber: defaultValues?.taxNumber ?? '',
      taxOffice: defaultValues?.taxOffice ?? '',
      email: defaultValues?.email ?? '',
      phone: defaultValues?.phone ?? '',
      website: defaultValues?.website ?? '',
      notes: defaultValues?.notes ?? '',
    },
  });

  const handleFormSubmit = (values: SupplierFormValues) => {
    onSubmit({
      code: values.code,
      name: values.name,
      taxNumber: values.taxNumber || undefined,
      taxOffice: values.taxOffice || undefined,
      email: values.email || undefined,
      phone: values.phone || undefined,
      website: values.website || undefined,
      notes: values.notes || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <UnsavedChangesGuard isDirty={isDirty} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Tedarikçi Kodu" required error={errors.code?.message}>
          <Input {...register('code')} placeholder="TED001" />
        </FormField>

        <FormField label="Tedarikçi Adı" required error={errors.name?.message}>
          <Input {...register('name')} placeholder="Tedarikçi adı" />
        </FormField>

        <FormField label="Vergi Numarası" error={errors.taxNumber?.message}>
          <Input {...register('taxNumber')} placeholder="Vergi numarası" />
        </FormField>

        <FormField label="Vergi Dairesi" error={errors.taxOffice?.message}>
          <Input {...register('taxOffice')} placeholder="Vergi dairesi" />
        </FormField>

        <FormField label="Telefon" error={errors.phone?.message}>
          <Input {...register('phone')} placeholder="05XX XXX XX XX" />
        </FormField>

        <FormField label="E-posta" error={errors.email?.message}>
          <Input {...register('email')} placeholder="ornek@email.com" type="email" />
        </FormField>

        <FormField label="Web Sitesi" error={errors.website?.message}>
          <Input {...register('website')} placeholder="www.ornek.com" />
        </FormField>
      </div>

      <FormField label="Notlar" error={errors.notes?.message}>
        <textarea
          {...register('notes')}
          placeholder="Tedarikçi hakkında notlar..."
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
