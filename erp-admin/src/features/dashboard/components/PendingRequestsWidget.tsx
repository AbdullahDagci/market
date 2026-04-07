import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Skeleton } from '../../../components/ui/skeleton';
import { usePendingRequests } from '../hooks/useDashboard';
import { formatDateTime } from '../../../lib/utils/formatters';

export function PendingRequestsWidget() {
  const { data: items, isLoading } = usePendingRequests();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Bekleyen Mağaza Talepleri</CardTitle>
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
          <CardTitle className="text-base">Bekleyen Mağaza Talepleri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-40 items-center justify-center text-muted-foreground">
            Bekleyen talep yok
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Bekleyen Mağaza Talepleri</CardTitle>
        <Badge variant="secondary">{items.length}</Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.slice(0, 5).map((request) => (
            <div key={request.id} className="flex items-center justify-between text-sm">
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{request.requestNumber}</p>
                <p className="text-xs text-muted-foreground">
                  {request.storeName} | {request.itemCount} kalem
                </p>
              </div>
              <span className="text-xs text-muted-foreground shrink-0 ml-2">
                {formatDateTime(request.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
