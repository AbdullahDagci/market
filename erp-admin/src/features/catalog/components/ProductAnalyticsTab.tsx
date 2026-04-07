// @ts-nocheck
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3, TrendingUp, TrendingDown, Minus, MapPin, ArrowDownLeft,
  ArrowUpRight, Package, Warehouse, Store, ShoppingCart, DollarSign,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import apiClient from '../../../lib/api/client';
import { formatCurrency } from '../../../lib/utils/formatters';

interface Props {
  productId: string;
  productName: string;
}

interface StockBalance {
  locationType: number;
  locationId: string;
  locationName: string | null;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  transitQuantity: number;
}

interface Movement {
  id: string;
  documentType: number | string;
  documentNumber: string;
  createdAt: string;
  lines?: { quantity: number; unitCost: number }[];
  totalQuantity?: number;
  totalCost?: number;
}

const DOC_TYPE_LABELS: Record<string | number, { label: string; color: string; direction: 'in' | 'out' | 'neutral' }> = {
  0: { label: 'Mal Kabul', color: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300', direction: 'in' },
  1: { label: 'Sevkiyat', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300', direction: 'out' },
  2: { label: 'Teslim Alma', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300', direction: 'in' },
  3: { label: 'Dahili Transfer', color: 'bg-slate-100 text-slate-800 dark:bg-slate-900/40 dark:text-slate-300', direction: 'neutral' },
  4: { label: 'Satış', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300', direction: 'out' },
  5: { label: 'Satış İade', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300', direction: 'in' },
  6: { label: 'Sayım (+)', color: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-300', direction: 'in' },
  7: { label: 'Sayım (-)', color: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300', direction: 'out' },
  8: { label: 'Fire', color: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300', direction: 'out' },
  9: { label: 'Manuel Düzeltme', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300', direction: 'neutral' },
  10: { label: 'Açılış Stok', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300', direction: 'in' },
  GoodsReceipt: { label: 'Mal Kabul', color: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300', direction: 'in' },
  SaleComplete: { label: 'Satış', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300', direction: 'out' },
  OpeningStock: { label: 'Açılış Stok', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300', direction: 'in' },
};

export default function ProductAnalyticsTab({ productId, productName }: Props) {
  const [movementPage, setMovementPage] = useState(1);

  const [salesPeriod, setSalesPeriod] = useState<'30' | '90' | '365'>('90');

  // Satış raporu
  const { data: salesData } = useQuery({
    queryKey: ['product-sales', productId, salesPeriod],
    queryFn: async () => {
      const to = new Date().toISOString().slice(0, 10);
      const from = new Date(Date.now() - Number(salesPeriod) * 86400000).toISOString().slice(0, 10);
      const res = await apiClient.get('/reports/sales/by-product', { params: { productId, fromDate: from, toDate: to } });
      const data = (res as any)?.data ?? res;
      return Array.isArray(data) && data.length > 0 ? data[0] : null;
    },
  });

  // Stok bakiye by product
  const { data: stockBalances = [] } = useQuery<StockBalance[]>({
    queryKey: ['product-balances', productId],
    queryFn: async () => {
      const res = await apiClient.get(`/inventory/balances/by-product/${productId}`);
      return (res as any)?.data ?? res ?? [];
    },
  });

  // Stok hareketleri
  const { data: movements } = useQuery({
    queryKey: ['product-movements', productId, movementPage],
    queryFn: async () => {
      const res = await apiClient.get('/inventory/movements', { params: { productId, pageSize: 10, pageNumber: movementPage } });
      return (res as any)?.data ?? res;
    },
  });

  const totalStock = stockBalances.reduce((sum, b) => sum + (b.quantity ?? 0), 0);
  const totalReserved = stockBalances.reduce((sum, b) => sum + (b.reservedQuantity ?? 0), 0);
  const totalAvailable = stockBalances.reduce((sum, b) => sum + (b.availableQuantity ?? 0), 0);
  const locationCount = stockBalances.length;

  const movementItems = movements?.items ?? [];
  const movementTotal = movements?.totalCount ?? 0;

  return (
    <div className="space-y-6">
      {/* Satis Ozeti */}
      <Card>
        <CardHeader className="border-b bg-muted/30 px-6 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Satış Performansı</CardTitle>
            <div className="flex gap-1">
              {(['30', '90', '365'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setSalesPeriod(p)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${salesPeriod === p ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                >
                  {p === '30' ? 'Son 30 Gün' : p === '90' ? 'Son 90 Gün' : 'Son 1 Yıl'}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {salesData ? (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-blue-500" />
                  <span className="text-2xl font-bold">{salesData.totalQuantity?.toLocaleString('tr-TR') ?? 0}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Satılan Adet</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-500" />
                  <span className="text-2xl font-bold">{(salesData.totalSales ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Toplam Ciro</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                  <span className="text-2xl font-bold">{(salesData.profit ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Brüt Kâr</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <BarChart3 className={`h-5 w-5 ${(salesData.profitMargin ?? 0) > 20 ? 'text-green-500' : (salesData.profitMargin ?? 0) > 0 ? 'text-amber-500' : 'text-red-500'}`} />
                  <span className="text-2xl font-bold">%{(salesData.profitMargin ?? 0).toFixed(1)}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Kâr Marjı</p>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-sm text-muted-foreground">Bu dönemde satış kaydı bulunamadı</div>
          )}
        </CardContent>
      </Card>

      {/* Stok KPI Kartlari */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Toplam Stok</p>
                <p className="mt-1 text-2xl font-bold">{totalStock.toLocaleString('tr-TR')}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Kullanılabilir</p>
                <p className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">{totalAvailable.toLocaleString('tr-TR')}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                <BarChart3 className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Rezerve</p>
                <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">{totalReserved.toLocaleString('tr-TR')}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <TrendingDown className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Lokasyon</p>
                <p className="mt-1 text-2xl font-bold">{locationCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <MapPin className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Lokasyon Bazli Stok */}
        <Card>
          <CardHeader className="border-b bg-muted/30 px-6 py-4">
            <CardTitle className="text-base font-semibold">Lokasyon Bazlı Stok Durumu</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/20 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-3">Lokasyon</th>
                  <th className="px-6 py-3 text-right">Stok</th>
                  <th className="px-6 py-3 text-right">Rezerve</th>
                  <th className="px-6 py-3 text-right">Kullanılabilir</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {stockBalances.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-sm text-muted-foreground">Stok kaydı bulunamadı</td></tr>
                )}
                {stockBalances.map((b, i) => (
                  <tr key={`${b.locationId}-${i}`} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        {b.locationType === 0 ? (
                          <Warehouse className="h-4 w-4 text-blue-500" />
                        ) : (
                          <Store className="h-4 w-4 text-green-500" />
                        )}
                        <span className="text-sm font-medium">{b.locationName || (b.locationType === 0 ? 'Depo' : 'Mağaza')}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {b.locationType === 0 ? 'Depo' : 'Mağaza'}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-right font-mono text-sm font-medium">{b.quantity.toLocaleString('tr-TR')}</td>
                    <td className="px-6 py-3 text-right font-mono text-sm text-amber-600 dark:text-amber-400">{b.reservedQuantity.toLocaleString('tr-TR')}</td>
                    <td className="px-6 py-3 text-right font-mono text-sm font-medium text-green-600 dark:text-green-400">{b.availableQuantity.toLocaleString('tr-TR')}</td>
                  </tr>
                ))}
              </tbody>
              {stockBalances.length > 0 && (
                <tfoot>
                  <tr className="border-t-2 bg-muted/40 font-medium">
                    <td className="px-6 py-3 text-sm">Toplam</td>
                    <td className="px-6 py-3 text-right font-mono text-sm">{totalStock.toLocaleString('tr-TR')}</td>
                    <td className="px-6 py-3 text-right font-mono text-sm text-amber-600">{totalReserved.toLocaleString('tr-TR')}</td>
                    <td className="px-6 py-3 text-right font-mono text-sm text-green-600">{totalAvailable.toLocaleString('tr-TR')}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </CardContent>
        </Card>

        {/* Son Stok Hareketleri */}
        <Card>
          <CardHeader className="border-b bg-muted/30 px-6 py-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Son Stok Hareketleri</CardTitle>
              <Badge variant="secondary">{movementTotal} hareket</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {movementItems.length === 0 && (
                <div className="px-6 py-8 text-center text-sm text-muted-foreground">Hareket bulunamadı</div>
              )}
              {movementItems.map((m: any) => {
                const docInfo = DOC_TYPE_LABELS[m.documentType] ?? { label: `Tip ${m.documentType}`, color: 'bg-gray-100 text-gray-800', direction: 'neutral' };
                return (
                  <div key={m.id} className="flex items-center gap-4 px-6 py-3 hover:bg-muted/30 transition-colors">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      docInfo.direction === 'in' ? 'bg-green-100 dark:bg-green-900/30' :
                      docInfo.direction === 'out' ? 'bg-red-100 dark:bg-red-900/30' :
                      'bg-slate-100 dark:bg-slate-900/30'
                    }`}>
                      {docInfo.direction === 'in' ? (
                        <ArrowDownLeft className="h-4 w-4 text-green-600 dark:text-green-400" />
                      ) : docInfo.direction === 'out' ? (
                        <ArrowUpRight className="h-4 w-4 text-red-600 dark:text-red-400" />
                      ) : (
                        <Minus className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium ${docInfo.color}`}>
                          {docInfo.label}
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">{m.documentNumber}</span>
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {new Date(m.createdAt).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {movementTotal > 10 && (
              <div className="flex items-center justify-between border-t px-6 py-3">
                <button
                  onClick={() => setMovementPage((p) => Math.max(1, p - 1))}
                  disabled={movementPage <= 1}
                  className="text-xs font-medium text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
                >
                  Önceki
                </button>
                <span className="text-xs text-muted-foreground">Sayfa {movementPage} / {Math.ceil(movementTotal / 10)}</span>
                <button
                  onClick={() => setMovementPage((p) => p + 1)}
                  disabled={movementPage >= Math.ceil(movementTotal / 10)}
                  className="text-xs font-medium text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
                >
                  Sonraki
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
