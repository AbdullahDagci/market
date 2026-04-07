import { useParams, useNavigate } from 'react-router-dom';
import { Ban } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { CouponForm } from '../components/CouponForm';
import { useCoupon, useUpdateCoupon, useDeactivateCoupon } from '../hooks/useCoupons';
import { formatDate, formatCurrency } from '../../../lib/utils/formatters';
import type { CreateCouponRequest, CouponType } from '../types/coupon';
import { useState } from 'react';

const TYPE_LABELS: Record<CouponType, string> = {
  PercentageDiscount: 'Yüzde İndirim',
  FixedAmountDiscount: 'Sabit Tutar İndirim',
  FreeProduct: 'Hediye Ürün',
};

export default function CouponDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: coupon, isLoading } = useCoupon(id ?? '');
  const updateMutation = useUpdateCoupon(id ?? '');
  const deactivateMutation = useDeactivateCoupon();
  const [showDeactivate, setShowDeactivate] = useState(false);

  if (isLoading) return <PageSkeleton />;

  if (!coupon) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Kupon bulunamadı.</p>
      </div>
    );
  }

  const handleSubmit = (data: CreateCouponRequest) => {
    updateMutation.mutate(data, {
      onSuccess: () => navigate('/sales/coupons'),
    });
  };

  const defaultValues = {
    code: coupon.code,
    name: coupon.name,
    description: coupon.description ?? '',
    couponType: coupon.couponType,
    discountValue: coupon.discountValue,
    maxDiscountAmount: coupon.maxDiscountAmount ?? undefined,
    minCartTotal: coupon.minCartTotal ?? undefined,
    usageType: coupon.usageType,
    maxUsageCount: coupon.maxUsageCount ?? undefined,
    maxUsagePerCustomer: coupon.maxUsagePerCustomer ?? undefined,
    startDate: new Date(coupon.startDate),
    endDate: new Date(coupon.endDate),
    storeIds: [] as string[],
    categoryIds: [] as string[],
    productIds: [] as string[],
  };

  const discountDisplay =
    coupon.couponType === 'PercentageDiscount'
      ? `%${coupon.discountValue}`
      : coupon.couponType === 'FixedAmountDiscount'
        ? formatCurrency(coupon.discountValue)
        : '-';

  const usagePercent =
    coupon.maxUsageCount != null && coupon.maxUsageCount > 0
      ? Math.round((coupon.currentUsageCount / coupon.maxUsageCount) * 100)
      : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={coupon.name}
        description={`${coupon.code} — ${TYPE_LABELS[coupon.couponType]}`}
        backTo="/sales/coupons"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={coupon.isActive ? 'default' : 'secondary'}>
              {coupon.isActive ? 'Aktif' : 'Pasif'}
            </Badge>
            {coupon.isActive && (
              <Button variant="outline" size="sm" onClick={() => setShowDeactivate(true)}>
                <Ban className="mr-2 h-4 w-4" />
                Devre Dışı Bırak
              </Button>
            )}
          </div>
        }
      />

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Bilgi</TabsTrigger>
          <TabsTrigger value="stats">Kullanım İstatistikleri</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-6">
          <CouponForm
            defaultValues={defaultValues}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/sales/coupons')}
            isLoading={updateMutation.isPending}
          />
        </TabsContent>

        <TabsContent value="stats" className="mt-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Toplam Kullanım */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Toplam Kullanım
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{coupon.currentUsageCount}</div>
                {coupon.maxUsageCount != null && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Limit: {coupon.maxUsageCount}</span>
                      <span>{usagePercent}%</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${Math.min(usagePercent ?? 0, 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* İndirim Bilgisi */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  İndirim
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{discountDisplay}</div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {TYPE_LABELS[coupon.couponType]}
                </p>
                {coupon.maxDiscountAmount != null && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    Maks. {formatCurrency(coupon.maxDiscountAmount)}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Geçerlilik */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Geçerlilik Süresi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold">
                  {formatDate(coupon.startDate)}
                </div>
                <div className="text-sm text-muted-foreground">
                  - {formatDate(coupon.endDate)}
                </div>
                {coupon.minCartTotal != null && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Min. sepet: {formatCurrency(coupon.minCartTotal)}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Kullanım Detayı Bilgi Kartı */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Kullanım Detayları</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 font-medium">Metrik</th>
                      <th className="pb-2 font-medium text-right">Değer</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="py-2">Toplam Kullanım</td>
                      <td className="py-2 text-right font-medium">{coupon.currentUsageCount}</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Maks. Kullanım Limiti</td>
                      <td className="py-2 text-right font-medium">
                        {coupon.maxUsageCount ?? 'Limitsiz'}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Müşteri Başına Maks.</td>
                      <td className="py-2 text-right font-medium">
                        {coupon.maxUsagePerCustomer ?? 'Limitsiz'}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Kupon Tipi</td>
                      <td className="py-2 text-right font-medium">
                        {TYPE_LABELS[coupon.couponType]}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Oluşturulma Tarihi</td>
                      <td className="py-2 text-right font-medium">{formatDate(coupon.createdAt)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Deactivate Confirm */}
      <ConfirmDialog
        open={showDeactivate}
        onOpenChange={() => setShowDeactivate(false)}
        title="Kuponu Devre Dışı Bırak"
        description="Bu kuponu devre dışı bırakmak istediğinize emin misiniz? Kupon artık kullanılamayacaktır."
        variant="destructive"
        confirmLabel="Devre Dışı Bırak"
        onConfirm={() => {
          deactivateMutation.mutate(id!, {
            onSuccess: () => setShowDeactivate(false),
          });
        }}
        isLoading={deactivateMutation.isPending}
      />
    </div>
  );
}
