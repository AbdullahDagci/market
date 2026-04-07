import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { FormField } from '../../../components/form/FormField';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { useRfq, useSubmitQuote, useConvertRfqToPo } from '../hooks/useProcurement';
import { QuotationComparison } from '../components/QuotationComparison';
import { formatCurrency } from '../../../lib/utils/formatters';

const STATUS_MAP: Record<string, string> = { open: 'Açık', closed: 'Kapalı', converted: 'Dönüştürüldü' };
const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700 border-blue-200',
  closed: 'bg-gray-100 text-gray-700 border-gray-200',
  converted: 'bg-green-100 text-green-700 border-green-200',
};

const quoteItemSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  unitPrice: z.number({ error: 'Fiyat giriniz' }).min(0),
  deliveryDays: z.number({ error: 'Gün giriniz' }).min(0),
});

const quoteSchema = z.object({
  supplierId: z.string().min(1, 'Tedarikçi seçiniz'),
  supplierLabel: z.string().optional(),
  items: z.array(quoteItemSchema).min(1),
  paymentTerms: z.string().optional(),
  totalAmount: z.number().min(0),
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

export default function RfqDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: rfq, isLoading } = useRfq(id!);
  const submitQuoteMutation = useSubmitQuote(id!);
  const convertMutation = useConvertRfqToPo(id!);

  const [showQuoteForm, setShowQuoteForm] = useState(false);

  if (isLoading) return <PageSkeleton />;

  if (!rfq) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">RFQ bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`RFQ ${rfq.number}`}
        description={rfq.purchaseRequestId ? `Talep: ${rfq.purchaseRequestId}` : undefined}
        backTo="/purchasing/rfq"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={STATUS_COLORS[rfq.status]}>
              {STATUS_MAP[rfq.status]}
            </Badge>
            {rfq.status === 'open' && (
              <>
                <Button variant="outline" size="sm" onClick={() => setShowQuoteForm(!showQuoteForm)}>
                  Teklif Gir
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate(`/purchasing/rfq/${id}/compare`)}
                  disabled={rfq.quotes.length === 0}
                >
                  Karşılaştır
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* RFQ Bilgileri */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">RFQ No</p>
              <p className="font-medium">{rfq.number}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tedarikçiler</p>
              <p className="font-medium">{rfq.suppliers.map((s) => s.name).join(', ')}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Son Tarih</p>
              <p className="font-medium">
                {rfq.submissionDeadline ? new Date(rfq.submissionDeadline).toLocaleDateString('tr-TR') : '—'}
              </p>
            </div>
            {rfq.notes && (
              <div className="md:col-span-3">
                <p className="text-sm text-muted-foreground">Notlar</p>
                <p className="font-medium">{rfq.notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="items">
        <TabsList>
          <TabsTrigger value="items">Kalemler</TabsTrigger>
          <TabsTrigger value="quotes">Teklifler ({rfq.quotes.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="items" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Ürün</th>
                      <th className="px-3 py-2 text-right font-medium">Miktar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {rfq.lines.map((item) => (
                      <tr key={item.productId}>
                        <td className="px-3 py-2 font-medium">{item.productName}</td>
                        <td className="px-3 py-2 text-right">{item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quotes" className="mt-6">
          {rfq.quotes.length > 0 ? (
            <div className="space-y-4">
              {rfq.quotes.map((q) => (
                <Card key={q.supplierId}>
                  <CardContent className="pt-6">
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="font-medium">{q.supplierName}</h4>
                      <span className="text-sm font-bold">{formatCurrency(q.totalAmount)}</span>
                    </div>
                    <div className="overflow-x-auto rounded-md border">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="px-3 py-1.5 text-left font-medium">Ürün</th>
                            <th className="px-3 py-1.5 text-right font-medium">Birim Fiyat</th>
                            <th className="px-3 py-1.5 text-right font-medium">Teslim (gün)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {q.items.map((qi) => (
                            <tr key={qi.productId}>
                              <td className="px-3 py-1.5">{qi.productName}</td>
                              <td className="px-3 py-1.5 text-right">{formatCurrency(qi.unitPrice)}</td>
                              <td className="px-3 py-1.5 text-right">{qi.deliveryDays}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {q.paymentTerms && (
                      <p className="mt-2 text-sm text-muted-foreground">Ödeme: {q.paymentTerms}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-muted-foreground">Henüz teklif girilmemiş.</div>
          )}
        </TabsContent>
      </Tabs>

      {/* Teklif Giriş Formu */}
      {showQuoteForm && rfq.status === 'open' && (
        <QuoteEntryForm
          rfq={rfq}
          onSubmit={(data) => {
            submitQuoteMutation.mutate(data, {
              onSuccess: () => setShowQuoteForm(false),
            });
          }}
          isLoading={submitQuoteMutation.isPending}
          onCancel={() => setShowQuoteForm(false)}
        />
      )}
    </div>
  );
}

function QuoteEntryForm({
  rfq,
  onSubmit,
  isLoading,
  onCancel,
}: {
  rfq: any;
  onSubmit: (data: any) => void;
  isLoading: boolean;
  onCancel: () => void;
}) {
  const loadSuppliers = async (inputValue: string) => {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'}/suppliers?search=${encodeURIComponent(inputValue)}&pageSize=20`
    );
    const json = await res.json();
    const items = json?.data?.items ?? json?.data ?? [];
    return items.map((s: any) => ({ value: s.id, label: s.name }));
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      supplierId: '',
      supplierLabel: '',
      items: rfq.lines.map((item: any) => ({
        productId: item.productId,
        productName: item.productName,
        unitPrice: 0,
        deliveryDays: 0,
      })),
      paymentTerms: '',
      totalAmount: 0,
    },
  });

  const items = watch('items');
  const total = items.reduce((sum, item) => sum + (item.unitPrice || 0), 0);

  const handleFormSubmit = (values: QuoteFormValues) => {
    onSubmit({
      supplierId: values.supplierId,
      items: values.items.map((item) => ({
        productId: item.productId,
        unitPrice: item.unitPrice,
        deliveryDays: item.deliveryDays,
      })),
      paymentTerms: values.paymentTerms || undefined,
      totalAmount: total,
    });
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <h3 className="mb-4 text-sm font-medium">Teklif Girişi</h3>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

            <FormField label="Ödeme Koşulları">
              <Input {...register('paymentTerms')} placeholder="Örn: 30 gün vadeli" />
            </FormField>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Ürün</th>
                  <th className="px-3 py-2 text-left font-medium w-36">Birim Fiyat *</th>
                  <th className="px-3 py-2 text-left font-medium w-28">Teslim (gün) *</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((item, index) => (
                  <tr key={item.productId}>
                    <td className="px-3 py-2 font-medium">{item.productName}</td>
                    <td className="px-3 py-2">
                      <CurrencyInput
                        value={watch(`items.${index}.unitPrice`)}
                        onChange={(val) => setValue(`items.${index}.unitPrice`, val ?? 0, { shouldDirty: true })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number"
                        min={0}
                        {...register(`items.${index}.deliveryDays`, { valueAsNumber: true })}
                        className="w-24"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Toplam: {formatCurrency(total)}</p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onCancel}>
                İptal
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Kaydediliyor...' : 'Teklifi Kaydet'}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
