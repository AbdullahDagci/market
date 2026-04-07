import { useParams } from 'react-router-dom';
import { User, MapPin, ShoppingCart, Wallet, Star, CreditCard } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { Badge } from '../../../components/ui/badge';
import { CustomerForm } from '../components/CustomerForm';
import { AddressManager } from '../components/AddressManager';
import { useCustomer, useUpdateCustomer, useCustomerSales, useCustomerTransactions, useCustomerPoints } from '../hooks/useCustomers';
import { cardApi } from '../api/cardApi';
import { CustomerType } from '../types/customer';
import type { CustomerSaleDto, CustomerTransactionDto, CustomerPointDto } from '../types/customer';
import type { CardDto } from '../types/card';
import { formatCurrency } from '../../../lib/utils/formatters';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: customer, isLoading } = useCustomer(id!);
  const updateMutation = useUpdateCustomer(id!);

  if (isLoading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-8 w-48 rounded bg-muted" />
      <div className="h-96 rounded-lg bg-muted" />
    </div>;
  }

  if (!customer) {
    return <div className="text-center text-muted-foreground">Müşteri bulunamadı</div>;
  }

  const typeLabel = customer.customerType === CustomerType.Individual ? 'Bireysel' : 'Kurumsal';

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer.name}
        description={`${customer.code} — ${typeLabel} Müşteri`}
        backTo="/customers"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={customer.isActive ? 'default' : 'secondary'}>
              {customer.isActive ? 'Aktif' : 'Pasif'}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Bakiye: <strong>{formatCurrency(customer.balance)}</strong>
            </span>
          </div>
        }
      />

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">
            <User className="mr-2 h-4 w-4" />
            Bilgi
          </TabsTrigger>
          <TabsTrigger value="addresses">
            <MapPin className="mr-2 h-4 w-4" />
            Adresler
          </TabsTrigger>
          <TabsTrigger value="sales">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Satış Geçmişi
          </TabsTrigger>
          <TabsTrigger value="account">
            <Wallet className="mr-2 h-4 w-4" />
            Cari Hesap
          </TabsTrigger>
          <TabsTrigger value="points">
            <Star className="mr-2 h-4 w-4" />
            Puan
          </TabsTrigger>
          <TabsTrigger value="cards">
            <CreditCard className="mr-2 h-4 w-4" />
            Kartlar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <Card>
            <CardContent className="pt-6">
              <CustomerForm
                defaultValues={{
                  code: customer.code,
                  name: customer.name,
                  phone: customer.phone,
                  email: customer.email ?? '',
                  taxNumber: customer.taxNumber ?? '',
                  customerType: customer.customerType,
                  notes: customer.notes ?? '',
                }}
                onSubmit={(data) => updateMutation.mutate(data)}
                onCancel={() => navigate('/customers')}
                isLoading={updateMutation.isPending}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addresses">
          <Card>
            <CardContent className="pt-6">
              <AddressManager customerId={id!} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales">
          <Card>
            <CardContent className="pt-6">
              <SalesHistory customerId={id!} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account">
          <Card>
            <CardContent className="pt-6">
              <CurrentAccount customerId={id!} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="points">
          <Card>
            <CardContent className="pt-6">
              <PointsHistory customerId={id!} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cards">
          <Card>
            <CardContent className="pt-6">
              <CustomerCards customerId={id!} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SalesHistory({ customerId }: { customerId: string }) {
  const { data: sales = [], isLoading } = useCustomerSales(customerId);

  if (isLoading) return <TableSkeleton />;
  if (sales.length === 0) return <p className="text-sm text-muted-foreground">Satış geçmişi bulunamadı.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 font-medium">Satış No</th>
            <th className="pb-2 font-medium">Tarih</th>
            <th className="pb-2 font-medium">Mağaza</th>
            <th className="pb-2 font-medium text-right">Tutar</th>
            <th className="pb-2 font-medium">Durum</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((sale: CustomerSaleDto) => (
            <tr key={sale.id} className="border-b">
              <td className="py-2">{sale.saleNumber}</td>
              <td className="py-2">{new Date(sale.date).toLocaleDateString('tr-TR')}</td>
              <td className="py-2">{sale.storeName}</td>
              <td className="py-2 text-right">{formatCurrency(sale.totalAmount)}</td>
              <td className="py-2">
                <Badge variant="secondary">{sale.status}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CurrentAccount({ customerId }: { customerId: string }) {
  const { data: transactions = [], isLoading } = useCustomerTransactions(customerId);

  if (isLoading) return <TableSkeleton />;
  if (transactions.length === 0) return <p className="text-sm text-muted-foreground">Cari hesap hareketi bulunamadı.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 font-medium">Tarih</th>
            <th className="pb-2 font-medium">Tip</th>
            <th className="pb-2 font-medium">Açıklama</th>
            <th className="pb-2 font-medium text-right">Borç</th>
            <th className="pb-2 font-medium text-right">Alacak</th>
            <th className="pb-2 font-medium text-right">Bakiye</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx: CustomerTransactionDto) => (
            <tr key={tx.id} className="border-b">
              <td className="py-2">{new Date(tx.date).toLocaleDateString('tr-TR')}</td>
              <td className="py-2">{tx.type}</td>
              <td className="py-2">{tx.description}</td>
              <td className="py-2 text-right">{tx.debit > 0 ? formatCurrency(tx.debit) : '-'}</td>
              <td className="py-2 text-right">{tx.credit > 0 ? formatCurrency(tx.credit) : '-'}</td>
              <td className="py-2 text-right font-medium">{formatCurrency(tx.balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PointsHistory({ customerId }: { customerId: string }) {
  const { data: points = [], isLoading } = useCustomerPoints(customerId);

  if (isLoading) return <TableSkeleton />;
  if (points.length === 0) return <p className="text-sm text-muted-foreground">Puan hareketi bulunamadı.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 font-medium">Tarih</th>
            <th className="pb-2 font-medium">Tip</th>
            <th className="pb-2 font-medium">Açıklama</th>
            <th className="pb-2 font-medium text-right">Puan</th>
            <th className="pb-2 font-medium text-right">Bakiye</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p: CustomerPointDto) => (
            <tr key={p.id} className="border-b">
              <td className="py-2">{new Date(p.date).toLocaleDateString('tr-TR')}</td>
              <td className="py-2">{p.type}</td>
              <td className="py-2">{p.description}</td>
              <td className={`py-2 text-right ${p.points >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {p.points >= 0 ? '+' : ''}{p.points}
              </td>
              <td className="py-2 text-right font-medium">{p.balance}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CustomerCards({ customerId }: { customerId: string }) {
  const navigate = useNavigate();
  const { data: cards = [], isLoading } = useQuery({
    queryKey: ['cards', 'customer', customerId],
    queryFn: () => cardApi.getByCustomer(customerId),
    enabled: !!customerId,
  });

  if (isLoading) return <TableSkeleton />;
  if (cards.length === 0) return <p className="text-sm text-muted-foreground">Bu müşteriye ait kart bulunamadı.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 font-medium">Kart No</th>
            <th className="pb-2 font-medium">Kategori</th>
            <th className="pb-2 font-medium text-right">Bakiye</th>
            <th className="pb-2 font-medium">Durum</th>
          </tr>
        </thead>
        <tbody>
          {cards.map((card: CardDto) => (
            <tr
              key={card.id}
              className="cursor-pointer border-b hover:bg-muted/50"
              onClick={() => navigate(`/customers/cards/${card.id}`)}
            >
              <td className="py-2 font-mono">{card.cardNumber}</td>
              <td className="py-2">
                <Badge
                  style={{ backgroundColor: card.categoryColor + '20', color: card.categoryColor }}
                >
                  {card.categoryName}
                </Badge>
              </td>
              <td className="py-2 text-right">{formatCurrency(card.balance)}</td>
              <td className="py-2">
                <Badge variant={card.status === 'Active' ? 'default' : 'secondary'}>
                  {card.status === 'Active' ? 'Aktif' : card.status === 'Blocked' ? 'Bloke' : card.status === 'Expired' ? 'Süresi Dolmuş' : 'Pasif'}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="animate-pulse space-y-3">
      {[1, 2, 3].map((i) => <div key={i} className="h-10 rounded bg-muted" />)}
    </div>
  );
}
