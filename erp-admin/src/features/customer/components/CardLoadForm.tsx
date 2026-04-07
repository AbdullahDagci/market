import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import type { CardLoadRequest } from '../types/card';

const cardLoadSchema = z.object({
  amount: z.number().min(0.01, 'Tutar en az 0,01 olmalıdır'),
  paymentMethod: z.string().min(1, 'Ödeme yöntemi seçimi zorunludur'),
});

type CardLoadFormValues = z.infer<typeof cardLoadSchema>;

const paymentMethodOptions = [
  { value: 'Cash', label: 'Nakit' },
  { value: 'CreditCard', label: 'Kredi Kartı' },
  { value: 'BankTransfer', label: 'Havale/EFT' },
];

interface CardLoadFormProps {
  onSubmit: (data: CardLoadRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function CardLoadForm({ onSubmit, onCancel, isLoading }: CardLoadFormProps) {
  const {
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<CardLoadFormValues>({
    resolver: zodResolver(cardLoadSchema),
    defaultValues: {
      amount: undefined,
      paymentMethod: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FormField label="Yüklenecek Tutar" required error={errors.amount?.message}>
        <Controller
          name="amount"
          control={control}
          render={({ field }) => (
            <CurrencyInput
              value={field.value}
              onChange={(val) => field.onChange(val ?? 0)}
              placeholder="0,00"
              min={0.01}
            />
          )}
        />
      </FormField>

      <FormField label="Ödeme Yöntemi" required error={errors.paymentMethod?.message}>
        <Controller
          name="paymentMethod"
          control={control}
          render={({ field }) => (
            <SearchableSelect
              options={paymentMethodOptions}
              value={paymentMethodOptions.find((o) => o.value === field.value) ?? null}
              onChange={(opt) => field.onChange(opt?.value ?? '')}
              placeholder="Ödeme yöntemi seçiniz"
              isClearable={false}
            />
          )}
        />
      </FormField>

      <FormActions
        onSave={handleSubmit(onSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
        saveLabel="Bakiye Yükle"
      />
    </form>
  );
}
