import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { QuantityInput } from '../../../components/form/QuantityInput';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useStoreRequest, useApproveStoreRequest, useRejectStoreRequest } from '../hooks/useTransfer';
import type { ApproveStoreRequestItem } from '../types/transfer';

const PRIORITY_COLORS: Record<string, string> = {
  normal: 'bg-gray-100 text-gray-700',
  urgent: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

const PRIORITY_LABELS: Record<string, string> = {
  normal: 'Normal',
  urgent: 'Acil',
  critical: 'Kritik',
};

export default function StoreRequestApprovalPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: request, isLoading } = useStoreRequest(id!);
  const approveMutation = useApproveStoreRequest(id!);
  const rejectMutation = useRejectStoreRequest(id!);

  const [approvalItems, setApprovalItems] = useState<Record<string, number>>({});
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (!request) {
    return <div className="text-center text-muted-foreground">Talep bulunamadı</div>;
  }

  const getApprovedQty = (itemId: string, defaultQty: number) => {
    return approvalItems[itemId] ?? defaultQty;
  };

  const handleApprove = () => {
    const items: ApproveStoreRequestItem[] = request.items.map((item) => ({
      itemId: item.id,
      approvedQuantity: getApprovedQty(item.id, item.requestedQuantity),
    }));
    approveMutation.mutate({ items }, {
      onSuccess: () => navigate('/transfer/store-requests'),
    });
  };

  const handleReject = () => {
    rejectMutation.mutate(rejectReason, {
      onSuccess: () => navigate('/transfer/store-requests'),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Talep Onay — ${request.number}`}
        description={`${request.store.name} mağazasından gelen talep`}
        backTo="/transfer/store-requests"
      />

      {/* Talep Bilgileri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            Talep Bilgileri
            <Badge className={PRIORITY_COLORS[request.priority]}>
              {PRIORITY_LABELS[request.priority]}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
            <div>
              <span className="font-medium text-muted-foreground">Mağaza:</span>{' '}
              {request.store.name}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Talep Eden:</span>{' '}
              {request.requestedBy.fullName}
            </div>
            {request.note && (
              <div>
                <span className="font-medium text-muted-foreground">Not:</span>{' '}
                {request.note}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Kalem Bazlı Onay */}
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
                  <th className="px-4 py-3 text-right font-medium">Talep Edilen</th>
                  <th className="px-4 py-3 text-center font-medium">Onay Miktarı</th>
                </tr>
              </thead>
              <tbody>
                {request.items.map((item) => (
                  <tr key={item.id} className="border-b last:border-b-0">
                    <td className="px-4 py-3 font-medium">{item.productName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.sku}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.unit}</td>
                    <td className="px-4 py-3 text-right">{item.requestedQuantity}</td>
                    <td className="px-4 py-3">
                      <QuantityInput
                        value={getApprovedQty(item.id, item.requestedQuantity)}
                        onChange={(v) =>
                          setApprovalItems((prev) => ({ ...prev, [item.id]: v ?? 0 }))
                        }
                        min={0}
                        max={item.requestedQuantity}
                        step={1}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Aksiyonlar */}
      <div className="flex items-center justify-end gap-3">
        <Button
          variant="outline"
          className="text-red-600 hover:text-red-700"
          onClick={() => setShowRejectDialog(true)}
          disabled={approveMutation.isPending}
        >
          <X className="mr-2 h-4 w-4" />
          Reddet
        </Button>
        <Button onClick={handleApprove} disabled={approveMutation.isPending}>
          <Check className="mr-2 h-4 w-4" />
          {approveMutation.isPending ? 'Onaylanıyor...' : 'Onayla'}
        </Button>
      </div>

      {/* Ret Dialog */}
      <ConfirmDialog
        open={showRejectDialog}
        onOpenChange={setShowRejectDialog}
        title="Talebi Reddet"
        description="Bu talebi reddetmek istediğinize emin misiniz?"
        confirmLabel="Reddet"
        variant="destructive"
        onConfirm={handleReject}
        isLoading={rejectMutation.isPending}
      />
    </div>
  );
}
