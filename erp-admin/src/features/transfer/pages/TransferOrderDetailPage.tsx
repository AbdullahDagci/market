import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, Truck, PackageCheck, Ban } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { StatusTimeline } from '../../../components/common/StatusTimeline';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { formatDateTime, formatQuantity } from '../../../lib/utils/formatters';
import { useTransferOrder, useApproveTransferOrder, useCancelTransferOrder } from '../hooks/useTransfer';
import { useState } from 'react';

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  approved: 'bg-green-100 text-green-700',
  picking: 'bg-blue-100 text-blue-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  partial_delivered: 'bg-orange-100 text-orange-700',
  delivered: 'bg-teal-100 text-teal-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const STATUS_LABELS: Record<string, string> = {
  draft: 'Taslak',
  approved: 'Onaylandı',
  picking: 'Toplama',
  shipped: 'Sevk Edildi',
  partial_delivered: 'Kısmi Teslim',
  delivered: 'Teslim Edildi',
  completed: 'Tamamlandı',
  cancelled: 'İptal',
};

const TYPE_LABELS: Record<string, string> = {
  store_request: 'Mağaza Talebi',
  manual: 'Manuel',
  rebalance: 'Dengeleme',
};

export default function TransferOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: order, isLoading } = useTransferOrder(id!);
  const approveMutation = useApproveTransferOrder(id!);
  const cancelMutation = useCancelTransferOrder(id!);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (!order) {
    return <div className="text-center text-muted-foreground">Transfer emri bulunamadı</div>;
  }

  const timelineSteps = order.timeline.map((t) => ({
    label: t.label,
    date: t.date ?? undefined,
    user: t.user ?? undefined,
    isActive: t.status === order.status,
    isCompleted: !!t.date,
  }));

  const canEdit = order.status === 'draft';
  const canApprove = order.status === 'draft';
  const canShip = order.status === 'approved' || order.status === 'picking';
  const canDeliver = order.status === 'shipped' || order.status === 'partial_delivered';
  const canCancel = order.status === 'draft' || order.status === 'approved';

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Transfer Emri — ${order.number}`}
        description={`${order.source.name} → ${order.destination.name}`}
        backTo="/transfer/orders"
        actions={
          <div className="flex items-center gap-2">
            {canEdit && (
              <Button variant="outline" onClick={() => navigate(`/transfer/orders/${id}/edit`)}>
                <Pencil className="mr-2 h-4 w-4" />
                Düzenle
              </Button>
            )}
            {canApprove && (
              <Button onClick={() => approveMutation.mutate()} disabled={approveMutation.isPending}>
                {approveMutation.isPending ? 'Onaylanıyor...' : 'Onayla'}
              </Button>
            )}
            {canShip && (
              <Button onClick={() => navigate(`/transfer/shipments/new?orderId=${id}`)}>
                <Truck className="mr-2 h-4 w-4" />
                Sevkiyat Oluştur
              </Button>
            )}
            {canDeliver && (
              <Button onClick={() => navigate(`/transfer/deliveries/new?orderId=${id}`)}>
                <PackageCheck className="mr-2 h-4 w-4" />
                Teslim Al
              </Button>
            )}
            {canCancel && (
              <Button variant="outline" className="text-red-600" onClick={() => setShowCancelDialog(true)}>
                <Ban className="mr-2 h-4 w-4" />
                İptal Et
              </Button>
            )}
          </div>
        }
      />

      {/* Durum Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Durum Akışı</CardTitle>
        </CardHeader>
        <CardContent>
          <StatusTimeline steps={timelineSteps} />
        </CardContent>
      </Card>

      {/* Emir Bilgileri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            Emir Bilgileri
            <Badge className={STATUS_COLORS[order.status]}>
              {STATUS_LABELS[order.status]}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
            <div>
              <span className="font-medium text-muted-foreground">Tip:</span>{' '}
              {TYPE_LABELS[order.type]}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Kaynak:</span>{' '}
              {order.source.name}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Hedef:</span>{' '}
              {order.destination.name}
            </div>
            {order.storeRequestNumber && (
              <div>
                <span className="font-medium text-muted-foreground">Mağaza Talebi:</span>{' '}
                {order.storeRequestNumber}
              </div>
            )}
            <div>
              <span className="font-medium text-muted-foreground">Oluşturulma:</span>{' '}
              {formatDateTime(order.createdAt)}
            </div>
            {order.note && (
              <div className="md:col-span-2">
                <span className="font-medium text-muted-foreground">Not:</span>{' '}
                {order.note}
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
                  <th className="px-4 py-3 text-left font-medium">Birim</th>
                  <th className="px-4 py-3 text-right font-medium">Emir Miktarı</th>
                  <th className="px-4 py-3 text-right font-medium">Sevk Edilen</th>
                  <th className="px-4 py-3 text-right font-medium">Teslim Edilen</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b last:border-b-0">
                    <td className="px-4 py-3 font-medium">{item.productName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.sku}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.unit}</td>
                    <td className="px-4 py-3 text-right">{formatQuantity(item.quantity)}</td>
                    <td className="px-4 py-3 text-right">{formatQuantity(item.shippedQuantity)}</td>
                    <td className="px-4 py-3 text-right">{formatQuantity(item.deliveredQuantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Sevkiyat Geçmişi */}
      {order.shipments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Sevkiyat Geçmişi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {order.shipments.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <div>
                    <span className="font-medium">{s.number}</span>
                    <span className="ml-2 text-muted-foreground">({s.itemCount} kalem)</span>
                    {s.vehiclePlate && (
                      <span className="ml-2 text-muted-foreground">— {s.vehiclePlate}</span>
                    )}
                  </div>
                  <span className="text-muted-foreground">{formatDateTime(s.createdAt)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Teslim Geçmişi */}
      {order.deliveries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Teslim Geçmişi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {order.deliveries.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <div>
                    <span className="font-medium">{d.number}</span>
                    <span className="ml-2 text-muted-foreground">({d.itemCount} kalem)</span>
                  </div>
                  <span className="text-muted-foreground">{formatDateTime(d.createdAt)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={showCancelDialog}
        onOpenChange={setShowCancelDialog}
        title="Transfer Emrini İptal Et"
        description="Bu transfer emrini iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="İptal Et"
        variant="destructive"
        onConfirm={() => cancelMutation.mutate()}
        isLoading={cancelMutation.isPending}
      />
    </div>
  );
}
