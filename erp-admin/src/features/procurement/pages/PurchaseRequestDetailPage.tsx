// @ts-nocheck
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, CheckCircle, XCircle, Edit } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { PageHeader } from '../../../components/common/PageHeader';
import { StatusTimeline } from '../../../components/common/StatusTimeline';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import {
  usePurchaseRequest,
  useSubmitPurchaseRequest,
  useApprovePurchaseRequest,
  useRejectPurchaseRequest,
} from '../hooks/useProcurement';

const STATUS_LABELS: Record<number, string> = {
  0: 'Taslak',
  1: 'Gönderildi',
  2: 'Onaylandı',
  3: 'Reddedildi',
};

const STATUS_COLORS: Record<number, string> = {
  0: 'bg-gray-100 text-gray-700 border-gray-200',
  1: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  2: 'bg-green-100 text-green-700 border-green-200',
  3: 'bg-red-100 text-red-700 border-red-200',
};

const PRIORITY_LABELS: Record<number, string> = {
  0: 'Düşük',
  1: 'Normal',
  2: 'Yüksek',
  3: 'Acil',
};

const PRIORITY_COLORS: Record<number, string> = {
  0: 'bg-gray-100 text-gray-700 border-gray-200',
  1: 'bg-blue-100 text-blue-700 border-blue-200',
  2: 'bg-orange-100 text-orange-700 border-orange-200',
  3: 'bg-red-100 text-red-700 border-red-200',
};

export default function PurchaseRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: request, isLoading } = usePurchaseRequest(id!);
  const submitMutation = useSubmitPurchaseRequest(id!);
  const approveMutation = useApprovePurchaseRequest(id!);
  const rejectMutation = useRejectPurchaseRequest(id!);

  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  if (isLoading) return <PageSkeleton />;

  if (!request) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Talep bulunamadı.</p>
      </div>
    );
  }

  const statusSteps = [
    { label: 'Taslak', isActive: request.status === 0, isCompleted: request.status !== 0 },
    {
      label: 'Beklemede',
      isActive: request.status === 1,
      isCompleted: request.status === 2 || request.status === 3,
    },
    {
      label: request.status === 3 ? 'Reddedildi' : 'Onaylandı',
      isActive: request.status === 2 || request.status === 3,
      isCompleted: request.status === 2 || request.status === 3,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Talep ${request.requestNumber}`}
        description={`Talep eden: ${request.requestedBy ?? '-'}`}
        backTo="/purchasing/requests"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={PRIORITY_COLORS[request.priority] ?? PRIORITY_COLORS[1]}>
              {PRIORITY_LABELS[request.priority] ?? 'Normal'}
            </Badge>
            <Badge variant="outline" className={STATUS_COLORS[request.status]}>
              {STATUS_LABELS[request.status]}
            </Badge>
            {request.status === 0 && (
              <Button variant="outline" size="sm" onClick={() => navigate(`/purchasing/requests/${id}/edit`)}>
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
          <StatusTimeline steps={statusSteps} />
        </CardContent>
      </Card>

      {/* Bilgi kartı */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Talep No</p>
              <p className="font-medium">{request.requestNumber}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Talep Eden</p>
              <p className="font-medium">{request.requestedBy ?? '-'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tarih</p>
              <p className="font-medium">{new Date(request.createdAt).toLocaleDateString('tr-TR')}</p>
            </div>
            {request.notes && (
              <div className="md:col-span-3">
                <p className="text-sm text-muted-foreground">Not</p>
                <p className="font-medium">{request.notes}</p>
              </div>
            )}
            {request.rejectionReason && (
              <div className="md:col-span-3">
                <p className="text-sm text-muted-foreground">Red Nedeni</p>
                <p className="font-medium text-red-600">{request.rejectionReason}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Kalemler tablosu */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="mb-4 text-sm font-medium">Kalemler ({request.lines?.length ?? 0})</h3>
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Ürün</th>
                  <th className="px-3 py-2 text-right font-medium">Miktar</th>
                  <th className="px-3 py-2 text-left font-medium">İstenen Tarih</th>
                  <th className="px-3 py-2 text-left font-medium">Açıklama</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {request.lines?.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 font-medium">{item.productName}</td>
                    <td className="px-3 py-2 text-right">{item.requestedQuantity}</td>
                    <td className="px-3 py-2">—</td>
                    <td className="px-3 py-2 text-muted-foreground">{item.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Durum Aksiyonları */}
      <div className="flex gap-2">
        {request.status === 0 && (
          <Button onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending}>
            <Send className="mr-2 h-4 w-4" />
            {submitMutation.isPending ? 'Gönderiliyor...' : 'Onaya Gönder'}
          </Button>
        )}
        {request.status === 1 && (
          <>
            <Button
              onClick={() => approveMutation.mutate()}
              disabled={approveMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              {approveMutation.isPending ? 'Onaylanıyor...' : 'Onayla'}
            </Button>
            <Button
              variant="destructive"
              onClick={() => setRejectDialogOpen(true)}
              disabled={rejectMutation.isPending}
            >
              <XCircle className="mr-2 h-4 w-4" />
              Reddet
            </Button>
          </>
        )}
      </div>

      {/* Reddet dialog */}
      {rejectDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg border bg-background p-6 shadow-lg">
            <h3 className="text-lg font-semibold">Talebi Reddet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Bu talebi reddetmek istediğinize emin misiniz?
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Red nedeni giriniz..."
              rows={3}
              className="mt-3 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => { setRejectDialogOpen(false); setRejectReason(''); }}>
                İptal
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  rejectMutation.mutate(rejectReason, {
                    onSuccess: () => {
                      setRejectDialogOpen(false);
                      setRejectReason('');
                    },
                  });
                }}
                disabled={rejectMutation.isPending}
              >
                {rejectMutation.isPending ? 'Reddediliyor...' : 'Reddet'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
