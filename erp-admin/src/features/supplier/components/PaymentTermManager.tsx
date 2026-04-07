import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2, Clock } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { FormField } from '../../../components/form/FormField';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useCreatePaymentTerm, useUpdatePaymentTerm, useDeletePaymentTerm } from '../hooks/useSuppliers';
import type { SupplierPaymentTermDto, CreatePaymentTermRequest } from '../types/supplier';

const paymentTermSchema = z.object({
  dayCount: z.number().min(0, 'Gün sayısı 0 veya daha büyük olmalıdır'),
  description: z.string().optional().or(z.literal('')),
  isDefault: z.boolean(),
});

type PaymentTermFormValues = z.infer<typeof paymentTermSchema>;

interface PaymentTermManagerProps {
  supplierId: string;
  paymentTerms: SupplierPaymentTermDto[];
}

export function PaymentTermManager({ supplierId, paymentTerms }: PaymentTermManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const createMutation = useCreatePaymentTerm(supplierId);
  const updateMutation = useUpdatePaymentTerm(supplierId);
  const deleteMutation = useDeletePaymentTerm(supplierId);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<PaymentTermFormValues>({
    resolver: zodResolver(paymentTermSchema),
    defaultValues: { dayCount: 0, description: '', isDefault: false },
  });

  const openCreate = () => {
    reset({ dayCount: 0, description: '', isDefault: false });
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (term: SupplierPaymentTermDto) => {
    reset({
      dayCount: term.dayCount,
      description: term.description ?? '',
      isDefault: term.isDefault,
    });
    setEditingId(term.id);
    setShowForm(true);
  };

  const onSubmit = (values: PaymentTermFormValues) => {
    const data: CreatePaymentTermRequest = {
      dayCount: values.dayCount,
      description: values.description || undefined,
      isDefault: values.isDefault,
    };

    if (editingId) {
      updateMutation.mutate(
        { termId: editingId, data },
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
        <h3 className="text-lg font-medium">Ödeme Koşulları</h3>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Koşul Ekle
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField label="Gün Sayısı" required error={errors.dayCount?.message}>
                  <Input
                    {...register('dayCount', { valueAsNumber: true })}
                    type="number"
                    min={0}
                    placeholder="Ör. 30"
                  />
                </FormField>
                <FormField label="Açıklama" error={errors.description?.message}>
                  <Input {...register('description')} placeholder="Ör. 30 gün vadeli ödeme" />
                </FormField>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  {...register('isDefault')}
                  className="rounded border-gray-300"
                  onChange={(e) => setValue('isDefault', e.target.checked)}
                />
                Varsayılan ödeme koşulu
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

      {paymentTerms.length === 0 && !showForm && (
        <p className="text-sm text-muted-foreground">Henüz ödeme koşulu eklenmemiş.</p>
      )}

      <div className="space-y-2">
        {paymentTerms.map((term) => (
          <Card key={term.id}>
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{term.dayCount} gün</span>
                    {term.isDefault && (
                      <Badge variant="secondary" className="text-xs">Varsayılan</Badge>
                    )}
                  </div>
                  {term.description && (
                    <p className="text-sm text-muted-foreground">{term.description}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(term)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setDeleteId(term.id)}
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
        title="Ödeme Koşulunu Sil"
        description="Bu ödeme koşulunu silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
