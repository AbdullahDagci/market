// @ts-nocheck
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Edit, Truck } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { PageHeader } from '../../../components/common/PageHeader';
import { StatusTimeline } from '../../../components/common/StatusTimeline';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { formatCurrency } from '../../../lib/utils/formatters';
import {
  usePurchaseOrder,
  useApprovePurchaseOrder,
  useCancelPurchaseOrder,
} from '../hooks/useProcurement';

// Backend enum: Draft=0, Approved=1, PartiallyReceived=2, FullyReceived=3, Closed=4, Cancelled=5
const STATUS_MAP: Record<number, string> = {
  0: 'Taslak',
  1: 'Onaylandı',
  2: 'Kısmi Teslim',
  3: 'Tamamlandı',
  4: 'Kapatıldı',
  5: 'İptal',
};

const STATUS_COLORS: Record<number, string> = {
  0: 'bg-gray-100 text-gray-700 border-gray-200',
  1: 'bg-green-100 text-green-700 border-green-200',
  2: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  3: 'bg-green-100 text-green-700 border-green-200',
  4: 'bg-blue-100 text-blue-700 border-blue-200',
  5: 'bg-red-100 text-red-700 border-red-200',
};

const PRICE_SOURCE_COLORS: Record<number, string> = {
  0: 'bg-gray-100 text-gray-700',
  1: 'bg-blue-100 text-blue-700',
  2: 'bg-purple-100 text-purple-700',
};

const PRICE_SOURCE_MAP: Record<number, string> = {
  0: 'Manuel',
  1: 'Tekliften',
  2: 'Sözleşmeden',
};

export default function PurchaseOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: order, isLoading } = usePurchaseOrder(id!);
  const approveMutation = useApprovePurchaseOrder(id!);
  const cancelMutation = useCancelPurchaseOrder(id!);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  if (isLoading) return <PageSkeleton />;

  if (!order) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Sipariş bulunamadı.</p>
      </div>
    );
  }

  // Backend enum: Draft=0, Approved=1, PartiallyReceived=2, FullyReceived=3, Closed=4, Cancelled=5
  const status = Number(order.status);
  const isCancelled = status === 5;

  const timelineSteps = isCancelled
    ? [
        { label: 'Taslak', isActive: false, isCompleted: true },
        { label: 'İptal Edildi', isActive: true, isCompleted: false },
      ]
    : [
        { label: 'Taslak', isActive: status === 0, isCompleted: status > 0 },
        { label: 'Onaylandı', isActive: status === 1, isCompleted: status > 1 },
        { label: 'Kısmi Teslim', isActive: status === 2, isCompleted: status > 2 },
        { label: 'Tamamlandı', isActive: status === 3, isCompleted: status >= 3 },
      ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Sipariş ${order.orderNumber}`}
        description={order.supplierName}
        backTo="/purchasing/orders"
        actions={
          <div className="flex items-center gap-2">
            <Badge className={PRICE_SOURCE_COLORS[order.priceSource]}>
              {PRICE_SOURCE_MAP[order.priceSource]}
            </Badge>
            <Badge variant="outline" className={STATUS_COLORS[order.status]}>
              {STATUS_MAP[order.status]}
            </Badge>
            {order.status === 0 && (
              <Button variant="outline" size="sm" onClick={() => navigate(`/purchasing/orders/${id}/edit`)}>
                <Edit className="mr-1 h-4 w-4" />
                Düzenle
              </Button>
            )}
          </div>
        }
      />

      {/* Durum Timeline */}
      <Card>
        <CardContent className="pt-6">
          <StatusTimeline steps={timelineSteps} />
        </CardContent>
      </Card>

      {/* Bilgi kartı */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Sipariş No</p>
              <p className="font-medium">{order.orderNumber}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tedarikçi</p>
              <p className="font-medium">{order.supplierName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Beklenen Teslim</p>
              <p className="font-medium">{order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toLocaleDateString('tr-TR') : 'Belirtilmedi'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Hedef Depo</p>
              <p className="font-medium">{order.warehouseName ?? order.warehouseId}</p>
            </div>
            {order.notes && (
              <div>
                <p className="text-sm text-muted-foreground">Notlar</p>
                <p className="font-medium">{order.notes}</p>
              </div>
            )}
            {order.quotationResponseId && (
              <div>
                <p className="text-sm text-muted-foreground">Teklif Yanıtı</p>
                <p className="font-medium">{order.quotationResponseId}</p>
              </div>
            )}
            {order.purchaseContractId && (
              <div>
                <p className="text-sm text-muted-foreground">Sözleşme</p>
                <p className="font-medium">{order.purchaseContractId}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Kalemler tablosu */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="mb-4 text-sm font-medium">Kalemler ({order.lines?.length ?? 0})</h3>
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Ürün</th>
                  <th className="px-3 py-2 text-right font-medium">Sipariş</th>
                  <th className="px-3 py-2 text-right font-medium">Teslim Alınan</th>
                  <th className="px-3 py-2 text-right font-medium">Kalan</th>
                  <th className="px-3 py-2 text-right font-medium">Birim Fiyat</th>
                  <th className="px-3 py-2 text-right font-medium">KDV %</th>
                  <th className="px-3 py-2 text-right font-medium">Tutar</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {order.lines?.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 font-medium">{item.productName ?? 'Ürün bilgisi yok'}</td>
                    <td className="px-3 py-2 text-right">{item.orderedQuantity}</td>
                    <td className="px-3 py-2 text-right">{item.receivedQuantity}</td>
                    <td className="px-3 py-2 text-right font-medium">
                      {item.orderedQuantity - item.receivedQuantity}
                    </td>
                    <td className="px-3 py-2 text-right">{formatCurrency(item.unitPrice ?? 0)}</td>
                    <td className="px-3 py-2 text-right">%{item.vatRate ?? 0}</td>
                    <td className="px-3 py-2 text-right font-medium">{formatCurrency(item.lineTotal ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-muted/30">
                <tr className="font-bold">
                  <td className="px-3 py-2" colSpan={6}>Toplam</td>
                  <td className="px-3 py-2 text-right">{formatCurrency(order.totalAmount ?? 0)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Mal Kabul Geçmişi */}
      {order.goodsReceipts && order.goodsReceipts.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="mb-4 text-sm font-medium">Mal Kabul Geçmişi</h3>
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">GR No</th>
                    <th className="px-3 py-2 text-left font-medium">Tarih</th>
                    <th className="px-3 py-2 text-right font-medium">Kalem Sayısı</th>
                    <th className="px-3 py-2 w-20"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {order.goodsReceipts.map((gr) => (
                    <tr key={gr.id}>
                      <td className="px-3 py-2 font-medium">{gr.grNumber ?? gr.receiptNumber}</td>
                      <td className="px-3 py-2">{new Date(gr.createdAt).toLocaleDateString('tr-TR')}</td>
                      <td className="px-3 py-2 text-right">{gr.itemCount}</td>
                      <td className="px-3 py-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/purchasing/receiving/${gr.id}`)}
                        >
                          Görüntüle
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Aksiyonlar */}
      <div className="flex gap-2">
        {order.status === 0 && (
          <Button
            onClick={() => approveMutation.mutate()}
            disabled={approveMutation.isPending}
            className="bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            {approveMutation.isPending ? 'Onaylanıyor...' : 'Onayla'}
          </Button>
        )}
        {(status === 1 || status === 2) && (
          <Button
            onClick={() => navigate(`/purchasing/receiving/new?poId=${order.id}`)}
          >
            <Truck className="mr-2 h-4 w-4" />
            Mal Kabul Yap
          </Button>
        )}
        {order.status !== 'completed' && order.status !== 'cancelled' && (
          <Button variant="destructive" onClick={() => setCancelDialogOpen(true)}>
            <XCircle className="mr-2 h-4 w-4" />
            İptal Et
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        title="Siparişi İptal Et"
        description="Bu siparişi iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="İptal Et"
        variant="destructive"
        onConfirm={() => {
          cancelMutation.mutate(undefined, {
            onSuccess: () => setCancelDialogOpen(false),
          });
        }}
        isLoading={cancelMutation.isPending}
      />
    </div>
  );
}
