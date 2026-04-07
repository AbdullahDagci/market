import { Card, CardContent } from '../../../components/ui/card';
import type { PerformanceScoreDto } from '../types/supplierPerformance';

interface PerformanceScoreCardProps {
  score: PerformanceScoreDto | null;
  isLoading?: boolean;
}

function getScoreColor(value: number): string {
  if (value > 80) return 'text-green-600 dark:text-green-400';
  if (value >= 40) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-600 dark:text-red-400';
}

function getBarColor(value: number): string {
  if (value > 80) return 'bg-green-500';
  if (value >= 40) return 'bg-yellow-500';
  return 'bg-red-500';
}

function getScoreBgColor(value: number): string {
  if (value > 80)
    return 'bg-green-100 border-green-200 dark:bg-green-900/30 dark:border-green-800';
  if (value >= 40)
    return 'bg-yellow-100 border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-800';
  return 'bg-red-100 border-red-200 dark:bg-red-900/30 dark:border-red-800';
}

function ProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="h-2 w-full rounded-full bg-muted">
      <div
        className={`h-2 rounded-full transition-all ${getBarColor(pct)}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function StarRating({ value, max = 5 }: { value: number; max?: number }) {
  const stars = [];
  for (let i = 1; i <= max; i++) {
    const filled = value >= i;
    const half = !filled && value >= i - 0.5;
    stars.push(
      <span
        key={i}
        className={
          filled
            ? 'text-yellow-500'
            : half
              ? 'text-yellow-300'
              : 'text-gray-300 dark:text-gray-600'
        }
      >
        &#9733;
      </span>
    );
  }
  return <div className="flex gap-0.5 text-lg">{stars}</div>;
}

export function PerformanceScoreCard({
  score,
  isLoading,
}: PerformanceScoreCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex h-48 items-center justify-center pt-6">
          <p className="text-sm text-muted-foreground">Yükleniyor...</p>
        </CardContent>
      </Card>
    );
  }

  if (!score) {
    return (
      <Card>
        <CardContent className="flex h-48 items-center justify-center pt-6">
          <p className="text-sm text-muted-foreground">
            Puan verisi bulunamadı.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Overall Score */}
      <Card
        className={`border-2 ${getScoreBgColor(score.overallScore)}`}
      >
        <CardContent className="flex items-center justify-between py-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Genel Performans Puanı
            </p>
            <p className="text-xs text-muted-foreground">
              Dönem: {score.period} | Toplam Sipariş: {score.totalOrders} |
              Değerlendirilen: {score.evaluatedOrders}
            </p>
          </div>
          <div className="text-right">
            <p
              className={`text-4xl font-bold ${getScoreColor(score.overallScore)}`}
            >
              {score.overallScore.toFixed(1)}
            </p>
            <p className="text-xs text-muted-foreground">/ 100</p>
          </div>
        </CardContent>
      </Card>

      {/* Metric Cards 2x2 Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Zamanında Teslimat */}
        <Card>
          <CardContent className="space-y-3 pt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Zamanında Teslimat</p>
              <p
                className={`text-lg font-bold ${getScoreColor(score.deliveryOnTimeRate)}`}
              >
                %{score.deliveryOnTimeRate.toFixed(1)}
              </p>
            </div>
            <ProgressBar value={score.deliveryOnTimeRate} />
          </CardContent>
        </Card>

        {/* Miktar Doğruluğu */}
        <Card>
          <CardContent className="space-y-3 pt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Miktar Doğruluğu</p>
              <p
                className={`text-lg font-bold ${getScoreColor(score.quantityAccuracyRate)}`}
              >
                %{score.quantityAccuracyRate.toFixed(1)}
              </p>
            </div>
            <ProgressBar value={score.quantityAccuracyRate} />
          </CardContent>
        </Card>

        {/* Kalite Puanı */}
        <Card>
          <CardContent className="space-y-3 pt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Kalite Puanı</p>
              <p
                className={`text-lg font-bold ${getScoreColor((score.qualityScore / 5) * 100)}`}
              >
                {score.qualityScore.toFixed(1)}/5
              </p>
            </div>
            <StarRating value={score.qualityScore} />
          </CardContent>
        </Card>

        {/* Fiyat Rekabetçiliği */}
        <Card>
          <CardContent className="space-y-3 pt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Fiyat Rekabetçiliği</p>
              <p
                className={`text-lg font-bold ${getScoreColor((score.priceCompetitivenessScore / 5) * 100)}`}
              >
                {score.priceCompetitivenessScore.toFixed(1)}/5
              </p>
            </div>
            <ProgressBar
              value={score.priceCompetitivenessScore}
              max={5}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
