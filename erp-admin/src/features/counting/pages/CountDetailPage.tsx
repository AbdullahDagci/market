import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, CheckCircle, ClipboardCheck } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { QuantityInput } from '../../../components/form/QuantityInput';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { formatDateTime } from '../../../lib/utils/formatters';
import { useStockCount, useCompleteStockCount, useApproveStockCount } from '../hooks/useCounting';

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const STATUS_LABELS: Record<string, string> = {
  draft: 'Taslak',
  in_progress: 'Devam Ediyor',
  completed: 'Tamamlandı',
  approved: 'Onaylandı',
  cancelled: 'İptal',
};

const TYPE_LABELS: Record<string, string> = {
  full: 'Tam Sayım',
  partial: 'Kısmi Sayım',
  cycle: 'Döngüsel Sayım',
};

const TYPE_COLORS: Record<string, string> = {
  full: 'bg-blue-100 text-blue-700',
  partial: 'bg-purple-100 text-purple-700',
  cycle: 'bg-cyan-100 text-cyan-700',
};

export default function CountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: stockCount, isLoading } = useStockCount(id!);
  const completeMutation = useCompleteStockCount(id!);
  const approveMutation = useApproveStockCount(id!);

  const [countedQuantities, setCountedQuantities] = useState<Record<string, number | undefined>>({});
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);

  useEffect(() => {
    if (stockCount?.items) {
      const initial: Record<string, number | undefined> = {};
      stockCount.items.forEach((item) => {
        initial[item.id] = item.countedQuantity ?? undefined;
      });
      setCountedQuantities(initial);
    }
  }, [stockCount]);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (!stockCount) {
    return <div className="text-center text-muted-foreground">Sayım bulunamadı</div>;
  }

  const isEditable = stockCount.status === 'draft' || stockCount.status === 'in_progress';
  const canComplete = isEditable;
  const canApprove = stockCount.status === 'completed';
  const canEdit = stockCount.status === 'draft';

  const handleComplete = () => {
    const items = stockCount.items
      .filter((item) => countedQuantities[item.id] !== undefined)
      .map((item) => ({
        itemId: item.id,
        countedQuantity: countedQuantities[item.id]!,
      }));

    completeMutation.mutate({ items }, {
      onSuccess: () => setShowCompleteDialog(false),
    });
  };

  const handleApprove = () => {
    approveMutation.mutate(undefined, {
      onSuccess: () => setShowApproveDialog(false),
    });
  };

  const getDifference = (itemId: string, systemQty: number): number | null => {
    const counted = countedQuantities[itemId];
    if (counted === undefined) return null;
    return counted - systemQty;
  };

  const getDiffClassName = (diff: number | null): string => {
    if (diff === null) return 'text-muted-foreground';
    if (diff > 0) return 'text-green-600';
    if (diff < 0) return 'text-red-600';
    return 'text-gray-500';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Sayım Detayı — ${stockCount.number}`}
        backTo="/counting"
        actions={
          <div className="flex items-center gap-2">
            {canEdit && (
              <Button variant="outline" onClick={() => navigate(`/counting/${id}/edit`)}>
                <Pencil className="mr-2 h-4 w-4" />
                Düzenle
              </Button>
            )}
            {canApprove && (
              <Button onClick={() => setShowApproveDialog(true)}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Onayla
              </Button>
            )}
          </div>
        }
      />

      {/* Sayım Bilgileri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            Sayım Bilgileri
            <Badge className={STATUS_COLORS[stockCount.status]}>
              {STATUS_LABELS[stockCount.status]}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
            <div>
              <span className="font-medium text-muted-foreground">Sayım No:</span>{' '}
              {stockCount.number}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Lokasyon:</span>{' '}
              {stockCount.locationId}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Sayım Tipi:</span>{' '}
              <Badge className={TYPE_COLORS[stockCount.type]}>
                {TYPE_LABELS[stockCount.type]}
              </Badge>
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Oluşturma Tarihi:</span>{' '}
              {formatDateTime(stockCount.createdAt)}
            </div>
            {stockCount.completedAt && (
              <div>
                <span className="font-medium text-muted-foreground">Tamamlanma Tarihi:</span>{' '}
                {formatDateTime(stockCount.completedAt)}
              </div>
            )}
            {stockCount.approvedAt && (
              <div>
                <span className="font-medium text-muted-foreground">Onay Tarihi:</span>{' '}
                {formatDateTime(stockCount.approvedAt)}
              </div>
            )}
            {stockCount.note && (
              <div className="md:col-span-3">
                <span className="font-medium text-muted-foreground">Notlar:</span>{' '}
                {stockCount.note}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Sayım Kalemleri */}
      <Card>
        <CardHeader>
          <CardTitle>Sayım Kalemleri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">Ürün</th>
                  <th className="px-4 py-3 text-left font-medium">Birim</th>
                  <th className="px-4 py-3 text-right font-medium">Sistem Miktarı</th>
                  <th className="px-4 py-3 text-right font-medium">Sayılan Miktar</th>
                  <th className="px-4 py-3 text-right font-medium">Fark</th>
                </tr>
              </thead>
              <tbody>
                {stockCount.items.map((item) => {
                  const diff = getDifference(item.id, item.systemQuantity);
                  return (
                    <tr key={item.id} className="border-b last:border-b-0">
                      <td className="px-4 py-3">
                        <div className="font-medium">{item.productName}</div>
                        <div className="text-xs text-muted-foreground">{item.productSku}</div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{item.unit}</td>
                      <td className="px-4 py-3 text-right">{item.systemQuantity}</td>
                      <td className="px-4 py-3 text-right">
                        {isEditable ? (
                          <div className="ml-auto w-32">
                            <QuantityInput
                              value={countedQuantities[item.id]}
                              onChange={(val) =>
                                setCountedQuantities((prev) => ({
                                  ...prev,
                                  [item.id]: val,
                                }))
                              }
                              min={0}
                              decimalScale={2}
                            />
                          </div>
                        ) : (
                          <span>{item.countedQuantity ?? '—'}</span>
                        )}
                      </td>
                      <td className={`px-4 py-3 text-right font-medium ${getDiffClassName(diff)}`}>
                        {diff !== null ? (diff > 0 ? `+${diff}` : diff) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {canComplete && (
            <div className="mt-4 flex justify-end">
              <Button onClick={() => setShowCompleteDialog(true)}>
                <ClipboardCheck className="mr-2 h-4 w-4" />
                Tamamla
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={showCompleteDialog}
        onOpenChange={setShowCompleteDialog}
        title="Sayımı Tamamla"
        description="Bu sayımı tamamlamak istediğinize emin misiniz? Tamamlandıktan sonra sayılan miktarlar değiştirilemez."
        confirmLabel="Tamamla"
        onConfirm={handleComplete}
        isLoading={completeMutation.isPending}
      />

      <ConfirmDialog
        open={showApproveDialog}
        onOpenChange={setShowApproveDialog}
        title="Sayımı Onayla"
        description="Bu sayımı onaylamak istediğinize emin misiniz? Onaylanan sayım stok miktarlarını güncelleyecektir."
        confirmLabel="Onayla"
        onConfirm={handleApprove}
        isLoading={approveMutation.isPending}
      />
    </div>
  );
}
