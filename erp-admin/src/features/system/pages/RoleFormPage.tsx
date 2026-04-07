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
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { useRole, useCreateRole, useUpdateRole, usePermissions } from '../hooks/useSystem';
import type { PermissionDto, PermissionGroupDto } from '../types/system';

// ─── Module Groups ──────────────────────────────────────────────────
const MODULE_GROUPS: Record<string, string> = {
  Catalog: 'Katalog',
  Customer: 'Müşteriler',
  Supplier: 'Tedarikçiler',
  Store: 'Mağaza',
  Warehouse: 'Depo',
  Inventory: 'Stok',
  Procurement: 'Satın Alma',
  Sales: 'Satış',
  Pricing: 'Fiyatlandırma',
  Reporting: 'Raporlama',
  System: 'Sistem',
  Identity: 'Kimlik',
};

// ─── Schema ─────────────────────────────────────────────────────────
const roleSchema = z.object({
  name: z.string().min(1, 'Rol adı zorunludur'),
  description: z.string().optional().or(z.literal('')),
});

type RoleFormValues = z.infer<typeof roleSchema>;

// ─── Permission Matrix ──────────────────────────────────────────────
function PermissionMatrix({
  permissions,
  selectedIds,
  onChange,
}: {
  permissions: PermissionDto[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const grouped = useMemo(() => {
    const map = new Map<string, PermissionDto[]>();
    for (const perm of permissions) {
      const list = map.get(perm.module) ?? [];
      list.push(perm);
      map.set(perm.module, list);
    }
    return map;
  }, [permissions]);

  const togglePermission = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((pid) => pid !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const toggleModule = (module: string) => {
    const modulePerms = grouped.get(module) ?? [];
    const moduleIds = modulePerms.map((p) => p.id);
    const allSelected = moduleIds.every((mid) => selectedIds.includes(mid));
    if (allSelected) {
      onChange(selectedIds.filter((id) => !moduleIds.includes(id)));
    } else {
      const newIds = new Set([...selectedIds, ...moduleIds]);
      onChange(Array.from(newIds));
    }
  };

  // Sort modules by MODULE_GROUPS order
  const sortedModules = useMemo(() => {
    const order = Object.keys(MODULE_GROUPS);
    return Array.from(grouped.keys()).sort(
      (a, b) => (order.indexOf(a) === -1 ? 999 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 999 : order.indexOf(b))
    );
  }, [grouped]);

  return (
    <div className="space-y-6">
      {sortedModules.map((module) => {
        const modulePerms = grouped.get(module) ?? [];
        const moduleIds = modulePerms.map((p) => p.id);
        const allSelected = moduleIds.every((mid) => selectedIds.includes(mid));
        const someSelected = moduleIds.some((mid) => selectedIds.includes(mid));

        return (
          <div key={module} className="rounded-lg border p-4">
            <label className="flex items-center gap-2 mb-3">
              <input
                type="checkbox"
                checked={allSelected}
                ref={(el) => { if (el) el.indeterminate = someSelected && !allSelected; }}
                onChange={() => toggleModule(module)}
                className="h-4 w-4 rounded border-gray-300"
              />
              <span className="text-sm font-semibold">
                {MODULE_GROUPS[module] ?? module}
              </span>
            </label>
            <div className="ml-6 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {modulePerms.map((perm) => (
                <label key={perm.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(perm.id)}
                    onChange={() => togglePermission(perm.id)}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <span className="text-sm">{perm.name}</span>
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────
export default function RoleFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: role, isLoading } = useRole(id ?? '');
  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole(id ?? '');
  const { data: permissionGroups } = usePermissions();

  // Flatten grouped permissions into a flat array for the matrix
  const allPermissions = useMemo(() => {
    if (!permissionGroups) return [];
    return permissionGroups.flatMap((group: PermissionGroupDto) =>
      group.permissions.map((p) => ({ ...p, module: group.module }))
    );
  }, [permissionGroups]);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    values: isEdit && role
      ? {
          name: role.name,
          description: role.description ?? '',
        }
      : {
          name: '',
          description: '',
        },
  });

  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>([]);

  // Sync permissions from server — role.permissions is string[] of codes
  useEffect(() => {
    if (role && allPermissions.length > 0) {
      const codeToId = new Map(allPermissions.map((p) => [p.code, p.id]));
      const ids = (role.permissions ?? [])
        .map((code) => codeToId.get(code))
        .filter((id): id is string => !!id);
      setSelectedPermissionIds(ids);
    }
  }, [role, allPermissions]);

  if (isEdit && isLoading) return <PageSkeleton />;

  const onSubmit = (values: RoleFormValues) => {
    const payload = {
      name: values.name,
      description: values.description || undefined,
      permissionIds: selectedPermissionIds,
    };

    if (isEdit) {
      updateMutation.mutate(payload, {
        onSuccess: () => navigate('/system/roles'),
      });
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => navigate('/system/roles'),
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Rol Düzenle' : 'Yeni Rol'}
        description={isEdit ? role?.name ?? '' : 'Yeni rol oluşturun'}
        backTo="/system/roles"
      />

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField label="Rol Adı" required error={errors.name?.message}>
                <Input {...register('name')} placeholder="Rol adı" />
              </FormField>

              <FormField label="Açıklama" error={errors.description?.message}>
                <Input {...register('description')} placeholder="Rol açıklaması" />
              </FormField>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-semibold">İzinler</h3>
              {allPermissions.length > 0 ? (
                <PermissionMatrix
                  permissions={allPermissions}
                  selectedIds={selectedPermissionIds}
                  onChange={setSelectedPermissionIds}
                />
              ) : (
                <p className="text-sm text-muted-foreground">İzinler yükleniyor...</p>
              )}
            </div>

            <FormActions
              onSave={handleSubmit(onSubmit)}
              onCancel={() => navigate('/system/roles')}
              isLoading={isEdit ? updateMutation.isPending : createMutation.isPending}
              isDirty={isDirty}
            />
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
