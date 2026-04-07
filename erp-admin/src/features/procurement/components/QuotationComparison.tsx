import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { formatCurrency } from '../../../lib/utils/formatters';
import { cn } from '../../../lib/utils/cn';
import type { RfqDto } from '../types/procurement';

interface QuotationComparisonProps {
  rfq: RfqDto;
  onSelectSupplier?: (supplierId: string) => void;
  isConverting?: boolean;
}

export function QuotationComparison({ rfq, onSelectSupplier, isConverting }: QuotationComparisonProps) {
  const { lines: items, quotes } = rfq;

  if (quotes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground">Henüz teklif girilmemiş.</p>
      </div>
    );
  }

  // Her ürün için en düşük ve en yüksek fiyatı belirle
  const priceMap: Record<string, { min: number; max: number }> = {};
  for (const item of items) {
    const prices = quotes
      .map((q) => q.items.find((qi) => qi.productId === item.productId)?.unitPrice)
      .filter((p): p is number => p !== undefined);
    if (prices.length > 0) {
      priceMap[item.productId] = { min: Math.min(...prices), max: Math.max(...prices) };
    }
  }

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2 text-left font-medium sticky left-0 bg-muted/50 z-10">Ürün</th>
              <th className="px-3 py-2 text-right font-medium w-24">Miktar</th>
              {quotes.map((q) => (
                <th key={q.supplierId} className="px-3 py-2 text-center font-medium min-w-[140px]">
                  {q.supplierName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item) => {
              const range = priceMap[item.productId];
              return (
                <tr key={item.productId}>
                  <td className="px-3 py-2 font-medium sticky left-0 bg-background z-10">
                    {item.productName}
                  </td>
                  <td className="px-3 py-2 text-right">{item.quantity}</td>
                  {quotes.map((q) => {
                    const qi = q.items.find((i) => i.productId === item.productId);
                    if (!qi) {
                      return (
                        <td key={q.supplierId} className="px-3 py-2 text-center text-muted-foreground">
                          —
                        </td>
                      );
                    }
                    const isMin = range && qi.unitPrice === range.min && quotes.length > 1;
                    const isMax = range && qi.unitPrice === range.max && quotes.length > 1 && range.min !== range.max;
                    return (
                      <td
                        key={q.supplierId}
                        className={cn(
                          'px-3 py-2 text-center font-medium',
                          isMin && 'text-green-700 bg-green-50',
                          isMax && 'text-red-700 bg-red-50'
                        )}
                      >
                        <div>{formatCurrency(qi.unitPrice)}</div>
                        <div className="text-xs text-muted-foreground">{qi.deliveryDays} gün</div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}

            {/* Toplam satırı */}
            <tr className="bg-muted/30 font-bold">
              <td className="px-3 py-2 sticky left-0 bg-muted/30 z-10">Toplam</td>
              <td className="px-3 py-2"></td>
              {quotes.map((q) => {
                const allTotals = quotes.map((qq) => qq.totalAmount);
                const minTotal = Math.min(...allTotals);
                const maxTotal = Math.max(...allTotals);
                const isMin = q.totalAmount === minTotal && quotes.length > 1;
                const isMax = q.totalAmount === maxTotal && quotes.length > 1 && minTotal !== maxTotal;

                return (
                  <td
                    key={q.supplierId}
                    className={cn(
                      'px-3 py-2 text-center',
                      isMin && 'text-green-700 bg-green-50',
                      isMax && 'text-red-700 bg-red-50'
                    )}
                  >
                    {formatCurrency(q.totalAmount)}
                  </td>
                );
              })}
            </tr>

            {/* Ödeme koşulları */}
            <tr>
              <td className="px-3 py-2 sticky left-0 bg-background z-10 text-muted-foreground">
                Ödeme Koşulları
              </td>
              <td className="px-3 py-2"></td>
              {quotes.map((q) => (
                <td key={q.supplierId} className="px-3 py-2 text-center text-sm">
                  {q.paymentTerms || '—'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Tedarikçi seçim butonları */}
      {onSelectSupplier && rfq.status === 'open' && (
        <div className="flex flex-wrap gap-3">
          {quotes.map((q) => (
            <Button
              key={q.supplierId}
              onClick={() => onSelectSupplier(q.supplierId)}
              disabled={isConverting}
            >
              {q.supplierName} ile Sipariş Oluştur
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
