import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Skeleton } from '../../../components/ui/skeleton';
import { useHourlySales } from '../hooks/useDashboard';
import { formatCurrency } from '../../../lib/utils/formatters';

export function HourlySalesChart() {
  const { data: items, isLoading } = useHourlySales();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Saatlik Satış</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-72 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!items || items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Saatlik Satış</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-72 items-center justify-center text-muted-foreground">
            Veri bulunamadı
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Saatlik Satış</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={288}>
          <BarChart data={items}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 12 }}
              tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`}
            />
            <Tooltip
              formatter={(value, name) => {
                if (name === 'amount') return [formatCurrency(Number(value)), 'Tutar'];
                return [String(value), 'Adet'];
              }}
              contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
            />
            <Bar dataKey="amount" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
