import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { Input } from '../../../components/ui/input';
import type { CardTransferRequest } from '../types/card';

const cardTransferSchema = z.object({
  targetCardId: z.string().min(1, 'Hedef kart numarası zorunludur'),
  amount: z.number().min(0.01, 'Tutar en az 0,01 olmalıdır'),
});

type CardTransferFormValues = z.infer<typeof cardTransferSchema>;

interface CardTransferFormProps {
  sourceCardNumber: string;
  sourceBalance: number;
  onSubmit: (data: CardTransferRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function CardTransferForm({
  sourceCardNumber,
  sourceBalance,
  onSubmit,
  onCancel,
  isLoading,
}: CardTransferFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<CardTransferFormValues>({
    resolver: zodResolver(cardTransferSchema),
    defaultValues: {
      targetCardId: '',
      amount: undefined,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FormField label="Kaynak Kart">
        <Input value={sourceCardNumber} disabled />
        <p className="mt-1 text-sm text-muted-foreground">
          Mevcut bakiye: ₺{sourceBalance.toFixed(2).replace('.', ',')}
        </p>
      </FormField>

      <FormField label="Hedef Kart Numarası" required error={errors.targetCardId?.message}>
        <Input
          {...register('targetCardId')}
          placeholder="Hedef kart numarasını giriniz"
        />
      </FormField>

      <FormField label="Transfer Tutarı" required error={errors.amount?.message}>
        <Controller
          name="amount"
          control={control}
          render={({ field }) => (
            <CurrencyInput
              value={field.value}
              onChange={(val) => field.onChange(val ?? 0)}
              placeholder="0,00"
              min={0.01}
              max={sourceBalance}
            />
          )}
        />
      </FormField>

      <FormActions
        onSave={handleSubmit(onSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
        saveLabel="Transfer Et"
      />
    </form>
  );
}
