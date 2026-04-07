import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { FormField } from '../../../components/form/FormField';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useCreateContact, useUpdateContact, useDeleteContact } from '../hooks/useSuppliers';
import type { SupplierContactDto, CreateContactRequest } from '../types/supplier';

const contactSchema = z.object({
  name: z.string().min(1, 'İsim zorunludur'),
  phone: z.string().optional().or(z.literal('')),
  email: z.string().email('Geçerli bir e-posta giriniz').optional().or(z.literal('')),
  title: z.string().optional().or(z.literal('')),
  isPrimary: z.boolean(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

interface ContactManagerProps {
  supplierId: string;
  contacts: SupplierContactDto[];
}

export function ContactManager({ supplierId, contacts }: ContactManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const createMutation = useCreateContact(supplierId);
  const updateMutation = useUpdateContact(supplierId);
  const deleteMutation = useDeleteContact(supplierId);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', phone: '', email: '', title: '', isPrimary: false },
  });

  const openCreate = () => {
    reset({ name: '', phone: '', email: '', title: '', isPrimary: false });
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (contact: SupplierContactDto) => {
    reset({
      name: contact.name,
      phone: contact.phone ?? '',
      email: contact.email ?? '',
      title: contact.title ?? '',
      isPrimary: contact.isPrimary,
    });
    setEditingId(contact.id);
    setShowForm(true);
  };

  const onSubmit = (values: ContactFormValues) => {
    const data: CreateContactRequest = {
      name: values.name,
      phone: values.phone || undefined,
      email: values.email || undefined,
      title: values.title || undefined,
      isPrimary: values.isPrimary,
    };

    if (editingId) {
      updateMutation.mutate(
        { contactId: editingId, data },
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
        <h3 className="text-lg font-medium">İletişim Kişileri</h3>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Kişi Ekle
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField label="Ad Soyad" required error={errors.name?.message}>
                  <Input {...register('name')} placeholder="Ad soyad" />
                </FormField>
                <FormField label="Ünvan" error={errors.title?.message}>
                  <Input {...register('title')} placeholder="Ünvan (ör. Satış Müdürü)" />
                </FormField>
                <FormField label="Telefon" error={errors.phone?.message}>
                  <Input {...register('phone')} placeholder="05XX XXX XX XX" />
                </FormField>
                <FormField label="E-posta" error={errors.email?.message}>
                  <Input {...register('email')} placeholder="ornek@email.com" type="email" />
                </FormField>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  {...register('isPrimary')}
                  className="rounded border-gray-300"
                  onChange={(e) => setValue('isPrimary', e.target.checked)}
                />
                Birincil iletişim kişisi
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

      {contacts.length === 0 && !showForm && (
        <p className="text-sm text-muted-foreground">Henüz iletişim kişisi eklenmemiş.</p>
      )}

      <div className="space-y-2">
        {contacts.map((contact) => (
          <Card key={contact.id}>
            <CardContent className="flex items-center justify-between py-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{contact.name}</span>
                  {contact.isPrimary && (
                    <Badge variant="secondary" className="text-xs">
                      <Star className="mr-1 h-3 w-3" />
                      Birincil
                    </Badge>
                  )}
                  {contact.title && (
                    <span className="text-sm text-muted-foreground">— {contact.title}</span>
                  )}
                </div>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  {contact.phone && <span>{contact.phone}</span>}
                  {contact.email && <span>{contact.email}</span>}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(contact)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setDeleteId(contact.id)}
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
        title="İletişim Kişisini Sil"
        description="Bu iletişim kişisini silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
