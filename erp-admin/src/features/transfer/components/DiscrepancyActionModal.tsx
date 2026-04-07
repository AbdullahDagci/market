import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';
import { FormField } from '../../../components/form/FormField';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import { Loader2 } from 'lucide-react';
import type { CreateDiscrepancyActionRequest, DiscrepancyActionType } from '../types/transfer';
import { discrepancyActionTypeMap } from '../types/transfer';

const actionSchema = z.object({
  actionType: z.string().min(1, 'Aksiyon tipi zorunludur'),
  description: z.string().min(1, 'Açıklama zorunludur'),
});

type FormValues = z.infer<typeof actionSchema>;

const actionTypeOptions: SelectOption[] = [
  { value: 'adjust_stock', label: 'Stok Düzeltme' },
  { value: 'create_claim', label: 'Hasar Talebi Oluştur' },
  { value: 'write_off', label: 'Fire Kaydet' },
  { value: 'recount', label: 'Yeniden Sayım' },
  { value: 'other', label: 'Diğer' },
];

interface DiscrepancyActionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateDiscrepancyActionRequest) => void;
  isLoading?: boolean;
  lineId: string;
}

export function DiscrepancyActionModal({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  lineId,
}: DiscrepancyActionModalProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(actionSchema),
    defaultValues: {
      actionType: '',
      description: '',
    },
  });

  const handleFormSubmit = (values: FormValues) => {
    onSubmit({
      lineId,
      actionType: discrepancyActionTypeMap[values.actionType] ?? 4,
      notes: values.description || undefined,
    });
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Aksiyon Ekle</DialogTitle>
          <DialogDescription>Tutarsızlık için aksiyon tanımlayın.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <FormField label="Aksiyon Tipi" required error={errors.actionType?.message}>
            <Controller
              name="actionType"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  options={actionTypeOptions}
                  value={actionTypeOptions.find((o) => o.value === field.value) ?? null}
                  onChange={(opt) => field.onChange(opt?.value ?? '')}
                  placeholder="Aksiyon tipi seçiniz"
                  isClearable={false}
                />
              )}
            />
          </FormField>

          <FormField label="Açıklama" required error={errors.description?.message}>
            <textarea
              {...register('description')}
              placeholder="Aksiyon açıklaması..."
              rows={3}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </FormField>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              İptal
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? 'Kaydediliyor...' : 'Kaydet'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
