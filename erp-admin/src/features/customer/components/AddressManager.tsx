import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { customerApi, customerKeys } from '../api/customerApi';
import { useCustomerAddresses } from '../hooks/useCustomers';
import type { CustomerAddressDto, CreateAddressRequest } from '../types/customer';

const addressSchema = z.object({
  title: z.string().min(1, 'Başlık zorunludur'),
  addressLine1: z.string().min(1, 'Adres satırı zorunludur'),
  addressLine2: z.string().optional().or(z.literal('')),
  city: z.string().min(1, 'İl zorunludur'),
  district: z.string().min(1, 'İlçe zorunludur'),
  postalCode: z.string().optional().or(z.literal('')),
  isDefault: z.boolean().optional(),
});

type AddressFormValues = z.infer<typeof addressSchema>;

interface AddressManagerProps {
  customerId: string;
}

export function AddressManager({ customerId }: AddressManagerProps) {
  const queryClient = useQueryClient();
  const { data: addresses = [], isLoading } = useCustomerAddresses(customerId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<CustomerAddressDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomerAddressDto | null>(null);

  const createMutation = useMutation({
    mutationFn: (data: CreateAddressRequest) => customerApi.createAddress(customerId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.addresses(customerId) });
      toast.success('Adres eklendi');
      handleCloseDialog();
    },
    onError: () => toast.error('Adres eklenemedi'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateAddressRequest }) =>
      customerApi.updateAddress(customerId, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.addresses(customerId) });
      toast.success('Adres güncellendi');
      handleCloseDialog();
    },
    onError: () => toast.error('Adres güncellenemedi'),
  });

  const deleteMutation = useMutation({
    mutationFn: (addressId: string) => customerApi.deleteAddress(customerId, addressId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.addresses(customerId) });
      toast.success('Adres silindi');
      setDeleteTarget(null);
    },
    onError: () => toast.error('Adres silinemedi'),
  });

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingAddress(null);
  };

  const handleEdit = (address: CustomerAddressDto) => {
    setEditingAddress(address);
    setDialogOpen(true);
  };

  const handleSubmit = (values: AddressFormValues) => {
    const data: CreateAddressRequest = {
      ...values,
      addressLine2: values.addressLine2 || undefined,
      postalCode: values.postalCode || undefined,
      isDefault: values.isDefault ?? false,
    };

    if (editingAddress) {
      updateMutation.mutate({ id: editingAddress.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isLoading) {
    return <div className="animate-pulse space-y-3">
      {[1, 2].map((i) => <div key={i} className="h-24 rounded-lg bg-muted" />)}
    </div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Adresler</h3>
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Adres Ekle
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="Henüz adres eklenmemiş"
          description="Müşteriye yeni bir adres ekleyebilirsiniz."
        />
      ) : (
        <div className="grid gap-3">
          {addresses.map((address) => (
            <div
              key={address.id}
              className="flex items-start justify-between rounded-lg border p-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{address.title}</span>
                  {address.isDefault && (
                    <Badge variant="secondary">Varsayılan</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {address.addressLine1}
                  {address.addressLine2 && `, ${address.addressLine2}`}
                </p>
                <p className="text-sm text-muted-foreground">
                  {address.district} / {address.city}
                  {address.postalCode && ` - ${address.postalCode}`}
                </p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(address)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(address)}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingAddress ? 'Adres Düzenle' : 'Yeni Adres'}
            </DialogTitle>
          </DialogHeader>
          <AddressForm
            defaultValues={editingAddress ?? undefined}
            onSubmit={handleSubmit}
            onCancel={handleCloseDialog}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Adresi Sil"
        description="Bu adresi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}

function AddressForm({
  defaultValues,
  onSubmit,
  onCancel,
  isLoading,
}: {
  defaultValues?: Partial<CustomerAddressDto>;
  onSubmit: (values: AddressFormValues) => void;
  onCancel: () => void;
  isLoading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      title: defaultValues?.title ?? '',
      addressLine1: defaultValues?.addressLine1 ?? '',
      addressLine2: defaultValues?.addressLine2 ?? '',
      city: defaultValues?.city ?? '',
      district: defaultValues?.district ?? '',
      postalCode: defaultValues?.postalCode ?? '',
      isDefault: defaultValues?.isDefault ?? false,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Başlık" required error={errors.title?.message}>
        <Input {...register('title')} placeholder="Ev, İş, vb." />
      </FormField>

      <FormField label="Adres Satırı 1" required error={errors.addressLine1?.message}>
        <Input {...register('addressLine1')} placeholder="Sokak, mahalle, bina no" />
      </FormField>

      <FormField label="Adres Satırı 2" error={errors.addressLine2?.message}>
        <Input {...register('addressLine2')} placeholder="Kat, daire no (opsiyonel)" />
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="İl" required error={errors.city?.message}>
          <Input {...register('city')} placeholder="İl" />
        </FormField>
        <FormField label="İlçe" required error={errors.district?.message}>
          <Input {...register('district')} placeholder="İlçe" />
        </FormField>
      </div>

      <FormField label="Posta Kodu" error={errors.postalCode?.message}>
        <Input {...register('postalCode')} placeholder="Posta kodu" />
      </FormField>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('isDefault')} className="rounded border-input" />
        Varsayılan adres olarak ayarla
      </label>

      <FormActions
        onSave={handleSubmit(onSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
      />
    </form>
  );
}
