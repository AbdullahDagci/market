import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, FileText, Trash2 } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { formatDateTime, formatQuantity } from '../../../lib/utils/formatters';
import { TemplateForm } from '../components/TemplateForm';
import {
  useTemplate,
  useUpdateTemplate,
  useDeleteTemplate,
  useCreateFromTemplate,
} from '../hooks/useRequisitionTemplates';

export default function TemplateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: template, isLoading } = useTemplate(id!);
  const updateMutation = useUpdateTemplate(id!);
  const deleteMutation = useDeleteTemplate();
  const createFromMutation = useCreateFromTemplate();

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (!template) {
    return <div className="text-center text-muted-foreground">Sablon bulunamadi</div>;
  }

  if (isEditing) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={`Sablon Duzenle — ${template.name}`}
          description="Sablon bilgilerini duzenleyin"
          backTo={`/transfer/templates/${id}`}
        />
        <Card>
          <CardContent className="pt-6">
            <TemplateForm
              defaultValues={{
                name: template.name,
                storeId: template.storeId ?? undefined,
                storeName: template.storeName ?? undefined,
                description: template.description ?? '',
                lines: template.lines.map((l) => ({
                  productId: l.productId,
                  productName: l.productName,
                  productVariantId: l.productVariantId ?? undefined,
                  variantName: l.variantName ?? undefined,
                  unitId: l.unitId,
                  unitName: l.unitName,
                  quantity: l.quantity,
                  sortOrder: l.sortOrder,
                })),
              }}
              onSubmit={(data) => {
                updateMutation.mutate(data as any, {
                  onSuccess: () => setIsEditing(false),
                });
              }}
              onCancel={() => setIsEditing(false)}
              isLoading={updateMutation.isPending}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Talep Sablonu — ${template.name}`}
        description={template.description ?? 'Sablon detaylari'}
        backTo="/transfer/templates"
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Duzenle
            </Button>
            <Button onClick={() => setShowCreateDialog(true)} disabled={createFromMutation.isPending}>
              <FileText className="mr-2 h-4 w-4" />
              {createFromMutation.isPending ? 'Olusturuluyor...' : 'Sablondan Siparis Olustur'}
            </Button>
            <Button
              variant="outline"
              className="text-red-600 hover:text-red-700"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Sil
            </Button>
          </div>
        }
      />

      {/* Sablon Bilgileri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            Sablon Bilgileri
            <Badge className={template.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
              {template.isActive ? 'Aktif' : 'Pasif'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
            <div>
              <span className="font-medium text-muted-foreground">Sablon Adi:</span>{' '}
              {template.name}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Magaza:</span>{' '}
              {template.storeName ?? 'Tum magazalar'}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Kullanim Sayisi:</span>{' '}
              {template.usageCount}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Olusturulma:</span>{' '}
              {formatDateTime(template.createdAt)}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Son Guncelleme:</span>{' '}
              {formatDateTime(template.updatedAt)}
            </div>
            {template.description && (
              <div className="md:col-span-3">
                <span className="font-medium text-muted-foreground">Aciklama:</span>{' '}
                {template.description}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Kalemler */}
      <Card>
        <CardHeader>
          <CardTitle>Kalemler ({template.lines.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium w-12">#</th>
                  <th className="px-4 py-3 text-left font-medium">Urun</th>
                  <th className="px-4 py-3 text-left font-medium">SKU</th>
                  <th className="px-4 py-3 text-left font-medium">Varyant</th>
                  <th className="px-4 py-3 text-left font-medium">Birim</th>
                  <th className="px-4 py-3 text-right font-medium">Miktar</th>
                </tr>
              </thead>
              <tbody>
                {template.lines
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((line, index) => (
                    <tr key={line.id} className="border-b last:border-b-0">
                      <td className="px-4 py-3 text-muted-foreground">{index + 1}</td>
                      <td className="px-4 py-3 font-medium">{line.productName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{line.sku}</td>
                      <td className="px-4 py-3 text-muted-foreground">{line.variantName ?? '-'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{line.unitName}</td>
                      <td className="px-4 py-3 text-right">{formatQuantity(line.quantity)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Sablondan Siparis Olustur Dialog */}
      <ConfirmDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        title="Sablondan Siparis Olustur"
        description="Bu sablondaki kalemlerle yeni bir magaza talebi olusturulacak. Devam etmek istiyor musunuz?"
        confirmLabel="Olustur"
        onConfirm={() =>
          createFromMutation.mutate(id!, {
            onSuccess: (data) => navigate(`/transfer/store-requests/${data.id}`),
          })
        }
        isLoading={createFromMutation.isPending}
      />

      {/* Silme Dialog */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Sablonu Sil"
        description="Bu sablonu silmek istediginize emin misiniz? Bu islem geri alinamaz."
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={() =>
          deleteMutation.mutate(id!, {
            onSuccess: () => navigate('/transfer/templates'),
          })
        }
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
