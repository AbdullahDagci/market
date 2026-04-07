import { useParams, useNavigate } from 'react-router-dom';
import {
  Pencil, Trash2, Barcode, Package, Truck, Tag, Hash,
  Layers, Scale, CalendarClock, ShieldCheck, Box, ClipboardList,
} from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { VariantManager } from '../components/VariantManager';
import { BundleBuilder } from '../components/BundleBuilder';
import { useProduct, useDeleteProduct } from '../hooks/useProducts';
import { ProductType } from '../types/product';
import type { ProductBarcodeDto } from '../types/product';
import { formatCurrency } from '../../../lib/utils/formatters';
import { useState } from 'react';

const PRODUCT_TYPE_LABELS: Record<string, string> = {
  [ProductType.Standard]: 'Standart',
  [ProductType.Variant]: 'Varyantlı',
  [ProductType.Bundle]: 'Paket',
  Simple: 'Standart',
  Variant: 'Varyantlı',
  Bundle: 'Paket',
  Weighted: 'Tartılı',
};

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading } = useProduct(id!);
  const deleteMutation = useDeleteProduct();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (!product) {
    return <div className="text-center text-muted-foreground">Ürün bulunamadı</div>;
  }

  const typeLabel = PRODUCT_TYPE_LABELS[product.productType] ?? product.productType;

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        description={`${product.code} — ${typeLabel}`}
        backTo="/catalog/products"
        actions={
          <div className="flex items-center gap-2">
            <Badge
              variant={product.isActive ? 'default' : 'secondary'}
              className={product.isActive ? 'bg-green-600 hover:bg-green-700' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'}
            >
              {product.isActive ? 'Aktif' : 'Pasif'}
            </Badge>
            <Button variant="outline" onClick={() => navigate(`/catalog/products/${id}/edit`)}>
              <Pencil className="mr-2 h-4 w-4" />
              Düzenle
            </Button>
            <Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Sil
            </Button>
          </div>
        }
      />

      {/* Summary Cards Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard icon={Layers} label="Tip" value={typeLabel} color="blue" />
        <SummaryCard icon={Tag} label="Kategori" value={product.categoryName ?? '-'} color="emerald" />
        <SummaryCard icon={ShieldCheck} label="Marka" value={product.brandName ?? '-'} color="violet" />
        <SummaryCard
          icon={Scale}
          label="KDV"
          value={product.taxRate != null ? `%${product.taxRate}` : '-'}
          color="amber"
        />
      </div>

      {/* Main Content: Sidebar + Sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Sidebar */}
        <div className="space-y-6 lg:col-span-1">
          {/* Genel Bilgiler */}
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Hash className="h-4 w-4 text-blue-500" />
                Genel Bilgiler
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <DetailItem label="Ürün Kodu" value={product.code} />
              <DetailItem label="Birim" value={product.unitSymbol ?? '-'} />
              <DetailItem label="KDV Profili" value={product.taxProfileName ?? '-'} />
              {product.description && (
                <div>
                  <p className="text-xs text-muted-foreground">Açıklama</p>
                  <p className="mt-0.5 text-sm leading-relaxed">{product.description}</p>
                </div>
              )}
              {product.tags.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground">Etiketler</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {product.tags.map((tag, i) => {
                      const tagColors = [
                        'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
                        'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
                        'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
                        'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
                        'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
                        'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
                      ];
                      return (
                        <Badge key={tag.id} variant="secondary" className={`text-xs ${tagColors[i % tagColors.length]}`}>
                          {tag.name}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stok Politikası */}
          <Card className="border-l-4 border-l-emerald-500">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Box className="h-4 w-4 text-emerald-500" />
                Stok Politikası
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {product.stockPolicy ? (
                <>
                  <DetailItem label="Min Stok" value={String(product.stockPolicy.minStockLevel)} />
                  <DetailItem label="Max Stok" value={String(product.stockPolicy.maxStockLevel)} />
                  <DetailItem label="Yeniden Sipariş" value={String(product.stockPolicy.reorderPoint)} />
                  <div className="flex items-center gap-4">
                    <TrackingBadge label="Lot" active={product.stockPolicy.lotTrackingRequired} />
                    <TrackingBadge label="SKT" active={product.stockPolicy.expiryTrackingRequired} />
                  </div>
                  {product.stockPolicy.shelfLifeDays > 0 && (
                    <DetailItem
                      label="Raf Ömrü"
                      value={`${product.stockPolicy.shelfLifeDays} gün`}
                    />
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Stok politikası tanımlanmamış.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Content Area */}
        <div className="space-y-6 lg:col-span-2">
          {/* Barkodlar */}
          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Barcode className="h-4 w-4 text-orange-500" />
                Barkodlar
                {product.barcodes.length > 0 && (
                  <Badge variant="secondary" className="ml-auto text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                    {product.barcodes.length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BarcodesSection barcodes={product.barcodes} />
            </CardContent>
          </Card>

          {/* Varyantlar */}
          {product.productType === ProductType.Variant && (
            <Card className="border-l-4 border-l-purple-500">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <ClipboardList className="h-4 w-4 text-purple-500" />
                  Varyantlar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <VariantManager productId={product.id} variants={product.variants} />
              </CardContent>
            </Card>
          )}

          {/* Bileşenler (Bundle) */}
          {product.productType === ProductType.Bundle && (
            <Card className="border-l-4 border-l-pink-500">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <Package className="h-4 w-4 text-pink-500" />
                  Bileşenler
                </CardTitle>
              </CardHeader>
              <CardContent>
                <BundleBuilder productId={product.id} bundleItems={product.bundleLines as any} />
              </CardContent>
            </Card>
          )}

          {/* Tedarikçiler */}
          <Card className="border-l-4 border-l-teal-500">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Truck className="h-4 w-4 text-teal-500" />
                Tedarikçiler
                {product.suppliers.length > 0 && (
                  <Badge variant="secondary" className="ml-auto text-xs bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                    {product.suppliers.length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SuppliersSection suppliers={product.suppliers} />
            </CardContent>
          </Card>

          {/* Stok Bilgileri Placeholder */}
          <Card className="border-l-4 border-l-slate-400">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <CalendarClock className="h-4 w-4 text-slate-400" />
                Stok Hareketleri
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Stok bilgileri envanter modülü tamamlandığında görüntülenecektir.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Ürünü Sil"
        description={`"${product.name}" ürününü silmek istediğinize emin misiniz?`}
        onConfirm={() =>
          deleteMutation.mutate(product.id, {
            onSuccess: () => navigate('/catalog/products'),
          })
        }
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}

/* ── Helper Components ──────────────────────────────────────────── */

const SUMMARY_COLORS = {
  blue: { bg: 'bg-blue-50 dark:bg-blue-950/40', icon: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800' },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', icon: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800' },
  violet: { bg: 'bg-violet-50 dark:bg-violet-950/40', icon: 'text-violet-600 dark:text-violet-400', border: 'border-violet-200 dark:border-violet-800' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-950/40', icon: 'text-amber-600 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800' },
} as const;

function SummaryCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  color: keyof typeof SUMMARY_COLORS;
}) {
  const c = SUMMARY_COLORS[color];
  return (
    <Card className={`${c.border}`}>
      <CardContent className={`flex items-center gap-3 rounded-lg py-4 ${c.bg}`}>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${c.bg}`}>
          <Icon className={`h-5 w-5 ${c.icon}`} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={`truncate text-sm font-bold`}>{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-medium">{value}</span>
    </div>
  );
}

function TrackingBadge({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        active
          ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400'
          : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-green-500' : 'bg-gray-400'}`} />
      {label}: {active ? 'Evet' : 'Hayır'}
    </span>
  );
}

function BarcodesSection({ barcodes }: { barcodes: ProductBarcodeDto[] }) {
  if (barcodes.length === 0) {
    return <p className="text-sm text-muted-foreground">Bu ürüne ait barkod bulunamadı.</p>;
  }

  const typeLabels: Record<string, string> = {
    EAN13: 'EAN-13', EAN8: 'EAN-8', Code128: 'Code 128', UPC: 'UPC',
    Internal: 'Dahili', WeightedPrefix: 'Tartılı',
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 font-medium">Barkod</th>
            <th className="pb-2 font-medium">Tip</th>
            <th className="pb-2 font-medium">Birim</th>
            <th className="pb-2 font-medium">Miktar</th>
            <th className="pb-2 font-medium">Varsayılan</th>
          </tr>
        </thead>
        <tbody>
          {barcodes.map((b, i) => (
            <tr key={b.id} className={`border-b last:border-b-0 ${i % 2 === 0 ? 'bg-muted/30' : ''}`}>
              <td className="py-2.5 font-mono text-orange-600 dark:text-orange-400">{b.barcode}</td>
              <td className="py-2.5">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">
                  {typeLabels[b.barcodeType] ?? b.barcodeType}
                </span>
              </td>
              <td className="py-2.5">{b.unitName ?? '-'}</td>
              <td className="py-2.5">{b.quantity ?? 1}</td>
              <td className="py-2.5">
                <Badge
                  variant={b.isDefault ? 'default' : 'secondary'}
                  className={b.isDefault ? 'bg-green-600 hover:bg-green-700' : ''}
                >
                  {b.isDefault ? 'Evet' : 'Hayır'}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SuppliersSection({ suppliers }: { suppliers: any[] }) {
  if (suppliers.length === 0) {
    return <p className="text-sm text-muted-foreground">Bu ürüne ait tedarikçi bulunamadı.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="pb-2 font-medium">Tedarikçi Ürün Kodu</th>
            <th className="pb-2 font-medium text-right">Son Alış Fiyatı</th>
            <th className="pb-2 font-medium text-right">Min Sipariş</th>
            <th className="pb-2 font-medium text-right">Teslim Süresi</th>
            <th className="pb-2 font-medium">Tercih</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.map((s, i) => (
            <tr key={s.id} className={`border-b last:border-b-0 ${i % 2 === 0 ? 'bg-muted/30' : ''}`}>
              <td className="py-2.5 font-medium">{s.supplierProductCode ?? '-'}</td>
              <td className="py-2.5 text-right font-mono text-emerald-600 dark:text-emerald-400">{formatCurrency(s.lastPurchasePrice)}</td>
              <td className="py-2.5 text-right">{s.minOrderQuantity}</td>
              <td className="py-2.5 text-right">{s.leadTimeDays} gün</td>
              <td className="py-2.5">
                <Badge
                  variant={s.isPreferred ? 'default' : 'secondary'}
                  className={s.isPreferred ? 'bg-teal-600 hover:bg-teal-700' : ''}
                >
                  {s.isPreferred ? 'Tercihli' : '-'}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
