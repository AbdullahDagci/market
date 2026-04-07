import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Lock } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { DiscrepancyActionModal } from '../components/DiscrepancyActionModal';
import { formatDateTime, formatQuantity } from '../../../lib/utils/formatters';
import { useDiscrepancy, useAddDiscrepancyAction, useCloseDiscrepancy } from '../hooks/useTransfer';

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-red-100 text-red-700',
  investigating: 'bg-yellow-100 text-yellow-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-700',
};

const STATUS_LABELS: Record<string, string> = {
  open: 'Açık',
  investigating: 'İnceleniyor',
  resolved: 'Çözüldü',
  closed: 'Kapatıldı',
};

const TYPE_LABELS: Record<string, string> = {
  shortage: 'Eksik',
  surplus: 'Fazla',
  damage: 'Hasar',
};

const ACTION_TYPE_LABELS: Record<string, string> = {
  adjust_stock: 'Stok Düzeltme',
  create_claim: 'Hasar Talebi',
  write_off: 'Fire',
  recount: 'Yeniden Sayım',
  other: 'Diğer',
};

export default function DiscrepancyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: discrepancy, isLoading } = useDiscrepancy(id!);
  const addActionMutation = useAddDiscrepancyAction(id!);
  const closeMutation = useCloseDiscrepancy(id!);

  const [showActionModal, setShowActionModal] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [selectedLineId, setSelectedLineId] = useState<string>('');

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (!discrepancy) {
    return <div className="text-center text-muted-foreground">Tutarsızlık bulunamadı</div>;
  }

  const canAct = discrepancy.status !== 'closed';

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Tutarsızlık — ${discrepancy.number}`}
        description={`Transfer: ${discrepancy.transferOrderNumber}`}
        backTo="/transfer/discrepancies"
        actions={
          canAct && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  const firstItem = discrepancy?.items?.[0];
                  if (firstItem) {
                    setSelectedLineId(firstItem.id);
                    setShowActionModal(true);
                  }
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Aksiyon Ekle
              </Button>
              <Button variant="outline" className="text-red-600" onClick={() => setShowCloseDialog(true)}>
                <Lock className="mr-2 h-4 w-4" />
                Kapat
              </Button>
            </div>
          )
        }
      />

      {/* Bilgiler */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            Tutarsızlık Bilgileri
            <Badge className={STATUS_COLORS[discrepancy.status]}>
              {STATUS_LABELS[discrepancy.status]}
            </Badge>
            <Badge variant="outline">{TYPE_LABELS[discrepancy.type]}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
            <div>
              <span className="font-medium text-muted-foreground">Transfer No:</span>{' '}
              {discrepancy.transferOrderNumber}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Teslim No:</span>{' '}
              {discrepancy.receiptNumber}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Oluşturulma:</span>{' '}
              {formatDateTime(discrepancy.createdAt)}
            </div>
            {discrepancy.note && (
              <div className="md:col-span-3">
                <span className="font-medium text-muted-foreground">Not:</span>{' '}
                {discrepancy.note}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Kalemler */}
      <Card>
        <CardHeader>
          <CardTitle>Kalemler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">Ürün</th>
                  <th className="px-4 py-3 text-left font-medium">SKU</th>
                  <th className="px-4 py-3 text-right font-medium">Beklenen</th>
                  <th className="px-4 py-3 text-right font-medium">Gerçekleşen</th>
                  <th className="px-4 py-3 text-right font-medium">Fark</th>
                  {canAct && <th className="px-4 py-3 text-right font-medium">İşlem</th>}
                </tr>
              </thead>
              <tbody>
                {discrepancy.items.map((item) => (
                  <tr key={item.id} className="border-b last:border-b-0">
                    <td className="px-4 py-3 font-medium">{item.productName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.sku}</td>
                    <td className="px-4 py-3 text-right">{formatQuantity(item.expectedQuantity)}</td>
                    <td className="px-4 py-3 text-right">{formatQuantity(item.actualQuantity)}</td>
                    <td className={`px-4 py-3 text-right font-medium ${item.difference !== 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {item.difference > 0 ? `+${formatQuantity(item.difference)}` : formatQuantity(item.difference)}
                    </td>
                    {canAct && (
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setSelectedLineId(item.id);
                            setShowActionModal(true);
                          }}
                        >
                          <Plus className="mr-1 h-3 w-3" />
                          Aksiyon
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Fotoğraflar */}
      {discrepancy.photos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Fotoğraflar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {discrepancy.photos.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Tutarsızlık fotoğrafı ${i + 1}`}
                  className="h-40 w-full rounded-lg border object-cover"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Aksiyon Geçmişi */}
      <Card>
        <CardHeader>
          <CardTitle>Aksiyon Geçmişi</CardTitle>
        </CardHeader>
        <CardContent>
          {discrepancy.actions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Henüz aksiyon alınmamış.</p>
          ) : (
            <div className="space-y-3">
              {discrepancy.actions.map((action) => (
                <div key={action.id} className="rounded-lg border p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{ACTION_TYPE_LABELS[action.actionType] ?? action.actionType}</Badge>
                      <span className="font-medium">{action.performedBy.fullName}</span>
                    </div>
                    <span className="text-muted-foreground">{formatDateTime(action.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-muted-foreground">{action.description}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Aksiyon Modal */}
      <DiscrepancyActionModal
        open={showActionModal}
        onOpenChange={setShowActionModal}
        lineId={selectedLineId}
        onSubmit={(data) =>
          addActionMutation.mutate(data, {
            onSuccess: () => setShowActionModal(false),
          })
        }
        isLoading={addActionMutation.isPending}
      />

      {/* Kapatma Dialog */}
      <ConfirmDialog
        open={showCloseDialog}
        onOpenChange={setShowCloseDialog}
        title="Tutarsızlığı Kapat"
        description="Bu tutarsızlığı kapatmak istediğinize emin misiniz? Kapatılan tutarsızlıklara yeni aksiyon eklenemez."
        confirmLabel="Kapat"
        variant="destructive"
        onConfirm={() => closeMutation.mutate()}
        isLoading={closeMutation.isPending}
      />
    </div>
  );
}
