import { useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Card, CardContent } from '../../../components/ui/card';
import { FormField } from '../../../components/form/FormField';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { DatePicker } from '../../../components/form/DatePicker';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { MultiStepForm } from '../../../components/form/MultiStepForm';
import { UnsavedChangesGuard } from '../../../components/form/UnsavedChangesGuard';
import { formatCurrency } from '../../../lib/utils/formatters';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';
import type { CreatePurchaseOrderRequest } from '../types/procurement';

const priceSourceMap: Record<string, number> = { manual: 0, rfq: 1, contract: 2 };

const itemSchema = z.object({
  productId: z.string().min(1, 'Ürün seçiniz'),
  productLabel: z.string().optional(),
  quantity: z.number({ error: 'Miktar giriniz' }).min(1, 'Miktar en az 1'),
  unitPrice: z.number({ error: 'Birim fiyat giriniz' }).min(0, 'Fiyat 0 veya üzeri olmalı'),
  vatRate: z.number().min(0).max(100),
});

const schema = z.object({
  priceSource: z.enum(['manual', 'rfq', 'contract']),
  rfqId: z.string().optional(),
  contractId: z.string().optional(),
  supplierId: z.string().min(1, 'Tedarikçi seçiniz'),
  supplierLabel: z.string().optional(),
  deliveryLocationId: z.string().min(1, 'Depo seçiniz'),
  deliveryLocationLabel: z.string().optional(),
  expectedDelivery: z.date({ error: 'Teslim tarihi zorunludur' }),
  notes: z.string().optional(),
  items: z.array(itemSchema).min(1, 'En az bir kalem ekleyiniz'),
});

type FormValues = z.infer<typeof schema>;

const priceSourceOptions = [
  { value: 'manual', label: 'Manuel' },
  { value: 'rfq', label: 'Tekliften' },
  { value: 'contract', label: 'Sözleşmeden' },
];

const vatOptions = [
  { value: 0, label: '%0' },
  { value: 1, label: '%1' },
  { value: 10, label: '%10' },
  { value: 20, label: '%20' },
];

type PriceSourceUI = 'manual' | 'rfq' | 'contract';

interface PurchaseOrderWizardProps {
  defaultValues?: {
    priceSource?: PriceSourceUI;
    rfqId?: string;
    contractId?: string;
    supplierId?: string;
    supplierLabel?: string;
    deliveryLocationId?: string;
    deliveryLocationLabel?: string;
    expectedDelivery?: string;
    notes?: string;
    items?: { productId: string; productLabel?: string; quantity: number; unitPrice: number; vatRate: number }[];
  };
  onSubmit: (data: CreatePurchaseOrderRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function PurchaseOrderWizard({ defaultValues, onSubmit, onCancel, isLoading }: PurchaseOrderWizardProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      priceSource: defaultValues?.priceSource ?? 'manual',
      rfqId: defaultValues?.rfqId ?? '',
      contractId: defaultValues?.contractId ?? '',
      supplierId: defaultValues?.supplierId ?? '',
      supplierLabel: defaultValues?.supplierLabel ?? '',
      deliveryLocationId: defaultValues?.deliveryLocationId ?? '',
      deliveryLocationLabel: defaultValues?.deliveryLocationLabel ?? '',
      expectedDelivery: defaultValues?.expectedDelivery ? new Date(defaultValues.expectedDelivery) : undefined,
      notes: defaultValues?.notes ?? '',
      items: defaultValues?.items ?? [],
    },
  });

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    trigger,
    formState: { errors, isDirty },
  } = form;

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const priceSource = watch('priceSource');
  const isFromSource = priceSource === 'rfq' || priceSource === 'contract';

  const loadSuppliers = useCallback(async (inputValue: string) => {
    const res = await apiClient.get('/suppliers', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  }, []);

  const loadWarehouses = useCallback(async (inputValue: string) => {
    const res = await apiClient.get('/warehouses', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  }, []);

  const loadProducts = useCallback(async (inputValue: string) => {
    const res = await apiClient.get('/products', { params: { search: inputValue, pageSize: 20 } });
    return toSelectOptions(res, 'id', (p) => `${p.code ?? ''} - ${p.name}`);
  }, []);

  const handleComplete = () => {
    handleSubmit((values) => {
      onSubmit({
        supplierId: values.supplierId,
        expectedDeliveryDate: format(values.expectedDelivery, 'yyyy-MM-dd'),
        warehouseId: values.deliveryLocationId,
        notes: values.notes || undefined,
        priceSource: priceSourceMap[values.priceSource] ?? 0,
        quotationResponseId: values.rfqId || undefined,
        purchaseContractId: values.contractId || undefined,
        lines: values.items.map((item) => ({
          productId: item.productId,
          orderedQuantity: item.quantity,
          // Backend'e KDV hariç fiyat gönder
          unitPrice: item.vatRate > 0
            ? item.unitPrice / (1 + item.vatRate / 100)
            : item.unitPrice,
        })),
      });
    })();
  };

  // Compute totals for summary
  const items = watch('items');
  // Fiyatlar KDV dahil girilir
  const grandTotal = items.reduce((sum, item) => sum + (item.quantity || 0) * (item.unitPrice || 0), 0);
  const vatTotal = items.reduce((sum, item) => {
    const vatRate = item.vatRate || 0;
    const lineTotal = (item.quantity || 0) * (item.unitPrice || 0);
    return sum + lineTotal - lineTotal / (1 + vatRate / 100);
  }, 0);
  const subtotal = grandTotal - vatTotal;

  const priceSourceBadgeClass =
    priceSource === 'rfq'
      ? 'bg-blue-100 text-blue-700'
      : priceSource === 'contract'
        ? 'bg-purple-100 text-purple-700'
        : 'bg-gray-100 text-gray-700';

  const steps = [
    {
      title: 'Kaynak Seçimi',
      description: 'Fiyat kaynağını belirleyin',
      content: (
        <div className="space-y-4">
          <FormField label="Fiyat Kaynağı" required>
            <SearchableSelect
              options={priceSourceOptions}
              value={priceSourceOptions.find((o) => o.value === priceSource) ?? null}
              onChange={(opt) => setValue('priceSource', (opt?.value ?? 'manual') as PriceSourceUI, { shouldDirty: true })}
              placeholder="Kaynak seçin"
            />
          </FormField>

          {priceSource === 'rfq' && (
            <FormField label="Teklif Talebi (RFQ)">
              <Input {...register('rfqId')} placeholder="RFQ ID giriniz" />
            </FormField>
          )}

          {priceSource === 'contract' && (
            <FormField label="Sözleşme">
              <Input {...register('contractId')} placeholder="Sözleşme ID giriniz" />
            </FormField>
          )}
        </div>
      ),
      validate: async () => {
        return await trigger('priceSource');
      },
    },
    {
      title: 'Tedarikçi & Depo',
      description: 'Tedarikçi ve hedef depo',
      content: (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField label="Tedarikçi" required error={errors.supplierId?.message}>
            <AsyncSelect
              loadOptions={loadSuppliers}
              value={
                watch('supplierId')
                  ? { value: watch('supplierId'), label: watch('supplierLabel') ?? '' }
                  : null
              }
              onChange={(opt) => {
                setValue('supplierId', opt?.value ?? '', { shouldDirty: true });
                setValue('supplierLabel', opt?.label ?? '', { shouldDirty: true });
              }}
              placeholder="Tedarikçi ara..."
            />
          </FormField>

          <FormField label="Hedef Depo" required error={errors.deliveryLocationId?.message}>
            <AsyncSelect
              loadOptions={loadWarehouses}
              value={
                watch('deliveryLocationId')
                  ? { value: watch('deliveryLocationId'), label: watch('deliveryLocationLabel') ?? '' }
                  : null
              }
              onChange={(opt) => {
                setValue('deliveryLocationId', opt?.value ?? '', { shouldDirty: true });
                setValue('deliveryLocationLabel', opt?.label ?? '', { shouldDirty: true });
              }}
              placeholder="Depo ara..."
            />
          </FormField>

          <FormField label="Beklenen Teslim Tarihi" required error={errors.expectedDelivery?.message}>
            <DatePicker
              value={watch('expectedDelivery')}
              onChange={(d) => setValue('expectedDelivery', d as Date, { shouldDirty: true })}
              placeholder="Tarih seçin"
            />
          </FormField>

          <FormField label="Notlar" error={errors.notes?.message}>
            <Input {...register('notes')} placeholder="Sipariş notları" />
          </FormField>
        </div>
      ),
      validate: async () => {
        return await trigger(['supplierId', 'deliveryLocationId', 'expectedDelivery']);
      },
    },
    {
      title: 'Kalemler',
      description: 'Ürün ve miktar bilgileri',
      content: (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Sipariş Kalemleri</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ productId: '', productLabel: '', quantity: 1, unitPrice: 0, vatRate: 10 })}
            >
              <Plus className="mr-1 h-4 w-4" />
              Kalem Ekle
            </Button>
          </div>

          {errors.items?.message && (
            <p className="text-sm text-red-500">{errors.items.message}</p>
          )}

          {fields.length > 0 && (
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Ürün *</th>
                    <th className="px-3 py-2 text-left font-medium w-28">Miktar *</th>
                    <th className="px-3 py-2 text-left font-medium w-36">KDV Dahil Fiyat *</th>
                    <th className="px-3 py-2 text-left font-medium w-24">KDV %</th>
                    <th className="px-3 py-2 text-right font-medium w-32">Tutar</th>
                    <th className="px-3 py-2 w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {fields.map((field, index) => {
                    const qty = watch(`items.${index}.quantity`) || 0;
                    const price = watch(`items.${index}.unitPrice`) || 0;
                    const vat = watch(`items.${index}.vatRate`) || 0;
                    const lineTotal = qty * price; // Fiyat zaten KDV dahil

                    return (
                      <tr key={field.id}>
                        <td className="px-3 py-2">
                          <AsyncSelect
                            loadOptions={loadProducts}
                            value={
                              watch(`items.${index}.productId`)
                                ? { value: watch(`items.${index}.productId`), label: watch(`items.${index}.productLabel`) ?? '' }
                                : null
                            }
                            onChange={async (opt) => {
                              setValue(`items.${index}.productId`, opt?.value ?? '', { shouldDirty: true });
                              setValue(`items.${index}.productLabel`, opt?.label ?? '', { shouldDirty: true });
                              // Ürün seçilince KDV oranını otomatik getir
                              if (opt?.value) {
                                try {
                                  const res = await apiClient.get(`/products/${opt.value}`);
                                  const prod = (res as any)?.data ?? res;
                                  const rate = prod?.taxRate ?? 0;
                                  setValue(`items.${index}.vatRate`, Number(rate), { shouldDirty: true });
                                } catch { /* KDV oranı alınamadı */ }
                              }
                            }}
                            placeholder="Ürün adı veya barkod ile ara..."
                            isDisabled={isFromSource}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            min={1}
                            {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                            className="w-24"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <CurrencyInput
                            value={watch(`items.${index}.unitPrice`)}
                            onChange={(val) => setValue(`items.${index}.unitPrice`, val ?? 0, { shouldDirty: true })}
                            disabled={isFromSource}
                          />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">
                            %{vat}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right font-medium">{formatCurrency(lineTotal)}</td>
                        <td className="px-3 py-2">
                          <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ),
      validate: async () => {
        return await trigger('items');
      },
    },
    {
      title: 'Özet',
      description: 'Siparişi gözden geçirin',
      content: (
        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Fiyat Kaynağı</p>
                  <Badge className={priceSourceBadgeClass}>
                    {priceSource === 'manual' ? 'Manuel' : priceSource === 'rfq' ? 'Tekliften' : 'Sözleşmeden'}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tedarikçi</p>
                  <p className="font-medium">{watch('supplierLabel') || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Hedef Depo</p>
                  <p className="font-medium">{watch('deliveryLocationLabel') || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Beklenen Teslim</p>
                  <p className="font-medium">{watch('expectedDelivery') ? format(watch('expectedDelivery'), 'dd.MM.yyyy') : '-'}</p>
                </div>
                {watch('notes') && (
                  <div>
                    <p className="text-sm text-muted-foreground">Notlar</p>
                    <p className="font-medium">{watch('notes')}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h4 className="mb-4 text-sm font-medium">Kalemler ({items.length})</h4>
              <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Ürün</th>
                      <th className="px-3 py-2 text-right font-medium">Miktar</th>
                      <th className="px-3 py-2 text-right font-medium">Birim Fiyat</th>
                      <th className="px-3 py-2 text-right font-medium">KDV</th>
                      <th className="px-3 py-2 text-right font-medium">Tutar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {items.map((item, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2">{item.productLabel || item.productId}</td>
                        <td className="px-3 py-2 text-right">{item.quantity}</td>
                        <td className="px-3 py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                        <td className="px-3 py-2 text-right">%{item.vatRate}</td>
                        <td className="px-3 py-2 text-right font-medium">
                          {formatCurrency(item.quantity * item.unitPrice * (1 + item.vatRate / 100))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 space-y-1 text-right text-sm">
                <p>
                  Ara Toplam: <span className="font-medium">{formatCurrency(subtotal)}</span>
                </p>
                <p>
                  KDV Toplam: <span className="font-medium">{formatCurrency(vatTotal)}</span>
                </p>
                <p className="text-base font-bold">
                  Genel Toplam: {formatCurrency(grandTotal)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <>
      <UnsavedChangesGuard isDirty={isDirty} />
      <MultiStepForm
        steps={steps}
        onComplete={handleComplete}
        onCancel={onCancel}
        completeButtonLabel={isLoading ? 'Kaydediliyor...' : 'Siparişi Oluştur'}
      />
    </>
  );
}
