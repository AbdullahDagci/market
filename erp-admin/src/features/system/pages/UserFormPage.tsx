import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { useUser, useCreateUser, useUpdateUser, useRoles } from '../hooks/useSystem';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';

const userSchema = z.object({
  fullName: z.string().min(1, 'Ad Soyad zorunludur'),
  email: z.string().email('Geçerli bir e-posta giriniz'),
  password: z.string().optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  isActive: z.boolean(),
});

type UserFormValues = z.infer<typeof userSchema>;

export default function UserFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: user, isLoading } = useUser(id ?? '');
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser(id ?? '');

  const { data: rolesData } = useRoles({ pageNumber: 1, pageSize: 100 });

  const roleOptions: SelectOption[] = useMemo(
    () => rolesData?.items?.map((r) => ({ value: r.id, label: r.name })) ?? [],
    [rolesData]
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    values: isEdit && user
      ? {
          fullName: user.fullName,
          email: user.email,
          password: '',
          phone: user.phone ?? '',
          isActive: user.isActive,
        }
      : {
          fullName: '',
          email: '',
          password: '',
          phone: '',
          isActive: true,
        },
  });

  // Multi-select states
  const [roleValues, setRoleValues] = useState<SelectOption[]>([]);
  const [storeValues, setStoreValues] = useState<SelectOption[]>([]);
  const [warehouseValues, setWarehouseValues] = useState<SelectOption[]>([]);

  // Sync from server data
  useEffect(() => {
    if (user) {
      setRoleValues(user.roles?.map((r) => ({ value: r.id, label: r.name })) ?? []);
      setStoreValues(user.storeScopes?.map((s) => ({ value: s.id, label: s.name })) ?? []);
      setWarehouseValues(user.warehouseScopes?.map((w) => ({ value: w.id, label: w.name })) ?? []);
    }
  }, [user]);

  if (isEdit && isLoading) return <PageSkeleton />;

  const loadStoreOptions = async (inputValue: string): Promise<SelectOption[]> => {
    const res = await apiClient.get('/stores', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  };

  const loadWarehouseOptions = async (inputValue: string): Promise<SelectOption[]> => {
    const res = await apiClient.get('/warehouses', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  };

  const onSubmit = (values: UserFormValues) => {
    const payload = {
      fullName: values.fullName,
      email: values.email,
      password: values.password || undefined,
      phone: values.phone || undefined,
      isActive: values.isActive,
      roleIds: roleValues.map((r) => r.value),
      storeScopeIds: storeValues.map((s) => s.value),
      warehouseScopeIds: warehouseValues.map((w) => w.value),
    };

    if (isEdit) {
      updateMutation.mutate(payload, {
        onSuccess: () => navigate('/system/users'),
      });
    } else {
      createMutation.mutate(payload as any, {
        onSuccess: () => navigate('/system/users'),
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı'}
        description={isEdit ? (user?.fullName ?? '') : 'Yeni kullanıcı oluşturun'}
        backTo="/system/users"
      />

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField label="Ad Soyad" required error={errors.fullName?.message}>
                <Input {...register('fullName')} placeholder="Ad Soyad" />
              </FormField>

              <FormField label="E-posta" required error={errors.email?.message}>
                <Input {...register('email')} type="email" placeholder="ornek@sirket.com" />
              </FormField>

              <FormField
                label="Şifre"
                required={!isEdit}
                error={errors.password?.message}
                description={isEdit ? 'Boş bırakırsanız şifre değişmez' : undefined}
              >
                <Input {...register('password')} type="password" placeholder="********" />
              </FormField>

              <FormField label="Telefon" error={errors.phone?.message}>
                <Input {...register('phone')} placeholder="0(5XX) XXX XX XX" />
              </FormField>

              <FormField label="Durum">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    {...register('isActive')}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <span className="text-sm">Aktif</span>
                </label>
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField label="Roller">
                <SearchableSelect
                  options={roleOptions}
                  value={roleValues as any}
                  onChange={(val: any) => setRoleValues(val ?? [])}
                  isMulti
                  placeholder="Rol seçiniz..."
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField label="Mağaza Yetkileri">
                <AsyncSelect
                  loadOptions={loadStoreOptions}
                  value={storeValues as any}
                  onChange={(val: any) => setStoreValues(val ?? [])}
                  isMulti
                  placeholder="Mağaza arayın..."
                />
              </FormField>

              <FormField label="Depo Yetkileri">
                <AsyncSelect
                  loadOptions={loadWarehouseOptions}
                  value={warehouseValues as any}
                  onChange={(val: any) => setWarehouseValues(val ?? [])}
                  isMulti
                  placeholder="Depo arayın..."
                />
              </FormField>
            </div>

            <FormActions
              onSave={handleSubmit(onSubmit)}
              onCancel={() => navigate('/system/users')}
              isLoading={isEdit ? updateMutation.isPending : createMutation.isPending}
              isDirty={isDirty}
            />
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
