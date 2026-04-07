import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Skeleton } from '../../../components/ui/skeleton';
import { useExpiringProducts } from '../hooks/useDashboard';
import { formatDate } from '../../../lib/utils/formatters';
import { cn } from '../../../lib/utils/cn';

export function ExpiringProductsWidget() {
  const { data: items, isLoading } = useExpiringProducts();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">SKT Yaklaşan Ürünler</CardTitle>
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
          <CardTitle className="text-base">SKT Yaklaşan Ürünler</CardTitle>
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
        <CardTitle className="text-base">SKT Yaklaşan Ürünler</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.slice(0, 5).map((product) => (
            <div key={product.id} className="flex items-center justify-between text-sm">
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{product.productName}</p>
                <p className="text-xs text-muted-foreground">
                  Lot: {product.lotNumber} | SKT: {formatDate(product.expiryDate)}
                </p>
              </div>
              <span
                className={cn(
                  'text-xs font-semibold shrink-0 ml-2',
                  product.daysLeft < 7 ? 'text-red-500' : product.daysLeft < 30 ? 'text-yellow-500' : 'text-muted-foreground'
                )}
              >
                {product.daysLeft} gun
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
