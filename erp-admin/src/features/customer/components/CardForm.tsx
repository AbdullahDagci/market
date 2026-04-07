import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { cardCategoryApi } from '../api/cardCategoryApi';
import { customerApi } from '../api/customerApi';
import type { CreateCardRequest } from '../types/card';
import type { SelectOption } from '../../../components/form/SearchableSelect';

const cardSchema = z.object({
  cardNumber: z.string().min(1, 'Kart numarası zorunludur'),
  categoryId: z.string().min(1, 'Kategori seçimi zorunludur'),
  customerId: z.string().optional(),
  initialBalance: z.number().min(0, 'Bakiye negatif olamaz').optional(),
});

type CardFormValues = z.infer<typeof cardSchema>;

interface CardFormProps {
  onSubmit: (data: CreateCardRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function CardForm({ onSubmit, onCancel, isLoading }: CardFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<CardFormValues>({
    resolver: zodResolver(cardSchema),
    defaultValues: {
      cardNumber: '',
      categoryId: '',
      customerId: undefined,
      initialBalance: undefined,
    },
  });

  const loadCategoryOptions = async (input: string): Promise<SelectOption[]> => {
    const categories = await cardCategoryApi.search(input);
    return categories.map((c) => ({ value: c.id, label: c.name }));
  };

  const loadCustomerOptions = async (input: string): Promise<SelectOption[]> => {
    const customers = await customerApi.search(input);
    return customers.map((c) => ({ value: c.id, label: `${c.name} (${c.phone})` }));
  };

  const handleFormSubmit = (values: CardFormValues) => {
    onSubmit({
      cardNumber: values.cardNumber,
      categoryId: values.categoryId,
      customerId: values.customerId || undefined,
      initialBalance: values.initialBalance,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <FormField label="Kart Numarası" required error={errors.cardNumber?.message}>
        <Input {...register('cardNumber')} placeholder="CARD-001" />
      </FormField>

      <FormField label="Kart Kategorisi" required error={errors.categoryId?.message}>
        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <AsyncSelect
              loadOptions={loadCategoryOptions}
              value={field.value ? { value: field.value, label: '' } : null}
              onChange={(opt) => field.onChange(opt?.value ?? '')}
              placeholder="Kategori arayın..."
            />
          )}
        />
      </FormField>

      <FormField label="Müşteri (Opsiyonel)" error={errors.customerId?.message}>
        <Controller
          name="customerId"
          control={control}
          render={({ field }) => (
            <AsyncSelect
              loadOptions={loadCustomerOptions}
              value={field.value ? { value: field.value, label: '' } : null}
              onChange={(opt) => field.onChange(opt?.value ?? undefined)}
              placeholder="Müşteri arayın..."
            />
          )}
        />
      </FormField>

      <FormField label="İlk Bakiye" error={errors.initialBalance?.message}>
        <Controller
          name="initialBalance"
          control={control}
          render={({ field }) => (
            <CurrencyInput
              value={field.value}
              onChange={field.onChange}
              placeholder="0,00"
              min={0}
            />
          )}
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
