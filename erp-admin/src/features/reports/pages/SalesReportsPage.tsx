import { useState, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef } from 'ag-grid-community';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { ExportButtons } from '../../../components/data-table/ExportButtons';
import { Skeleton } from '../../../components/ui/skeleton';
import { AG_GRID_LOCALE_TR } from '../../../components/data-table/AG_GRID_LOCALE_TR';
import { ReportLayout } from '../components/ReportLayout';
import type { SummaryCardItem } from '../components/ReportSummaryCards';
import { formatCurrency, formatQuantity } from '../../../lib/utils/formatters';
import type { ReportFilters } from '../types/reports';
import type {
  StoreSalesRow,
  ProductSalesRow,
  CategorySalesRow,
  CashierPerformanceRow,
  PaymentMethodRow,
  HourlySalesRow,
  ProfitabilityRow,
  BundleSalesRow,
} from '../types/reports';
import {
  useSalesSummary,
  useSalesByStore,
  useSalesByProduct,
  useSalesByCategory,
  useSalesByCashier,
  useSalesByPaymentMethod,
  useHourlySalesReport,
  useProfitabilityReport,
  useBundleSalesReport,
} from '../hooks/useReports';

const PIE_COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

const storeColumns: ColDef<StoreSalesRow>[] = [
  { field: 'storeName', headerName: 'Mağaza', flex: 1 },
  { field: 'totalSales', headerName: 'Toplam Satış', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'totalTransactions', headerName: 'İşlem Sayısı', type: 'numericColumn' },
  { field: 'averageTicket', headerName: 'Ortalama Sepet', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'returnAmount', headerName: 'İade Tutarı', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'netSales', headerName: 'Net Satış', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
];

const productColumns: ColDef<ProductSalesRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'barcode', headerName: 'Barkod', width: 140 },
  { field: 'categoryName', headerName: 'Kategori', width: 140 },
  { field: 'quantitySold', headerName: 'Satılan Adet', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'totalAmount', headerName: 'Toplam Tutar', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'averagePrice', headerName: 'Ort. Fiyat', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
];

const categoryColumns: ColDef<CategorySalesRow>[] = [
  { field: 'categoryName', headerName: 'Kategori', flex: 1 },
  { field: 'totalSales', headerName: 'Toplam Satış', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'itemCount', headerName: 'Ürün Sayısı', type: 'numericColumn' },
  { field: 'percentage', headerName: 'Oran (%)', valueFormatter: (p) => `%${p.value?.toFixed(1)}`, type: 'numericColumn' },
];

const cashierColumns: ColDef<CashierPerformanceRow>[] = [
  { field: 'cashierName', headerName: 'Kasiyer', flex: 1 },
  { field: 'storeName', headerName: 'Mağaza', width: 150 },
  { field: 'totalSales', headerName: 'Toplam Satış', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'transactionCount', headerName: 'İşlem Sayısı', type: 'numericColumn' },
  { field: 'averageTicket', headerName: 'Ort. Sepet', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'returnCount', headerName: 'İade Sayısı', type: 'numericColumn' },
];

const profitabilityColumns: ColDef<ProfitabilityRow>[] = [
  { field: 'productName', headerName: 'Ürün', flex: 1 },
  { field: 'categoryName', headerName: 'Kategori', width: 140 },
  { field: 'revenue', headerName: 'Gelir', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'cost', headerName: 'Maliyet', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'grossProfit', headerName: 'Brüt Kâr', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'marginPercent', headerName: 'Marj (%)', valueFormatter: (p) => `%${p.value?.toFixed(1)}`, type: 'numericColumn' },
];

const bundleColumns: ColDef<BundleSalesRow>[] = [
  { field: 'bundleName', headerName: 'Paket Adı', flex: 1 },
  { field: 'quantitySold', headerName: 'Satılan Adet', valueFormatter: (p) => formatQuantity(p.value), type: 'numericColumn' },
  { field: 'totalRevenue', headerName: 'Toplam Gelir', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
  { field: 'averagePrice', headerName: 'Ort. Fiyat', valueFormatter: (p) => formatCurrency(p.value), type: 'numericColumn' },
];

function GridWrapper<T>({ gridRef, data, columns, loading, exportName }: {
  gridRef: React.RefObject<AgGridReact<T> | null>;
  data?: T[];
  columns: ColDef<T>[];
  loading: boolean;
  exportName: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <ExportButtons gridRef={gridRef as React.RefObject<AgGridReact | null>} filename={exportName} />
      </div>
      <div className="ag-theme-quartz w-full" style={{ height: 420 }}>
        <AgGridReact<T>
          ref={gridRef}
          rowData={data ?? []}
          columnDefs={columns}
          defaultColDef={{ resizable: true, sortable: true, filter: true, floatingFilter: true, minWidth: 80 }}
          localeText={AG_GRID_LOCALE_TR}
          loading={loading}
          overlayNoRowsTemplate="Görüntülenecek kayıt bulunamadı"
          suppressCellFocus
          animateRows={false}
        />
      </div>
    </div>
  );
}

export default function SalesReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({});
  const storeGridRef = useRef<AgGridReact<StoreSalesRow>>(null);
  const productGridRef = useRef<AgGridReact<ProductSalesRow>>(null);
  const categoryGridRef = useRef<AgGridReact<CategorySalesRow>>(null);
  const cashierGridRef = useRef<AgGridReact<CashierPerformanceRow>>(null);
  const profitGridRef = useRef<AgGridReact<ProfitabilityRow>>(null);
  const bundleGridRef = useRef<AgGridReact<BundleSalesRow>>(null);

  const { data: summary, isLoading: summaryLoading } = useSalesSummary(filters);
  const { data: storeData, isLoading: storeLoading } = useSalesByStore(filters);
  const { data: productData, isLoading: productLoading } = useSalesByProduct(filters);
  const { data: categoryData, isLoading: categoryLoading } = useSalesByCategory(filters);
  const { data: cashierData, isLoading: cashierLoading } = useSalesByCashier(filters);
  const { data: paymentData, isLoading: paymentLoading } = useSalesByPaymentMethod(filters);
  const { data: hourlyData, isLoading: hourlyLoading } = useHourlySalesReport(filters);
  const { data: profitData, isLoading: profitLoading } = useProfitabilityReport(filters);
  const { data: bundleData, isLoading: bundleLoading } = useBundleSalesReport(filters);

  const summaryCards: SummaryCardItem[] = [
    { label: 'Toplam Satış', value: formatCurrency(summary?.totalSales ?? 0), icon: 'shopping-cart', iconColor: 'text-green-500' },
    { label: 'İşlem Sayısı', value: String(summary?.totalTransactions ?? 0), icon: 'bar-chart', iconColor: 'text-blue-500' },
    { label: 'Ortalama Sepet', value: formatCurrency(summary?.averageTicket ?? 0), icon: 'trending-up', iconColor: 'text-purple-500' },
    { label: 'Net Satış', value: formatCurrency(summary?.netSales ?? 0), icon: 'dollar-sign', iconColor: 'text-emerald-500' },
  ];

  return (
    <ReportLayout
      title="Satış Raporları"
      description="Mağaza, ürün, kategori, kasiyer ve ödeme bazlı satış analizi"
      filters={filters}
      onFiltersChange={setFilters}
      showCategoryFilter
      summaryCards={summaryCards}
      summaryLoading={summaryLoading}
    >
      <Tabs defaultValue="store">
        <TabsList className="flex-wrap">
          <TabsTrigger value="store">Mağaza Bazlı</TabsTrigger>
          <TabsTrigger value="product">Ürün Bazlı</TabsTrigger>
          <TabsTrigger value="category">Kategori Bazlı</TabsTrigger>
          <TabsTrigger value="cashier">Kasiyer Performansı</TabsTrigger>
          <TabsTrigger value="payment">Ödeme Yöntemi</TabsTrigger>
          <TabsTrigger value="hourly">Saatlik Yoğunluk</TabsTrigger>
          <TabsTrigger value="profit">Karlılık</TabsTrigger>
          <TabsTrigger value="bundle">Bundle Satış</TabsTrigger>
        </TabsList>

        <TabsContent value="store">
          {storeData && storeData.length > 0 && (
            <Card className="mb-4">
              <CardHeader><CardTitle className="text-base">Mağaza Satış Dağılımı</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={288}>
                  <BarChart data={storeData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="storeName" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`} />
                    <Tooltip formatter={(value) => [formatCurrency(Number(value)), 'Tutar']} contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
                    <Bar dataKey="totalSales" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
          <GridWrapper gridRef={storeGridRef} data={storeData} columns={storeColumns} loading={storeLoading} exportName="satis-magaza" />
        </TabsContent>

        <TabsContent value="product">
          <GridWrapper gridRef={productGridRef} data={productData} columns={productColumns} loading={productLoading} exportName="satis-urun" />
        </TabsContent>

        <TabsContent value="category">
          <GridWrapper gridRef={categoryGridRef} data={categoryData} columns={categoryColumns} loading={categoryLoading} exportName="satis-kategori" />
        </TabsContent>

        <TabsContent value="cashier">
          <GridWrapper gridRef={cashierGridRef} data={cashierData} columns={cashierColumns} loading={cashierLoading} exportName="satis-kasiyer" />
        </TabsContent>

        <TabsContent value="payment">
          {paymentLoading ? (
            <Card><CardContent className="p-6"><Skeleton className="h-72 w-full" /></CardContent></Card>
          ) : paymentData && paymentData.length > 0 ? (
            <Card>
              <CardHeader><CardTitle className="text-base">Ödeme Yöntemi Dağılımı</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie data={paymentData} dataKey="amount" nameKey="method" cx="50%" cy="45%" outerRadius={100} label={({ percent }) => `%${((percent ?? 0) * 100).toFixed(1)}`}>
                      {paymentData.map((_: PaymentMethodRow, i: number) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [formatCurrency(Number(value)), 'Tutar']} contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          ) : (
            <Card><CardContent className="flex h-72 items-center justify-center text-muted-foreground">Veri bulunamadı</CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="hourly">
          {hourlyLoading ? (
            <Card><CardContent className="p-6"><Skeleton className="h-72 w-full" /></CardContent></Card>
          ) : hourlyData && hourlyData.length > 0 ? (
            <Card>
              <CardHeader><CardTitle className="text-base">Saatlik Satış Yoğunluğu</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={hourlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`} />
                    <Tooltip
                      formatter={(value, name) => {
                        if (name === 'totalSales') return [formatCurrency(Number(value)), 'Tutar'];
                        return [String(value), 'İşlem Sayısı'];
                      }}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Bar dataKey="totalSales" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          ) : (
            <Card><CardContent className="flex h-72 items-center justify-center text-muted-foreground">Veri bulunamadı</CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="profit">
          <GridWrapper gridRef={profitGridRef} data={profitData} columns={profitabilityColumns} loading={profitLoading} exportName="satis-karlilik" />
        </TabsContent>

        <TabsContent value="bundle">
          <GridWrapper gridRef={bundleGridRef} data={bundleData} columns={bundleColumns} loading={bundleLoading} exportName="satis-bundle" />
        </TabsContent>
      </Tabs>
    </ReportLayout>
  );
}
