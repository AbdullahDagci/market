import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { FormField, CurrencyInput, SearchableSelect } from '../../../components/form';
import { useCreateManualTransaction } from '../hooks/useFinance';
import { TransactionType } from '../types/finance';

const transactionTypeOptions = [
  { value: String(TransactionType.Debit), label: 'Borç' },
  { value: String(TransactionType.Credit), label: 'Alacak' },
];

const schema = z.object({
  transactionType: z.string({ error: 'İşlem türü zorunludur' }),
  amount: z.number({ error: 'Tutar zorunludur' }).positive('Tutar sıfırdan büyük olmalıdır'),
  description: z.string().min(1, 'Açıklama zorunludur'),
  documentReference: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface ManualTransactionFormProps {
  open: boolean;
  onClose: () => void;
  currentAccountId: string;
}

export default function ManualTransactionForm({ open, onClose, currentAccountId }: ManualTransactionFormProps) {
  const createMutation = useCreateManualTransaction();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      transactionType: undefined,
      amount: undefined,
      description: '',
      documentReference: '',
    },
  });

  const onSubmit = (values: FormValues) => {
    createMutation.mutate(
      {
        currentAccountId,
        transactionType: Number(values.transactionType) as TransactionType,
        amount: values.amount,
        description: values.description,
        documentReference: values.documentReference || undefined,
      },
      {
        onSuccess: () => {
          reset();
          onClose();
        },
      }
    );
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manuel İşlem Ekle</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="İşlem Türü" required error={errors.transactionType?.message}>
            <Controller
              name="transactionType"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  options={transactionTypeOptions}
                  value={transactionTypeOptions.find((o) => o.value === field.value) ?? null}
                  onChange={(option) => field.onChange(option?.value ?? undefined)}
                  placeholder="İşlem türü seçiniz..."
                  isClearable={false}
                />
              )}
            />
          </FormField>

          <FormField label="Tutar" required error={errors.amount?.message}>
            <Controller
              name="amount"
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

          <FormField label="Açıklama" required error={errors.description?.message}>
            <Input
              {...register('description')}
              placeholder="İşlem açıklaması"
            />
          </FormField>

          <FormField label="Belge Referansı" error={errors.documentReference?.message}>
            <Input
              {...register('documentReference')}
              placeholder="Belge numarası veya referans"
            />
          </FormField>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              İptal
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
