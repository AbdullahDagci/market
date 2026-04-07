// @ts-nocheck
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { AlertTriangle } from 'lucide-react';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { DatePicker } from '../../../components/form/DatePicker';
import { QuantityInput } from '../../../components/form/QuantityInput';
import { UnsavedChangesGuard } from '../../../components/form/UnsavedChangesGuard';
import { cn } from '../../../lib/utils/cn';
import apiClient from '../../../lib/api/client';
import type { CreateGoodsReceiptRequest, PurchaseOrderDto } from '../types/procurement';
import { purchaseOrderApi } from '../api/procurementApi';

const itemSchema = z.object({
  purchaseOrderLineId: z.string(),
  productName: z.string().optional(),
  orderedQuantity: z.coerce.number().optional(),
  previouslyReceived: z.coerce.number().optional(),
  receivedQuantity: z.coerce.number().min(0, 'Miktar 0 veya üzeri olmalı'),
  lotNumber: z.string().optional().or(z.literal('')),
  expiryDate: z.any().optional(),
  unitPrice: z.coerce.number().optional(),
});

const schema = z.object({
  purchaseOrderId: z.string().min(1, 'Satın alma siparişi seçiniz'),
  notes: z.string().optional().or(z.literal('')),
  items: z.array(itemSchema),
});

type FormValues = z.infer<typeof schema>;

interface GoodsReceiptFormProps {
  preselectedPoId?: string;
  onSubmit: (poId: string, data: CreateGoodsReceiptRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function GoodsReceiptForm({ preselectedPoId, onSubmit, onCancel, isLoading }: GoodsReceiptFormProps) {
  const [selectedPo, setSelectedPo] = useState<PurchaseOrderDto | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      purchaseOrderId: '',
      notes: '',
      items: [],
    },
  });

  const { fields, replace } = useFieldArray({ control, name: 'items' });

  // preselectedPoId varsa otomatik yükle
  useEffect(() => {
    if (preselectedPoId && !selectedPo) {
      apiClient.get(`/purchase-orders/${preselectedPoId}`).then((res: any) => {
        const po = res?.data ?? res;
        if (po) {
          setSelectedPo(po);
          setValue('purchaseOrderId', po.id);
          const lines = (po.lines ?? []).map((line: any) => ({
            purchaseOrderLineId: line.id,
            productName: line.productName ?? 'Ürün',
            orderedQuantity: line.orderedQuantity ?? 0,
            previouslyReceived: line.receivedQuantity ?? 0,
            receivedQuantity: 0,
            lotNumber: '',
            expiryDate: '',
            unitPrice: line.unitPrice ?? 0,
          }));
          replace(lines);
        }
      }).catch(() => {});
    }
  }, [preselectedPoId]);

  const loadPurchaseOrders = async (inputValue: string) => {
    const res = await apiClient.get('/purchase-orders', {
      params: { search: inputValue, pageSize: 20 },
    });
    const envelope = res as any;
    const data = envelope?.data;
    let items: any[];
    if (Array.isArray(data)) {
      items = data;
    } else {
      items = data?.items ?? [];
    }
    return items.map((po: any) => ({
      value: po.id,
      label: `${po.orderNumber ?? po.number} - ${po.supplierName ?? po.supplier?.name ?? ''}`,
      data: po,
    }));
  };

  const handlePoSelect = async (opt: any) => {
    if (!opt) {
      setValue('purchaseOrderId', '', { shouldDirty: true });
      setSelectedPo(null);
      replace([]);
      return;
    }

    setValue('purchaseOrderId', opt.value, { shouldDirty: true });

    try {
      const po = await purchaseOrderApi.getById(opt.value);
      setSelectedPo(po);

      const poItems = po.lines.map((line) => ({
        purchaseOrderLineId: line.id,
        productName: line.productName,
        orderedQuantity: line.orderedQuantity,
        previouslyReceived: line.receivedQuantity,
        receivedQuantity: 0,
        lotNumber: '',
        expiryDate: undefined as Date | undefined,
      }));
      replace(poItems);
    } catch {
      // PO detayları yüklenemezse option'dan al
      if (opt.data) {
        setSelectedPo(opt.data);
      }
    }
  };

  const handleFormSubmit = (values: FormValues) => {
    const poId = values.purchaseOrderId;
    const filteredLines = values.items
      .filter((item) => (item.receivedQuantity ?? 0) > 0)
      .map((item) => ({
        purchaseOrderLineId: item.purchaseOrderLineId,
        receivedQuantity: item.receivedQuantity,
        lotNumber: item.lotNumber || undefined,
        expiryDate: item.expiryDate && item.expiryDate !== '' ? String(item.expiryDate) : undefined,
      }));

    if (filteredLines.length === 0) {
      toast.error('En az bir kalemde miktar girmelisiniz');
      return;
    }

    setSaved(true);
    onSubmit(poId, {
      notes: values.notes || undefined,
      lines: filteredLines,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <UnsavedChangesGuard isDirty={isDirty && !saved} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Satın Alma Siparişi" required error={errors.purchaseOrderId?.message}>
          <AsyncSelect
            loadOptions={loadPurchaseOrders}
            value={
              selectedPo
                ? { value: selectedPo.id, label: `${selectedPo.orderNumber} - ${selectedPo.supplierName ?? ''}` }
                : null
            }
            onChange={handlePoSelect}
            placeholder="PO numarası ara..."
          />
        </FormField>

        <FormField label="Notlar" error={errors.notes?.message}>
          <Input {...register('notes')} placeholder="Mal kabul notları" />
        </FormField>
      </div>

      {selectedPo && (
        <div className="rounded-md border bg-muted/30 p-3 text-sm">
          <span className="font-medium">Tedarikçi:</span> {selectedPo.supplierName} |{' '}
          <span className="font-medium">Beklenen Teslim:</span> {selectedPo.expectedDeliveryDate}
        </div>
      )}

      {/* Kalem tablosu */}
      {fields.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-medium">Kalemler</h3>
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Ürün</th>
                  <th className="px-3 py-2 text-right font-medium w-24">Sipariş</th>
                  <th className="px-3 py-2 text-right font-medium w-24">Önceki</th>
                  <th className="px-3 py-2 text-right font-medium w-28">Teslim Alınan</th>
                  <th className="px-3 py-2 text-left font-medium w-36">Lot No</th>
                  <th className="px-3 py-2 text-left font-medium w-40">Son Kullanma Tarihi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {fields.map((field, index) => {
                  const orderedQty = watch(`items.${index}.orderedQuantity`);
                  const prevReceived = watch(`items.${index}.previouslyReceived`);
                  const remaining = orderedQty - prevReceived;
                  const receivedQty = watch(`items.${index}.receivedQuantity`);
                  const overTolerance = receivedQty > remaining * 1.1;

                  return (
                    <tr key={field.id} className={cn(overTolerance && 'bg-red-50')}>
                      <td className="px-3 py-2 font-medium">
                        {watch(`items.${index}.productName`)}
                      </td>
                      <td className="px-3 py-2 text-right">{orderedQty}</td>
                      <td className="px-3 py-2 text-right">{prevReceived}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1">
                          <QuantityInput
                            value={receivedQty}
                            onChange={(val) => {
                              setValue(`items.${index}.receivedQuantity`, val ?? 0, { shouldDirty: true });
                            }}
                            min={0}
                          />
                          {overTolerance && (
                            <span title="Tolerans aşıldı (%110)"><AlertTriangle className="h-4 w-4 shrink-0 text-red-500" /></span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          {...register(`items.${index}.lotNumber`)}
                          placeholder="LOT-XXXX"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <DatePicker
                          value={watch(`items.${index}.expiryDate`)}
                          onChange={(d) =>
                            setValue(`items.${index}.expiryDate`, d, { shouldDirty: true })
                          }
                          placeholder="SKT"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <FormActions
        onSave={handleSubmit(handleFormSubmit, (validationErrors) => {
          console.error('Form validation hataları:', validationErrors);
          const firstError = Object.values(validationErrors)[0];
          const msg = (firstError as any)?.message || (firstError as any)?.root?.message || 'Form doğrulama hatası';
          toast.error(String(msg));
        })}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty || !!selectedPo}
      />
    </form>
  );
}
