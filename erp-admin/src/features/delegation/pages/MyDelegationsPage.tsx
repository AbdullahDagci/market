import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Eye } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useMyDelegations, useMyGiven, useRevokeDelegation } from '../hooks/useDelegations';
import type { DelegationListDto, DelegationStatus } from '../types/delegation';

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
    return format(new Date(dateStr), 'dd MMM yyyy', { locale: tr });
  } catch {
    return dateStr;
  }
};

function DelegationCard({
  delegation,
  onView,
  onRevoke,
  showDelegator,
}: {
  delegation: DelegationListDto;
  onView: () => void;
  onRevoke?: () => void;
  showDelegator: boolean;
}) {
  const status = statusConfig[delegation.status];

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">
              {showDelegator ? 'Vekalet Veren' : 'Vekil'}
            </p>
            <p className="font-medium">
              {showDelegator ? delegation.delegatorName : delegation.delegateName}
            </p>
          </div>
          <Badge variant="outline" className={status.className}>
            {status.label}
          </Badge>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Başlangıç</p>
            <p className="font-medium">{formatDate(delegation.startDate)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Bitiş</p>
            <p className="font-medium">{formatDate(delegation.endDate)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Rol Sayısı</p>
            <p className="font-medium">{delegation.roleCount}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onView}>
            <Eye className="mr-2 h-4 w-4" />
            Detay
          </Button>
          {onRevoke && delegation.status === 'Active' && (
            <Button variant="destructive" size="sm" onClick={onRevoke}>
              İptal Et
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function MyDelegationsPage() {
  const navigate = useNavigate();
  const { data: myDelegations, isLoading: myLoading } = useMyDelegations();
  const { data: myGiven, isLoading: givenLoading } = useMyGiven();
  const revokeMutation = useRevokeDelegation();
  const [revokeId, setRevokeId] = useState<string | null>(null);

  const handleRevoke = () => {
    if (!revokeId) return;
    revokeMutation.mutate(revokeId, {
      onSuccess: () => setRevokeId(null),
    });
  };

  if (myLoading || givenLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vekaletlerim"
        description="Bana verilen ve verdiğim vekaletler"
      />

      <Tabs defaultValue="received">
        <TabsList>
          <TabsTrigger value="received">Bana Verilen Vekaletler</TabsTrigger>
          <TabsTrigger value="given">Verdiğim Vekaletler</TabsTrigger>
        </TabsList>

        <TabsContent value="received" className="mt-6">
          {myDelegations && myDelegations.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {myDelegations.map((delegation) => (
                <DelegationCard
                  key={delegation.id}
                  delegation={delegation}
                  onView={() => navigate(`/delegations/${delegation.id}`)}
                  showDelegator
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">
                  Size verilmiş bir vekalet bulunmamaktadır.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="given" className="mt-6">
          {myGiven && myGiven.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {myGiven.map((delegation) => (
                <DelegationCard
                  key={delegation.id}
                  delegation={delegation}
                  onView={() => navigate(`/delegations/${delegation.id}`)}
                  onRevoke={() => setRevokeId(delegation.id)}
                  showDelegator={false}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">
                  Verdiğiniz bir vekalet bulunmamaktadır.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={!!revokeId}
        onOpenChange={(open) => !open && setRevokeId(null)}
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
