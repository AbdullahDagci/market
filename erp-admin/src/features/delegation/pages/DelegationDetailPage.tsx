import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Ban, Calendar, Shield, User } from 'lucide-react';
import { Card, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Separator } from '../../../components/ui/separator';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useDelegation, useRevokeDelegation } from '../hooks/useDelegations';
import type { DelegationStatus } from '../types/delegation';

const statusConfig: Record<DelegationStatus, { label: string; className: string }> = {
  Active: {
    label: 'Aktif',
    className: 'bg-green-100 text-green-800 border-green-200',
  },
  Expired: {
    label: 'Süresi Dolmuş',
    className: 'bg-gray-100 text-gray-800 border-gray-200',
  },
  Revoked: {
    label: 'İptal Edildi',
    className: 'bg-red-100 text-red-800 border-red-200',
  },
};

const formatDate = (dateStr: string) => {
  try {
    return format(new Date(dateStr), 'dd MMMM yyyy', { locale: tr });
  } catch {
    return dateStr;
  }
};

export default function DelegationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: delegation, isLoading } = useDelegation(id!);
  const revokeMutation = useRevokeDelegation();
  const [showRevokeDialog, setShowRevokeDialog] = useState(false);

  if (isLoading) return <PageSkeleton />;

  if (!delegation) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Vekalet bulunamadı.</p>
      </div>
    );
  }

  const status = statusConfig[delegation.status];

  const handleRevoke = () => {
    revokeMutation.mutate(id!, {
      onSuccess: () => {
        setShowRevokeDialog(false);
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vekalet Detayı"
        description={`${delegation.delegatorName} → ${delegation.delegateName}`}
        backTo="/delegations"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={status.className}>
              {status.label}
            </Badge>
            {delegation.status === 'Active' && (
              <Button
                variant="destructive"
                onClick={() => setShowRevokeDialog(true)}
              >
                <Ban className="mr-2 h-4 w-4" />
                Vekaleti İptal Et
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Vekalet Veren */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-4">
              <User className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Vekalet Veren</h3>
            </div>
            <Separator className="mb-4" />
            <p className="text-sm text-muted-foreground">Ad Soyad</p>
            <p className="text-base font-medium mb-3">{delegation.delegatorName}</p>
          </CardContent>
        </Card>

        {/* Vekil */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-4">
              <User className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Vekil</h3>
            </div>
            <Separator className="mb-4" />
            <p className="text-sm text-muted-foreground">Ad Soyad</p>
            <p className="text-base font-medium mb-3">{delegation.delegateName}</p>
          </CardContent>
        </Card>

        {/* Tarih Bilgileri */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Tarih Bilgileri</h3>
            </div>
            <Separator className="mb-4" />
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Başlangıç Tarihi</p>
                <p className="text-base font-medium">{formatDate(delegation.startDate)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Bitiş Tarihi</p>
                <p className="text-base font-medium">{formatDate(delegation.endDate)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Oluşturulma Tarihi</p>
                <p className="text-base font-medium">{formatDate(delegation.createdAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Roller */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Devredilen Roller</h3>
            </div>
            <Separator className="mb-4" />
            <div className="flex flex-wrap gap-2">
              {delegation.roles.map((role) => (
                <Badge key={role.id} variant="secondary">
                  {role.roleName}
                </Badge>
              ))}
              {delegation.roles.length === 0 && (
                <p className="text-sm text-muted-foreground">Rol bulunamadı.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vekalet Nedeni */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-4">Vekalet Nedeni</h3>
          <Separator className="mb-4" />
          <p className="text-sm leading-relaxed">{delegation.reason}</p>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={showRevokeDialog}
        onOpenChange={setShowRevokeDialog}
        title="Vekaleti İptal Et"
        description="Bu vekaleti iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmLabel="İptal Et"
        variant="destructive"
        onConfirm={handleRevoke}
        isLoading={revokeMutation.isPending}
      />
    </div>
  );
}
