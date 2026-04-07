import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, Send, Check, X } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { formatDateTime, formatCurrency, formatQuantity } from '../../../lib/utils/formatters';
import {
  useWasteRecord,
  useSubmitWasteRecord,
  useApproveWasteRecord,
  useRejectWasteRecord,
} from '../hooks/useWaste';
import type { WasteReasonCode } from '../types/waste';

const STATUS_COLORS: Record<number, string> = {
  0: 'bg-gray-100 text-gray-700',
  1: 'bg-yellow-100 text-yellow-700',
  2: 'bg-green-100 text-green-700',
  3: 'bg-red-100 text-red-700',
};

const STATUS_LABELS: Record<number, string> = {
  0: 'Taslak',
  1: 'Onay Bekliyor',
  2: 'Onaylandı',
  3: 'Reddedildi',
};

const REASON_MAP: Record<WasteReasonCode, { label: string; bg: string; text: string }> = {
  expired: { label: 'Son Kullanma', bg: 'bg-orange-100', text: 'text-orange-700' },
  damaged: { label: 'Hasarlı', bg: 'bg-red-100', text: 'text-red-700' },
  spoiled: { label: 'Bozulmuş', bg: 'bg-yellow-100', text: 'text-yellow-700' },
  broken: { label: 'Kırık', bg: 'bg-purple-100', text: 'text-purple-700' },
  shrinkage: { label: 'Fire/Çekme', bg: 'bg-blue-100', text: 'text-blue-700' },
  quality_fail: { label: 'Kalite Hatası', bg: 'bg-pink-100', text: 'text-pink-700' },
  other: { label: 'Diğer', bg: 'bg-gray-100', text: 'text-gray-700' },
};

export default function WasteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: record, isLoading } = useWasteRecord(id!);
  const submitMutation = useSubmitWasteRecord(id!);
  const approveMutation = useApproveWasteRecord(id!);
  const rejectMutation = useRejectWasteRecord(id!);

  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const handleReject = () => {
    rejectMutation.mutate(rejectionReason);
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (!record) {
    return <div className="text-center text-muted-foreground">Fire kaydı bulunamadı</div>;
  }

  const isDraft = record.status === 0;
  const isPending = record.status === 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Fire Detayı — ${record.wasteNumber}`}
        description={record.locationName}
        backTo="/wastage"
        actions={
          <div className="flex items-center gap-2">
            {isDraft && (
              <>
                <Button variant="outline" onClick={() => navigate(`/wastage/${id}/edit`)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Düzenle
                </Button>
                <Button onClick={() => setShowSubmitDialog(true)}>
                  <Send className="mr-2 h-4 w-4" />
                  Gönder
                </Button>
              </>
            )}
            {isPending && (
              <>
                <Button onClick={() => setShowApproveDialog(true)}>
                  <Check className="mr-2 h-4 w-4" />
                  Onayla
                </Button>
                <Button
                  variant="outline"
                  className="text-red-600"
                  onClick={() => setShowRejectDialog(true)}
                >
                  <X className="mr-2 h-4 w-4" />
                  Reddet
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* Kayıt Bilgileri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            Kayıt Bilgileri
            <Badge className={STATUS_COLORS[record.status]}>
              {STATUS_LABELS[record.status]}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
            <div>
              <span className="font-medium text-muted-foreground">Kayıt No:</span>{' '}
              {record.wasteNumber}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Lokasyon:</span>{' '}
              {record.locationName}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Tarih:</span>{' '}
              {formatDateTime(record.wasteDate)}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Toplam Maliyet:</span>{' '}
              {formatCurrency(record.totalCost)}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Oluşturan:</span>{' '}
              {record.createdBy}
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Oluşturulma:</span>{' '}
              {formatDateTime(record.createdAt)}
            </div>
            {record.submittedAt && (
              <div>
                <span className="font-medium text-muted-foreground">Gönderim Tarihi:</span>{' '}
                {formatDateTime(record.submittedAt)}
              </div>
            )}
            {record.approvedAt && (
              <div>
                <span className="font-medium text-muted-foreground">Onay Tarihi:</span>{' '}
                {formatDateTime(record.approvedAt)}
              </div>
            )}
            {record.rejectedAt && (
              <div>
                <span className="font-medium text-muted-foreground">Red Tarihi:</span>{' '}
                {formatDateTime(record.rejectedAt)}
              </div>
            )}
            {record.rejectionReason && (
              <div className="md:col-span-3">
                <span className="font-medium text-muted-foreground">Red Sebebi:</span>{' '}
                <span className="text-red-600">{record.rejectionReason}</span>
              </div>
            )}
            {record.notes && (
              <div className="md:col-span-3">
                <span className="font-medium text-muted-foreground">Notlar:</span>{' '}
                {record.notes}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Kalemler */}
      <Card>
        <CardHeader>
          <CardTitle>Kalemler ({record.items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">Ürün</th>
                  <th className="px-4 py-3 text-right font-medium">Miktar</th>
                  <th className="px-4 py-3 text-left font-medium">Birim</th>
                  <th className="px-4 py-3 text-left font-medium">Sebep Kodu</th>
                  <th className="px-4 py-3 text-right font-medium">Birim Maliyet</th>
                  <th className="px-4 py-3 text-right font-medium">Toplam Maliyet</th>
                </tr>
              </thead>
              <tbody>
                {record.items.map((item) => {
                  const reason = REASON_MAP[item.reasonCode] ?? REASON_MAP.other;
                  return (
                    <tr key={item.id} className="border-b last:border-b-0">
                      <td className="px-4 py-3">
                        <div className="font-medium">{item.productName}</div>
                        <div className="text-xs text-muted-foreground">{item.productSku}</div>
                      </td>
                      <td className="px-4 py-3 text-right">{formatQuantity(item.quantity)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{item.unit}</td>
                      <td className="px-4 py-3">
                        <Badge className={`${reason.bg} ${reason.text}`}>{reason.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">{formatCurrency(item.unitCost)}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatCurrency(item.totalCost)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Fotoğraflar */}
      {record.photos?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Fotoğraflar ({record.photos.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {record.photos.map((photo) => (
                <a
                  key={photo.id}
                  href={photo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group overflow-hidden rounded-lg border"
                >
                  <img
                    src={photo.url}
                    alt={photo.filename}
                    className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                  />
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gönder Dialog */}
      <ConfirmDialog
        open={showSubmitDialog}
        onOpenChange={setShowSubmitDialog}
        title="Fire Kaydını Gönder"
        description="Bu fire kaydını onaya göndermek istediğinize emin misiniz?"
        confirmLabel="Gönder"
        variant="default"
        onConfirm={() => submitMutation.mutate()}
        isLoading={submitMutation.isPending}
      />

      {/* Onayla Dialog */}
      <ConfirmDialog
        open={showApproveDialog}
        onOpenChange={setShowApproveDialog}
        title="Fire Kaydını Onayla"
        description="Bu fire kaydını onaylamak istediğinize emin misiniz? Stok düşüşü gerçekleşecektir."
        confirmLabel="Onayla"
        variant="default"
        onConfirm={() => approveMutation.mutate()}
        isLoading={approveMutation.isPending}
      />

      {/* Reddet Dialog */}
      <ConfirmDialog
        open={showRejectDialog}
        onOpenChange={(open) => {
          setShowRejectDialog(open);
          if (!open) setRejectionReason('');
        }}
        title="Fire Kaydını Reddet"
        description="Bu fire kaydını reddetmek istediğinize emin misiniz? Red sebebini belirtiniz."
        confirmLabel="Reddet"
        variant="destructive"
        onConfirm={handleReject}
        isLoading={rejectMutation.isPending}
      />
    </div>
  );
}
