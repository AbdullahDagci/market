import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Skeleton } from '../../../components/ui/skeleton';
import { useCriticalAlerts } from '../hooks/useDashboard';

function severityVariant(severity: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (severity) {
    case 'critical': return 'destructive';
    case 'warning': return 'secondary';
    default: return 'outline';
  }
}

export function CriticalStockWidget() {
  const { data: items, isLoading } = useCriticalAlerts();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Kritik Stok Uyarıları</CardTitle>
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
          <CardTitle className="text-base">Kritik Stok Uyarıları</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-40 items-center justify-center text-muted-foreground">
            Alarm bulunamadı
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Kritik Stok Uyarıları</CardTitle>
        <Badge variant="destructive">{items.length}</Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.slice(0, 5).map((alert) => (
            <div key={alert.id} className="flex items-start gap-3 text-sm">
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{alert.productName}</p>
                <p className="text-xs text-muted-foreground truncate">{alert.message}</p>
              </div>
              <Badge variant={severityVariant(alert.severity)} className="text-xs shrink-0">
                {alert.alertType}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
