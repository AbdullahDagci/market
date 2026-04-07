import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { FormField } from '../../../components/form/FormField';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useCreateAddress, useUpdateAddress, useDeleteAddress } from '../hooks/useSuppliers';
import type { SupplierAddressDto, CreateAddressRequest } from '../types/supplier';

const addressSchema = z.object({
  title: z.string().min(1, 'Başlık zorunludur'),
  addressLine: z.string().min(1, 'Adres zorunludur'),
  city: z.string().min(1, 'İl zorunludur'),
  district: z.string().min(1, 'İlçe zorunludur'),
  postalCode: z.string().optional().or(z.literal('')),
  isDefault: z.boolean(),
});

type AddressFormValues = z.infer<typeof addressSchema>;

interface AddressManagerProps {
  supplierId: string;
  addresses: SupplierAddressDto[];
}

export function AddressManager({ supplierId, addresses }: AddressManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const createMutation = useCreateAddress(supplierId);
  const updateMutation = useUpdateAddress(supplierId);
  const deleteMutation = useDeleteAddress(supplierId);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { title: '', addressLine: '', city: '', district: '', postalCode: '', isDefault: false },
  });

  const openCreate = () => {
    reset({ title: '', addressLine: '', city: '', district: '', postalCode: '', isDefault: false });
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (address: SupplierAddressDto) => {
    reset({
      title: address.title,
      addressLine: address.addressLine,
      city: address.city,
      district: address.district,
      postalCode: address.postalCode ?? '',
      isDefault: address.isDefault,
    });
    setEditingId(address.id);
    setShowForm(true);
  };

  const onSubmit = (values: AddressFormValues) => {
    const data: CreateAddressRequest = {
      title: values.title,
      addressLine: values.addressLine,
      city: values.city,
      district: values.district,
      postalCode: values.postalCode || undefined,
      isDefault: values.isDefault,
    };

    if (editingId) {
      updateMutation.mutate(
        { addressId: editingId, data },
        { onSuccess: () => { setShowForm(false); setEditingId(null); } }
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => { setShowForm(false); },
      });
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate(deleteId, {
      onSuccess: () => setDeleteId(null),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Adresler</h3>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Adres Ekle
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField label="Başlık" required error={errors.title?.message}>
                  <Input {...register('title')} placeholder="Ör. Merkez Ofis" />
                </FormField>
                <FormField label="Posta Kodu" error={errors.postalCode?.message}>
                  <Input {...register('postalCode')} placeholder="34000" />
                </FormField>
                <FormField label="İl" required error={errors.city?.message}>
                  <Input {...register('city')} placeholder="İl" />
                </FormField>
                <FormField label="İlçe" required error={errors.district?.message}>
                  <Input {...register('district')} placeholder="İlçe" />
                </FormField>
              </div>
              <FormField label="Adres" required error={errors.addressLine?.message}>
                <textarea
                  {...register('addressLine')}
                  placeholder="Açık adres"
                  rows={2}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </FormField>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  {...register('isDefault')}
                  className="rounded border-gray-300"
                  onChange={(e) => setValue('isDefault', e.target.checked)}
                />
                Varsayılan adres
              </label>
              <div className="flex items-center gap-2">
                <Button type="submit" size="sm" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingId ? 'Güncelle' : 'Ekle'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => { setShowForm(false); setEditingId(null); }}
                >
                  İptal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {addresses.length === 0 && !showForm && (
        <p className="text-sm text-muted-foreground">Henüz adres eklenmemiş.</p>
      )}

      <div className="space-y-2">
        {addresses.map((address) => (
          <Card key={address.id}>
            <CardContent className="flex items-center justify-between py-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{address.title}</span>
                  {address.isDefault && (
                    <Badge variant="secondary" className="text-xs">Varsayılan</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {address.addressLine}
                </p>
                <p className="text-sm text-muted-foreground">
                  {address.district} / {address.city}
                  {address.postalCode && ` - ${address.postalCode}`}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(address)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setDeleteId(address.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Adresi Sil"
        description="Bu adresi silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
