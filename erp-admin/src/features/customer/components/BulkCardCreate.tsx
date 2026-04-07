import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { Input } from '../../../components/ui/input';
import { cardCategoryApi } from '../api/cardCategoryApi';
import type { BulkCreateCardRequest } from '../types/card';
import type { SelectOption } from '../../../components/form/SearchableSelect';

const bulkCardSchema = z.object({
  categoryId: z.string().min(1, 'Kategori seçimi zorunludur'),
  count: z.number().min(1, 'En az 1 adet olmalıdır').max(1000, 'En fazla 1000 adet olabilir'),
});

type BulkCardFormValues = z.infer<typeof bulkCardSchema>;

interface BulkCardCreateProps {
  onSubmit: (data: BulkCreateCardRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function BulkCardCreate({ onSubmit, onCancel, isLoading }: BulkCardCreateProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<BulkCardFormValues>({
    resolver: zodResolver(bulkCardSchema),
    defaultValues: {
      categoryId: '',
      count: 10,
    },
  });

  const loadCategoryOptions = async (input: string): Promise<SelectOption[]> => {
    const categories = await cardCategoryApi.search(input);
    return categories.map((c) => ({ value: c.id, label: c.name }));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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

      <FormField label="Adet" required error={errors.count?.message}>
        <Input
          type="number"
          {...register('count', { valueAsNumber: true })}
          placeholder="Oluşturulacak kart adedi"
          min={1}
          max={1000}
        />
      </FormField>

      <FormActions
        onSave={handleSubmit(onSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
        saveLabel="Toplu Oluştur"
      />
    </form>
  );
}
