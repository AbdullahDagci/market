import { useParams, useNavigate } from 'react-router-dom';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { ContractForm } from '../components/ContractForm';
import { useContract, useUpdateContract, useCancelContract } from '../hooks/useProcurement';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { formatCurrency } from '../../../lib/utils/formatters';
import { useState } from 'react';

const STATUS_MAP: Record<string, string> = {
  active: 'Aktif',
  expired: 'Süresi Doldu',
  cancelled: 'İptal Edildi',
};

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-700 border-green-200',
  expired: 'bg-orange-100 text-orange-700 border-orange-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
};

export default function ContractDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: contract, isLoading } = useContract(id!);
  const updateMutation = useUpdateContract(id!);
  const cancelMutation = useCancelContract(id!);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  if (isLoading) return <PageSkeleton />;

  if (!contract) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Sözleşme bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Sözleşme ${contract.number}`}
        description={contract.supplier.name}
        backTo="/purchasing/contracts"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={STATUS_COLORS[contract.status]}>
              {STATUS_MAP[contract.status]}
            </Badge>
            {contract.status === 'active' && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setCancelDialogOpen(true)}
              >
                İptal Et
              </Button>
            )}
          </div>
        }
      />

      <Tabs defaultValue="bilgi">
        <TabsList>
          <TabsTrigger value="bilgi">Bilgi</TabsTrigger>
          <TabsTrigger value="kalemler">Kalemler ({contract.lines.length})</TabsTrigger>
          {contract.status === 'active' && <TabsTrigger value="duzenle">Düzenle</TabsTrigger>}
        </TabsList>

        <TabsContent value="bilgi" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">Sözleşme No</p>
                  <p className="font-medium">{contract.number}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tedarikçi</p>
                  <p className="font-medium">{contract.supplier.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Süre</p>
                  <p className="font-medium">
                    {new Date(contract.startDate).toLocaleDateString('tr-TR')} —{' '}
                    {new Date(contract.endDate).toLocaleDateString('tr-TR')}
                  </p>
                </div>
                {contract.paymentTermDays != null && (
                  <div>
                    <p className="text-sm text-muted-foreground">Ödeme Vadesi</p>
                    <p className="font-medium">{contract.paymentTermDays} gün</p>
                  </div>
                )}
                {contract.notes && (
                  <div className="md:col-span-3">
                    <p className="text-sm text-muted-foreground">Notlar</p>
                    <p className="font-medium">{contract.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="kalemler" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Ürün</th>
                      <th className="px-3 py-2 text-right font-medium">Birim Fiyat</th>
                      <th className="px-3 py-2 text-right font-medium">Min Miktar</th>
                      <th className="px-3 py-2 text-right font-medium">Maks Miktar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {contract.lines.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2 font-medium">{item.productName}</td>
                        <td className="px-3 py-2 text-right">{formatCurrency(item.agreedPrice)}</td>
                        <td className="px-3 py-2 text-right">{item.minQuantity}</td>
                        <td className="px-3 py-2 text-right">{item.maxQuantity ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {contract.status === 'active' && (
          <TabsContent value="duzenle" className="mt-6">
            <Card>
              <CardContent className="pt-6">
                <ContractForm
                  defaultValues={{
                    supplierId: contract.supplier.id,
                    supplierLabel: contract.supplier.name,
                    startDate: contract.startDate,
                    endDate: contract.endDate,
                    paymentTerms: contract.paymentTermDays != null ? String(contract.paymentTermDays) : '',
                    notes: contract.notes ?? '',
                    autoRenew: contract.autoRenew,
                    items: contract.lines.map((item) => ({
                      productId: item.productId,
                      productLabel: item.productName,
                      unitPrice: item.agreedPrice,
                      minQuantity: item.minQuantity,
                      maxQuantity: item.maxQuantity ?? undefined,
                    })),
                  }}
                  onSubmit={(data) => updateMutation.mutate(data)}
                  onCancel={() => navigate('/purchasing/contracts')}
                  isLoading={updateMutation.isPending}
                />
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      <ConfirmDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        title="Sözleşmeyi İptal Et"
        description="Bu sözleşmeyi iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz."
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
