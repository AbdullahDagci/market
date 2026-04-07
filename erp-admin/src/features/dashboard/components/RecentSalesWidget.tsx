import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Skeleton } from '../../../components/ui/skeleton';
import { useRecentSales } from '../hooks/useDashboard';
import { formatCurrency, formatDateTime } from '../../../lib/utils/formatters';

function statusBadgeVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'completed': return 'default';
    case 'cancelled': return 'destructive';
    default: return 'secondary';
  }
}

export function RecentSalesWidget() {
  const { data: items, isLoading } = useRecentSales();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Son Satışlar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!items || items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Son Satışlar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-40 items-center justify-center text-muted-foreground">
            Veri bulunamadı
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Son Satışlar</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-2 font-medium">Satış No</th>
                <th className="pb-2 font-medium">Mağaza</th>
                <th className="pb-2 font-medium text-right">Tutar</th>
                <th className="pb-2 font-medium">Durum</th>
                <th className="pb-2 font-medium">Tarih</th>
              </tr>
            </thead>
            <tbody>
              {items.slice(0, 10).map((sale) => (
                <tr key={sale.id} className="border-b last:border-0">
                  <td className="py-2 font-mono text-xs">{sale.saleNumber}</td>
                  <td className="py-2">{sale.storeName}</td>
                  <td className="py-2 text-right font-medium">{formatCurrency(sale.grandTotal)}</td>
                  <td className="py-2">
                    <Badge variant={statusBadgeVariant(sale.status)} className="text-xs">
                      {sale.status}
                    </Badge>
                  </td>
                  <td className="py-2 text-xs text-muted-foreground">
                    {formatDateTime(sale.completedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
