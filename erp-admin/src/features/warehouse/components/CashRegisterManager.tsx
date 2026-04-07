import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { FormField } from '../../../components/form/FormField';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useCreateCashRegister, useDeleteCashRegister } from '../hooks/useStores';
import type { CashRegisterDto, CreateCashRegisterRequest } from '../types/store';

const cashRegisterSchema = z.object({
  code: z.string().min(1, 'Kod zorunludur'),
  name: z.string().min(1, 'İsim zorunludur'),
});

interface CashRegisterManagerProps {
  storeId: string;
  cashRegisters: CashRegisterDto[];
}

export function CashRegisterManager({ storeId, cashRegisters }: CashRegisterManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CashRegisterDto | null>(null);

  const createCashRegister = useCreateCashRegister(storeId);
  const deleteCashRegister = useDeleteCashRegister(storeId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateCashRegisterRequest>({
    resolver: zodResolver(cashRegisterSchema),
    defaultValues: { code: '', name: '' },
  });

  const onSubmit = (data: CreateCashRegisterRequest) => {
    createCashRegister.mutate(data, {
      onSuccess: () => {
        reset();
        setShowForm(false);
      },
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteCashRegister.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Kasalar</CardTitle>
        <Button size="sm" variant="outline" onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-1 h-4 w-4" />
          Kasa Ekle
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-lg border p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="Kasa Kodu" required error={errors.code?.message}>
                <Input {...register('code')} placeholder="Örn: K-01" />
              </FormField>
              <FormField label="Kasa Adı" required error={errors.name?.message}>
                <Input {...register('name')} placeholder="Kasa adı" />
              </FormField>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>
                İptal
              </Button>
              <Button type="submit" size="sm" disabled={createCashRegister.isPending}>
                {createCashRegister.isPending ? 'Ekleniyor...' : 'Ekle'}
              </Button>
            </div>
          </form>
        )}

        {cashRegisters.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Henüz kasa eklenmemiş
          </p>
        ) : (
          <div className="space-y-2">
            {cashRegisters.map((cr) => (
              <div
                key={cr.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-medium">{cr.code}</span>
                  <span className="text-sm">{cr.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setDeleteTarget(cr)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Kasayı Sil"
        description={`"${deleteTarget?.name}" kasasını silmek istediğinize emin misiniz?`}
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteCashRegister.isPending}
      />
    </Card>
  );
}
