import { useParams } from 'react-router-dom';
import { ShoppingCart, CreditCard, RotateCcw } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { useSale } from '../hooks/useSales';
import { formatCurrency, formatDateTime } from '../../../lib/utils/formatters';
import { SaleStatus, PaymentMethod } from '../types/sale';
import type { SaleItemDto, SalePaymentDto } from '../types/sale';

const STATUS_MAP: Record<SaleStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  [SaleStatus.Completed]: { label: 'Tamamlandı', variant: 'default' },
  [SaleStatus.PartiallyReturned]: { label: 'Kısmi İade', variant: 'outline' },
  [SaleStatus.FullyReturned]: { label: 'Tam İade', variant: 'secondary' },
  [SaleStatus.Cancelled]: { label: 'İptal', variant: 'destructive' },
};

const PAYMENT_MAP: Record<string, string> = {
  [PaymentMethod.Cash]: 'Nakit',
  [PaymentMethod.CreditCard]: 'Kredi Kartı',
  [PaymentMethod.DebitCard]: 'Banka Kartı',
  [PaymentMethod.MealCard]: 'Yemek Kartı',
  [PaymentMethod.CustomerCard]: 'Müşteri Kartı',
  [PaymentMethod.Mixed]: 'Karma',
};

export default function SaleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: sale, isLoading } = useSale(id!);

  if (isLoading) return <PageSkeleton />;

  if (!sale) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Satış bulunamadı.</p>
      </div>
    );
  }

  const statusInfo = STATUS_MAP[sale.status];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Satış ${sale.saleNumber}`}
        description={`${sale.storeName ?? '-'} — ${formatDateTime(sale.saleDate)}`}
        backTo="/sales"
        actions={
          <Badge variant={statusInfo?.variant ?? 'secondary'}>
            {statusInfo?.label ?? sale.status}
          </Badge>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoCard label="Mağaza" value={sale.storeName ?? '-'} />
        <InfoCard label="Satışçı" value={sale.soldBy} />
        <InfoCard label="Müşteri" value={sale.customerName ?? '-'} />
        <InfoCard label="Tarih" value={formatDateTime(sale.saleDate)} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoCard label="Ara Toplam" value={formatCurrency(sale.subTotal)} />
        <InfoCard label="İndirim" value={formatCurrency(sale.discountTotal)} />
        <InfoCard label="KDV" value={formatCurrency(sale.taxTotal)} />
        <InfoCard label="Genel Toplam" value={formatCurrency(sale.grandTotal)} highlight />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="items">
        <TabsList>
          <TabsTrigger value="items">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Kalemler ({sale.items?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="payments">
            <CreditCard className="mr-2 h-4 w-4" />
            Ödemeler ({sale.payments?.length ?? 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          <Card>
            <CardContent className="pt-6">
              <ItemsTable items={sale.items ?? []} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardContent className="pt-6">
              <PaymentsTable payments={sale.payments ?? []} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InfoCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Card>
      <CardContent className="py-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={`text-lg font-semibold ${highlight ? 'text-primary' : ''}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

function ItemsTable({ items }: { items: SaleItemDto[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">Kalem bulunamadı.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 font-medium">Ürün Adı</th>
            <th className="pb-2 font-medium">Varyant</th>
            <th className="pb-2 font-medium text-right">Miktar</th>
            <th className="pb-2 font-medium text-right">Birim Fiyat</th>
            <th className="pb-2 font-medium text-right">İndirim</th>
            <th className="pb-2 font-medium text-right">KDV %</th>
            <th className="pb-2 font-medium text-right">KDV Tutar</th>
            <th className="pb-2 font-medium text-right">Satır Toplamı</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b">
              <td className="py-2">{item.productName}</td>
              <td className="py-2 text-muted-foreground">{item.variantName ?? '-'}</td>
              <td className="py-2 text-right">{item.quantity}</td>
              <td className="py-2 text-right">{formatCurrency(item.unitPrice)}</td>
              <td className="py-2 text-right">{formatCurrency(item.discountAmount)}</td>
              <td className="py-2 text-right">%{item.taxRate}</td>
              <td className="py-2 text-right">{formatCurrency(item.taxAmount)}</td>
              <td className="py-2 text-right font-medium">{formatCurrency(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PaymentsTable({ payments }: { payments: SalePaymentDto[] }) {
  if (payments.length === 0) {
    return <p className="text-sm text-muted-foreground">Ödeme bilgisi bulunamadı.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 font-medium">Ödeme Yöntemi</th>
            <th className="pb-2 font-medium text-right">Tutar</th>
            <th className="pb-2 font-medium">Referans</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id} className="border-b">
              <td className="py-2">
                <Badge variant="outline">
                  {PAYMENT_MAP[payment.paymentMethod] ?? payment.paymentMethod}
                </Badge>
              </td>
              <td className="py-2 text-right font-medium">{formatCurrency(payment.amount)}</td>
              <td className="py-2 text-muted-foreground">{payment.reference ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
