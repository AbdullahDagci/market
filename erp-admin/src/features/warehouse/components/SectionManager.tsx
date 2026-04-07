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
import { useCreateSection, useDeleteSection } from '../hooks/useStores';
import type { SectionDto, CreateSectionRequest } from '../types/store';

const sectionSchema = z.object({
  code: z.string().min(1, 'Kod zorunludur'),
  name: z.string().min(1, 'İsim zorunludur'),
});

interface SectionManagerProps {
  storeId: string;
  sections: SectionDto[];
}

export function SectionManager({ storeId, sections }: SectionManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SectionDto | null>(null);

  const createSection = useCreateSection(storeId);
  const deleteSection = useDeleteSection(storeId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSectionRequest>({
    resolver: zodResolver(sectionSchema),
    defaultValues: { code: '', name: '' },
  });

  const onSubmit = (data: CreateSectionRequest) => {
    createSection.mutate(data, {
      onSuccess: () => {
        reset();
        setShowForm(false);
      },
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteSection.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Bölümler</CardTitle>
        <Button size="sm" variant="outline" onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-1 h-4 w-4" />
          Bölüm Ekle
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-lg border p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="Bölüm Kodu" required error={errors.code?.message}>
                <Input {...register('code')} placeholder="Örn: B-01" />
              </FormField>
              <FormField label="Bölüm Adı" required error={errors.name?.message}>
                <Input {...register('name')} placeholder="Bölüm adı" />
              </FormField>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>
                İptal
              </Button>
              <Button type="submit" size="sm" disabled={createSection.isPending}>
                {createSection.isPending ? 'Ekleniyor...' : 'Ekle'}
              </Button>
            </div>
          </form>
        )}

        {sections.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Henüz bölüm eklenmemiş
          </p>
        ) : (
          <div className="space-y-2">
            {sections.map((section) => (
              <div
                key={section.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-medium">{section.code}</span>
                  <span className="text-sm">{section.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setDeleteTarget(section)}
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
        title="Bölümü Sil"
        description={`"${deleteTarget?.name}" bölümünü silmek istediğinize emin misiniz?`}
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteSection.isPending}
      />
    </Card>
  );
}
