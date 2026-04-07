import { useEffect, useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { UnsavedChangesGuard } from '../../../components/form/UnsavedChangesGuard';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { SearchableSelect, type SelectOption } from '../../../components/form/SearchableSelect';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';
import type { CreateDelegationRequest } from '../types/delegation';

const delegationSchema = z
  .object({
    delegateUserId: z.string().min(1, 'Vekil kullanıcı seçimi zorunludur'),
    roleIds: z.array(z.string()).min(1, 'En az bir rol seçilmelidir'),
    startDate: z.string().min(1, 'Başlangıç tarihi zorunludur'),
    endDate: z.string().min(1, 'Bitiş tarihi zorunludur'),
    reason: z
      .string()
      .min(1, 'Vekalet nedeni zorunludur')
      .max(500, 'Vekalet nedeni en fazla 500 karakter olabilir'),
  })
  .refine((data) => new Date(data.endDate) > new Date(data.startDate), {
    message: 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır',
    path: ['endDate'],
  });

type DelegationFormValues = z.infer<typeof delegationSchema>;

interface DelegationFormProps {
  onSubmit: (data: CreateDelegationRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function DelegationForm({ onSubmit, onCancel, isLoading }: DelegationFormProps) {
  const [roleOptions, setRoleOptions] = useState<SelectOption[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<DelegationFormValues>({
    resolver: zodResolver(delegationSchema),
    defaultValues: {
      delegateUserId: '',
      roleIds: [],
      startDate: '',
      endDate: '',
      reason: '',
    },
  });

  useEffect(() => {
    setRolesLoading(true);
    apiClient
      .get('/roles')
      .then((res) => {
        const options = toSelectOptions(res, 'id', 'name');
        setRoleOptions(options);
      })
      .finally(() => setRolesLoading(false));
  }, []);

  const loadUserOptions = useCallback(async (inputValue: string): Promise<SelectOption[]> => {
    const res = await apiClient.get('/users/lookup', {
      params: { search: inputValue },
    });
    return toSelectOptions(res, 'id', (item) => `${item.fullName ?? item.name} (${item.email})`);
  }, []);

  const handleFormSubmit = (values: DelegationFormValues) => {
    onSubmit({
      delegateUserId: values.delegateUserId,
      roleIds: values.roleIds,
      startDate: values.startDate,
      endDate: values.endDate,
      reason: values.reason,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <UnsavedChangesGuard isDirty={isDirty} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Vekil Kullanıcı" required error={errors.delegateUserId?.message}>
          <Controller
            name="delegateUserId"
            control={control}
            render={({ field }) => (
              <AsyncSelect
                loadOptions={loadUserOptions}
                value={
                  field.value
                    ? { value: field.value, label: field.value }
                    : null
                }
                onChange={(option) => field.onChange(option?.value ?? '')}
                placeholder="Kullanıcı aramak için yazın..."
                minInputLength={2}
              />
            )}
          />
        </FormField>

        <FormField label="Roller" required error={errors.roleIds?.message}>
          <Controller
            name="roleIds"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                options={roleOptions}
                isMulti
                isLoading={rolesLoading}
                value={roleOptions.filter((opt) =>
                  (field.value ?? []).includes(opt.value)
                )}
                onChange={(selected) => {
                  const values = Array.isArray(selected)
                    ? (selected as SelectOption[]).map((s) => s.value)
                    : [];
                  field.onChange(values);
                }}
                placeholder="Rol seçiniz..."
                noOptionsMessage="Rol bulunamadı"
              />
            )}
          />
        </FormField>

        <FormField label="Başlangıç Tarihi" required error={errors.startDate?.message}>
          <Input type="date" {...register('startDate')} />
        </FormField>

        <FormField label="Bitiş Tarihi" required error={errors.endDate?.message}>
          <Input type="date" {...register('endDate')} />
        </FormField>
      </div>

      <FormField label="Vekalet Nedeni" required error={errors.reason?.message}>
        <textarea
          {...register('reason')}
          placeholder="Vekalet verme nedeninizi açıklayınız..."
          rows={3}
          maxLength={500}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </FormField>

      <FormActions
        onSave={handleSubmit(handleFormSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
        saveLabel="Vekalet Oluştur"
      />
    </form>
  );
}
