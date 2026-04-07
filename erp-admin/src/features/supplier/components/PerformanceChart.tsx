import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent } from '../../../components/ui/card';
import type { PerformanceScoreDto } from '../types/supplierPerformance';

interface PerformanceChartProps {
  scores: PerformanceScoreDto[];
  isLoading?: boolean;
}

export function PerformanceChart({ scores, isLoading }: PerformanceChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex h-80 items-center justify-center pt-6">
          <p className="text-sm text-muted-foreground">Yükleniyor...</p>
        </CardContent>
      </Card>
    );
  }

  if (!scores || scores.length === 0) {
    return (
      <Card>
        <CardContent className="flex h-80 items-center justify-center pt-6">
          <p className="text-sm text-muted-foreground">
            Performans verisi bulunamadı.
          </p>
        </CardContent>
      </Card>
    );
  }

  const chartData = [...scores]
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((s) => ({
      period: s.period,
      'Genel Puan': s.overallScore,
      'Teslimat Oranı': s.deliveryOnTimeRate,
      'Kalite Puanı': (s.qualityScore / 5) * 100,
    }));

  return (
    <Card>
      <CardContent className="pt-6">
        <h3 className="mb-4 text-lg font-medium">Performans Trendi</h3>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-muted"
            />
            <XAxis
              dataKey="period"
              tick={{ fontSize: 12 }}
              className="fill-muted-foreground"
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 12 }}
              className="fill-muted-foreground"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                borderColor: 'hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '13px',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
              formatter={(value: number) => [`${value.toFixed(1)}%`, undefined]}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="Genel Puan"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="Teslimat Oranı"
              stroke="#22c55e"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="Kalite Puanı"
              stroke="#f97316"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
