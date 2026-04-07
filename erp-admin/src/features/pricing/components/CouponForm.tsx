import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { RefreshCw } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { DatePicker } from '../../../components/form/DatePicker';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import type { CouponType, UsageType, CreateCouponRequest } from '../types/coupon';
import { productApi } from '../../catalog/api/productApi';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';

const couponSchema = z.object({
  code: z.string().min(1, 'Kupon kodu giriniz'),
  name: z.string().min(1, 'Kupon adı giriniz'),
  description: z.string().optional(),
  couponType: z.enum(['PercentageDiscount', 'FixedAmountDiscount', 'FreeProduct'] as const, {
    errorMap: () => ({ message: 'Kupon tipi seçiniz' }),
  }),
  discountValue: z.number().min(0, 'Geçerli bir değer giriniz'),
  maxDiscountAmount: z.number().optional(),
  minCartTotal: z.number().optional(),
  usageType: z.enum(['SingleUse', 'MultiUse', 'PerCustomer'] as const, {
    errorMap: () => ({ message: 'Kullanım tipi seçiniz' }),
  }),
  maxUsageCount: z.number().optional(),
  maxUsagePerCustomer: z.number().optional(),
  startDate: z.date({ required_error: 'Başlangıç tarihi seçiniz' }),
  endDate: z.date({ required_error: 'Bitiş tarihi seçiniz' }),
  storeIds: z.array(z.string()),
  categoryIds: z.array(z.string()),
  productIds: z.array(z.string()),
});

type FormData = z.infer<typeof couponSchema>;

const COUPON_TYPE_OPTIONS = [
  { value: 'PercentageDiscount', label: 'Yüzde İndirim (%)' },
  { value: 'FixedAmountDiscount', label: 'Sabit Tutar İndirim (TL)' },
  { value: 'FreeProduct', label: 'Hediye Ürün' },
];

const USAGE_TYPE_OPTIONS = [
  { value: 'SingleUse', label: 'Tek Kullanım' },
  { value: 'MultiUse', label: 'Çoklu Kullanım' },
  { value: 'PerCustomer', label: 'Müşteri Başına' },
];

function generateCouponCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

interface CouponFormProps {
  defaultValues?: Partial<FormData> & {
    storeOptions?: { value: string; label: string }[];
    categoryOptions?: { value: string; label: string }[];
    productOptions?: { value: string; label: string }[];
  };
  onSubmit: (data: CreateCouponRequest) => void;
  onCancel: () => void;
  isLoading: boolean;
}

export function CouponForm({ defaultValues, onSubmit, onCancel, isLoading }: CouponFormProps) {
  const [autoCode, setAutoCode] = useState(!defaultValues?.code);

  const form = useForm<FormData>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: '',
      name: '',
      description: '',
      couponType: undefined as unknown as CouponType,
      discountValue: 0,
      usageType: undefined as unknown as UsageType,
      storeIds: [],
      categoryIds: [],
      productIds: [],
      ...defaultValues,
    },
  });

  const watchType = form.watch('couponType');
  const watchUsageType = form.watch('usageType');

  const [selectedStores, setSelectedStores] = useState<{ value: string; label: string }[]>(
    () => defaultValues?.storeOptions ?? []
  );
  const [selectedCategories, setSelectedCategories] = useState<{ value: string; label: string }[]>(
    () => defaultValues?.categoryOptions ?? []
  );
  const [selectedProducts, setSelectedProducts] = useState<{ value: string; label: string }[]>(
    () => defaultValues?.productOptions ?? []
  );

  const handleFormSubmit = form.handleSubmit((data) => {
    onSubmit({
      code: data.code,
      name: data.name,
      description: data.description,
      couponType: data.couponType,
      discountValue: data.discountValue,
      maxDiscountAmount: data.maxDiscountAmount,
      minCartTotal: data.minCartTotal,
      usageType: data.usageType,
      maxUsageCount: data.maxUsageCount,
      maxUsagePerCustomer: data.maxUsagePerCustomer,
      startDate: data.startDate.toISOString(),
      endDate: data.endDate.toISOString(),
      storeIds: data.storeIds.length > 0 ? data.storeIds : undefined,
      categoryIds: data.categoryIds.length > 0 ? data.categoryIds : undefined,
      productIds: data.productIds.length > 0 ? data.productIds : undefined,
    });
  });

  const handleGenerateCode = () => {
    const code = generateCouponCode();
    form.setValue('code', code, { shouldValidate: true });
  };

  const loadStoreOptions = async (input: string) => {
    const res = await apiClient.get('/stores', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  };

  const loadProductOptions = async (input: string) => {
    const products = await productApi.search(input);
    return products.map((p) => ({ value: p.id, label: `${p.code} — ${p.name}` }));
  };

  const loadCategoryOptions = async (input: string) => {
    const res = await apiClient.get('/categories', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  };

  const discountLabel =
    watchType === 'PercentageDiscount'
      ? 'İndirim %'
      : watchType === 'FixedAmountDiscount'
        ? 'İndirim Tutarı (TL)'
        : 'İndirim Değeri';

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      {/* Temel Bilgiler */}
      <Card>
        <CardHeader>
          <CardTitle>Temel Bilgiler</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label="Kupon Kodu" required error={form.formState.errors.code?.message}>
              <div className="flex gap-2">
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-sm">
                    <input
                      type="checkbox"
                      checked={autoCode}
                      onChange={(e) => {
                        setAutoCode(e.target.checked);
                        if (e.target.checked) handleGenerateCode();
                      }}
                      className="rounded border-input"
                    />
                    Otomatik
                  </label>
                </div>
                <input
                  {...form.register('code')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="KUPON001"
                  readOnly={autoCode}
                />
                {autoCode && (
                  <Button type="button" variant="outline" size="icon" onClick={handleGenerateCode}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </FormField>
            <FormField label="Kupon Adı" required error={form.formState.errors.name?.message}>
              <input
                {...form.register('name')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Kupon adı"
              />
            </FormField>
          </div>
          <FormField label="Açıklama">
            <textarea
              {...form.register('description')}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="Kupon açıklaması"
            />
          </FormField>
        </CardContent>
      </Card>

      {/* İndirim Ayarları */}
      <Card>
        <CardHeader>
          <CardTitle>İndirim Ayarları</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField label="Kupon Tipi" required error={form.formState.errors.couponType?.message}>
            <SearchableSelect
              options={COUPON_TYPE_OPTIONS}
              value={COUPON_TYPE_OPTIONS.find((o) => o.value === watchType) ?? null}
              onChange={(option) =>
                form.setValue('couponType', option?.value as CouponType, { shouldValidate: true })
              }
              placeholder="Kupon tipi seçiniz..."
            />
          </FormField>

          {watchType && watchType !== 'FreeProduct' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label={discountLabel} required error={form.formState.errors.discountValue?.message}>
                {watchType === 'PercentageDiscount' ? (
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={form.watch('discountValue') ?? ''}
                    onChange={(e) =>
                      form.setValue('discountValue', e.target.value ? Number(e.target.value) : 0, {
                        shouldValidate: true,
                      })
                    }
                    placeholder="10"
                  />
                ) : (
                  <CurrencyInput
                    value={form.watch('discountValue')}
                    onChange={(val) => form.setValue('discountValue', val ?? 0, { shouldValidate: true })}
                  />
                )}
              </FormField>

              {watchType === 'PercentageDiscount' && (
                <FormField label="Maks. İndirim Tutarı (TL)" description="Yüzde indirimin üst limiti">
                  <CurrencyInput
                    value={form.watch('maxDiscountAmount')}
                    onChange={(val) => form.setValue('maxDiscountAmount', val)}
                  />
                </FormField>
              )}
            </div>
          )}

          <FormField label="Min. Sepet Tutarı (TL)" description="Kuponun geçerli olması için minimum sepet tutarı">
            <CurrencyInput
              value={form.watch('minCartTotal')}
              onChange={(val) => form.setValue('minCartTotal', val)}
            />
          </FormField>
        </CardContent>
      </Card>

      {/* Kullanım Ayarları */}
      <Card>
        <CardHeader>
          <CardTitle>Kullanım Ayarları</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField label="Kullanım Tipi" required error={form.formState.errors.usageType?.message}>
            <SearchableSelect
              options={USAGE_TYPE_OPTIONS}
              value={USAGE_TYPE_OPTIONS.find((o) => o.value === watchUsageType) ?? null}
              onChange={(option) =>
                form.setValue('usageType', option?.value as UsageType, { shouldValidate: true })
              }
              placeholder="Kullanım tipi seçiniz..."
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(watchUsageType === 'MultiUse' || watchUsageType === 'PerCustomer') && (
              <FormField label="Maks. Kullanım Sayısı" description="Toplam kaç kez kullanılabilir">
                <input
                  type="number"
                  min="1"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.watch('maxUsageCount') ?? ''}
                  onChange={(e) =>
                    form.setValue('maxUsageCount', e.target.value ? Number(e.target.value) : undefined)
                  }
                  placeholder="100"
                />
              </FormField>
            )}

            {watchUsageType === 'PerCustomer' && (
              <FormField label="Müşteri Başına Maks." description="Her müşteri kaç kez kullanabilir">
                <input
                  type="number"
                  min="1"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.watch('maxUsagePerCustomer') ?? ''}
                  onChange={(e) =>
                    form.setValue('maxUsagePerCustomer', e.target.value ? Number(e.target.value) : undefined)
                  }
                  placeholder="1"
                />
              </FormField>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label="Başlangıç Tarihi" required error={form.formState.errors.startDate?.message}>
              <DatePicker
                value={form.watch('startDate')}
                onChange={(date) => form.setValue('startDate', date!, { shouldValidate: true })}
              />
            </FormField>
            <FormField label="Bitiş Tarihi" required error={form.formState.errors.endDate?.message}>
              <DatePicker
                value={form.watch('endDate')}
                onChange={(date) => form.setValue('endDate', date!, { shouldValidate: true })}
              />
            </FormField>
          </div>
        </CardContent>
      </Card>

      {/* Kapsam */}
      <Card>
        <CardHeader>
          <CardTitle>Kapsam (Opsiyonel)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField label="Mağazalar" description="Boş bırakılırsa tüm mağazalarda geçerli olur">
            <AsyncSelect
              loadOptions={loadStoreOptions}
              value={selectedStores.length > 0 ? selectedStores[selectedStores.length - 1] : null}
              onChange={(option) => {
                if (option && !selectedStores.find((s) => s.value === option.value)) {
                  const updated = [...selectedStores, option];
                  setSelectedStores(updated);
                  form.setValue('storeIds', updated.map((s) => s.value));
                }
              }}
              placeholder="Mağaza ara ve ekle..."
            />
          </FormField>
          {selectedStores.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedStores.map((store) => (
                <span
                  key={store.value}
                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm"
                >
                  {store.label}
                  <button
                    type="button"
                    className="ml-1 text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      const updated = selectedStores.filter((s) => s.value !== store.value);
                      setSelectedStores(updated);
                      form.setValue('storeIds', updated.map((s) => s.value));
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <FormField label="Kategoriler" description="Boş bırakılırsa tüm kategorilerde geçerli olur">
            <AsyncSelect
              loadOptions={loadCategoryOptions}
              value={selectedCategories.length > 0 ? selectedCategories[selectedCategories.length - 1] : null}
              onChange={(option) => {
                if (option && !selectedCategories.find((c) => c.value === option.value)) {
                  const updated = [...selectedCategories, option];
                  setSelectedCategories(updated);
                  form.setValue('categoryIds', updated.map((c) => c.value));
                }
              }}
              placeholder="Kategori ara ve ekle..."
            />
          </FormField>
          {selectedCategories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedCategories.map((cat) => (
                <span
                  key={cat.value}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-3 py-1 text-sm"
                >
                  {cat.label}
                  <button
                    type="button"
                    className="ml-1 text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      const updated = selectedCategories.filter((c) => c.value !== cat.value);
                      setSelectedCategories(updated);
                      form.setValue('categoryIds', updated.map((c) => c.value));
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <FormField label="Ürünler" description="Boş bırakılırsa tüm ürünlerde geçerli olur">
            <AsyncSelect
              loadOptions={loadProductOptions}
              value={selectedProducts.length > 0 ? selectedProducts[selectedProducts.length - 1] : null}
              onChange={(option) => {
                if (option && !selectedProducts.find((p) => p.value === option.value)) {
                  const updated = [...selectedProducts, option];
                  setSelectedProducts(updated);
                  form.setValue('productIds', updated.map((p) => p.value));
                }
              }}
              placeholder="Ürün ara ve ekle..."
            />
          </FormField>
          {selectedProducts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedProducts.map((product) => (
                <span
                  key={product.value}
                  className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-3 py-1 text-sm"
                >
                  {product.label}
                  <button
                    type="button"
                    className="ml-1 text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      const updated = selectedProducts.filter((p) => p.value !== product.value);
                      setSelectedProducts(updated);
                      form.setValue('productIds', updated.map((p) => p.value));
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <FormActions
        onSave={handleFormSubmit}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={form.formState.isDirty}
      />
    </form>
  );
}
