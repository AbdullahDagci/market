import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Skeleton } from '../../../components/ui/skeleton';
import { usePaymentDistribution } from '../hooks/useDashboard';
import { formatCurrency } from '../../../lib/utils/formatters';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6'];

export function PaymentDistributionChart() {
  const { data: items, isLoading } = usePaymentDistribution();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ödeme Yöntemi Dağılımı</CardTitle>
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
          <CardTitle className="text-base">Ödeme Yöntemi Dağılımı</CardTitle>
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
        <CardTitle className="text-base">Ödeme Yöntemi Dağılımı</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={288}>
          <PieChart>
            <Pie
              data={items}
              dataKey="amount"
              nameKey="method"
              cx="50%"
              cy="45%"
              outerRadius={90}
              label={({ percent }) => `%${((percent ?? 0) * 100).toFixed(1)}`}
            >
              {items.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [formatCurrency(Number(value)), 'Tutar']}
              contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
