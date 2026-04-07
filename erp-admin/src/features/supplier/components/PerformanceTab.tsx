import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { PerformanceChart } from './PerformanceChart';
import { PerformanceScoreCard } from './PerformanceScoreCard';
import {
  useSupplierPerformance,
  useSupplierPerformanceLogs,
  useRecalculatePerformance,
} from '../hooks/useSupplierPerformance';
import type { PerformanceFilter } from '../types/supplierPerformance';

interface PerformanceTabProps {
  supplierId: string;
}

const metricTypeLabels: Record<string, string> = {
  DeliveryOnTimeRate: 'Zamanında Teslimat',
  QuantityAccuracyRate: 'Miktar Doğruluğu',
  QualityScore: 'Kalite Puanı',
  PriceCompetitivenessScore: 'Fiyat Rekabetçiliği',
  OverallScore: 'Genel Puan',
};

export function PerformanceTab({ supplierId }: PerformanceTabProps) {
  const [logParams, setLogParams] = useState<PerformanceFilter>({
    pageNumber: 1,
    pageSize: 10,
  });

  const { data: scores, isLoading: scoresLoading } =
    useSupplierPerformance(supplierId, 12);
  const { data: logsData, isLoading: logsLoading } =
    useSupplierPerformanceLogs(supplierId, logParams);
  const recalculateMutation = useRecalculatePerformance();

  const latestScore =
    scores && scores.length > 0
      ? [...scores].sort((a, b) => b.period.localeCompare(a.period))[0]
      : null;

  const handleRecalculate = () => {
    if (!latestScore) return;
    recalculateMutation.mutate({
      supplierId,
      period: latestScore.period,
    });
  };

  const totalPages = logsData
    ? Math.ceil(logsData.totalCount / logParams.pageSize)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header with recalculate button */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Tedarikçi Performansı</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRecalculate}
          disabled={recalculateMutation.isPending || !latestScore}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${recalculateMutation.isPending ? 'animate-spin' : ''}`}
          />
          Yeniden Hesapla
        </Button>
      </div>

      {/* Score Card */}
      <PerformanceScoreCard score={latestScore} isLoading={scoresLoading} />

      {/* Chart */}
      <PerformanceChart scores={scores ?? []} isLoading={scoresLoading} />

      {/* Performance Logs Table */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="mb-4 text-lg font-medium">Performans Geçmişi</h3>

          {logsLoading ? (
            <p className="text-sm text-muted-foreground">Yükleniyor...</p>
          ) : !logsData || logsData.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Performans geçmişi bulunamadı.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Dönem
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Metrik
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Eski Değer
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Yeni Değer
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Açıklama
                      </th>
                      <th className="pb-3 font-medium text-muted-foreground">
                        Tarih
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {logsData.items.map((log) => (
                      <tr
                        key={log.id}
                        className="border-b last:border-0"
                      >
                        <td className="py-3 pr-4">{log.period}</td>
                        <td className="py-3 pr-4">
                          {metricTypeLabels[log.metricType] ??
                            log.metricType}
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground">
                          {log.oldValue != null
                            ? log.oldValue.toFixed(1)
                            : '-'}
                        </td>
                        <td className="py-3 pr-4 font-medium">
                          {log.newValue.toFixed(1)}
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground">
                          {log.reason ?? '-'}
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {new Date(log.createdAt).toLocaleDateString(
                            'tr-TR'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>Toplam {logsData.totalCount} kayıt</span>
                <div className="flex items-center gap-2">
                  <button
                    className="rounded px-2 py-1 hover:bg-muted disabled:opacity-50"
                    disabled={logParams.pageNumber <= 1}
                    onClick={() =>
                      setLogParams((prev) => ({
                        ...prev,
                        pageNumber: prev.pageNumber - 1,
                      }))
                    }
                  >
                    Önceki
                  </button>
                  <span>
                    Sayfa {logParams.pageNumber} / {totalPages || 1}
                  </span>
                  <button
                    className="rounded px-2 py-1 hover:bg-muted disabled:opacity-50"
                    disabled={logParams.pageNumber >= totalPages}
                    onClick={() =>
                      setLogParams((prev) => ({
                        ...prev,
                        pageNumber: prev.pageNumber + 1,
                      }))
                    }
                  >
                    Sonraki
                  </button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
