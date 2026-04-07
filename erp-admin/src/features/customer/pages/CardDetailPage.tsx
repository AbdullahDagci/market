import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Info, ArrowLeftRight, Wallet, Ban, CheckCircle } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { CardLoadForm } from '../components/CardLoadForm';
import { CardTransferForm } from '../components/CardTransferForm';
import { useCard, useCardTransactions, useLoadCard, useTransferCard, useBlockCard, useActivateCard } from '../hooks/useCards';
import { CardStatus, CardTransactionType, type CardTransactionDto } from '../types/card';
import { formatCurrency } from '../../../lib/utils/formatters';

const STATUS_LABELS: Record<string, string> = {
  [CardStatus.Active]: 'Aktif',
  [CardStatus.Inactive]: 'Pasif',
  [CardStatus.Blocked]: 'Bloke',
  [CardStatus.Expired]: 'Süresi Dolmuş',
};

const TX_TYPE_LABELS: Record<string, string> = {
  [CardTransactionType.Load]: 'Yükleme',
  [CardTransactionType.Payment]: 'Ödeme',
  [CardTransactionType.Refund]: 'İade',
  [CardTransactionType.Transfer]: 'Transfer',
  [CardTransactionType.Adjustment]: 'Düzeltme',
};

export default function CardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: card, isLoading } = useCard(id!);
  const { data: transactions = [], isLoading: txLoading } = useCardTransactions(id!);

  const loadMutation = useLoadCard(id!);
  const transferMutation = useTransferCard(id!);
  const blockMutation = useBlockCard();
  const activateMutation = useActivateCard();

  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [blockConfirm, setBlockConfirm] = useState(false);
  const [activateConfirm, setActivateConfirm] = useState(false);

  if (isLoading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-8 w-48 rounded bg-muted" />
      <div className="h-96 rounded-lg bg-muted" />
    </div>;
  }

  if (!card) {
    return <div className="text-center text-muted-foreground">Kart bulunamadı</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Kart: ${card.cardNumber}`}
        description={`${card.categoryName} — ${card.customerName ?? 'Müşteri atanmamış'}`}
        backTo="/customers/cards"
        actions={
          <div className="flex items-center gap-3">
            <Badge variant={card.status === CardStatus.Active ? 'default' : 'secondary'}>
              {STATUS_LABELS[card.status]}
            </Badge>
            <span className="text-lg font-bold">{formatCurrency(card.balance)}</span>
            {card.status === CardStatus.Active && (
              <>
                <Button size="sm" onClick={() => setLoadDialogOpen(true)}>
                  <Wallet className="mr-2 h-4 w-4" />
                  Bakiye Yükle
                </Button>
                <Button size="sm" variant="outline" onClick={() => setTransferDialogOpen(true)}>
                  <ArrowLeftRight className="mr-2 h-4 w-4" />
                  Transfer
                </Button>
                <Button size="sm" variant="destructive" onClick={() => setBlockConfirm(true)}>
                  <Ban className="mr-2 h-4 w-4" />
                  Bloke Et
                </Button>
              </>
            )}
            {card.status === CardStatus.Blocked && (
              <Button size="sm" onClick={() => setActivateConfirm(true)}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Aktifleştir
              </Button>
            )}
          </div>
        }
      />

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">
            <Info className="mr-2 h-4 w-4" />
            Bilgi
          </TabsTrigger>
          <TabsTrigger value="transactions">
            <ArrowLeftRight className="mr-2 h-4 w-4" />
            Hareketler
          </TabsTrigger>
          <TabsTrigger value="load">
            <Wallet className="mr-2 h-4 w-4" />
            Yükleme
          </TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <InfoRow label="Kart Numarası" value={card.cardNumber} />
                <InfoRow label="Kategori" value={card.categoryName} />
                <InfoRow label="Müşteri" value={card.customerName ?? 'Atanmamış'} />
                <InfoRow label="Bakiye" value={formatCurrency(card.balance)} />
                <InfoRow label="Durum" value={STATUS_LABELS[card.status]} />
                <InfoRow
                  label="Son Kullanma"
                  value={card.expiresAt ? new Date(card.expiresAt).toLocaleDateString('tr-TR') : 'Süresiz'}
                />
                <InfoRow label="Oluşturulma" value={new Date(card.createdAt).toLocaleDateString('tr-TR')} />
                <InfoRow label="Son Güncelleme" value={new Date(card.updatedAt).toLocaleDateString('tr-TR')} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card>
            <CardContent className="pt-6">
              {txLoading ? (
                <div className="animate-pulse space-y-3">
                  {[1, 2, 3].map((i) => <div key={i} className="h-10 rounded bg-muted" />)}
                </div>
              ) : transactions.length === 0 ? (
                <p className="text-sm text-muted-foreground">Henüz hareket bulunmuyor.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="pb-2 font-medium">Tarih</th>
                        <th className="pb-2 font-medium">Tip</th>
                        <th className="pb-2 font-medium">Açıklama</th>
                        <th className="pb-2 font-medium text-right">Tutar</th>
                        <th className="pb-2 font-medium text-right">Bakiye</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx: CardTransactionDto) => (
                        <tr key={tx.id} className="border-b">
                          <td className="py-2">{new Date(tx.date).toLocaleDateString('tr-TR')}</td>
                          <td className="py-2">
                            <Badge variant="secondary">{TX_TYPE_LABELS[tx.type] ?? tx.type}</Badge>
                          </td>
                          <td className="py-2">{tx.description}</td>
                          <td className={`py-2 text-right ${tx.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {tx.amount >= 0 ? '+' : ''}{formatCurrency(tx.amount)}
                          </td>
                          <td className="py-2 text-right font-medium">{formatCurrency(tx.balanceAfter)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="load">
          <Card>
            <CardContent className="pt-6">
              <CardLoadForm
                onSubmit={(data) =>
                  loadMutation.mutate(data, { onSuccess: () => setLoadDialogOpen(false) })
                }
                onCancel={() => {}}
                isLoading={loadMutation.isPending}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Load Dialog */}
      <Dialog open={loadDialogOpen} onOpenChange={setLoadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bakiye Yükle</DialogTitle>
          </DialogHeader>
          <CardLoadForm
            onSubmit={(data) =>
              loadMutation.mutate(data, { onSuccess: () => setLoadDialogOpen(false) })
            }
            onCancel={() => setLoadDialogOpen(false)}
            isLoading={loadMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Transfer Dialog */}
      <Dialog open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bakiye Transferi</DialogTitle>
          </DialogHeader>
          <CardTransferForm
            sourceCardNumber={card.cardNumber}
            sourceBalance={card.balance}
            onSubmit={(data) =>
              transferMutation.mutate(data, { onSuccess: () => setTransferDialogOpen(false) })
            }
            onCancel={() => setTransferDialogOpen(false)}
            isLoading={transferMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Block Confirm */}
      <ConfirmDialog
        open={blockConfirm}
        onOpenChange={setBlockConfirm}
        title="Kartı Bloke Et"
        description="Bu kartı bloke etmek istediğinizden emin misiniz? Bloke edilen kartla işlem yapılamaz."
        confirmLabel="Bloke Et"
        variant="destructive"
        onConfirm={() => blockMutation.mutate(id!, { onSuccess: () => setBlockConfirm(false) })}
        isLoading={blockMutation.isPending}
      />

      {/* Activate Confirm */}
      <ConfirmDialog
        open={activateConfirm}
        onOpenChange={setActivateConfirm}
        title="Kartı Aktifleştir"
        description="Bu kartı yeniden aktifleştirmek istediğinizden emin misiniz?"
        confirmLabel="Aktifleştir"
        onConfirm={() => activateMutation.mutate(id!, { onSuccess: () => setActivateConfirm(false) })}
        isLoading={activateMutation.isPending}
      />
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
