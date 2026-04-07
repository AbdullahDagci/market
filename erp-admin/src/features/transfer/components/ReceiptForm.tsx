import { useState, useCallback, useEffect } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { QuantityInput } from '../../../components/form/QuantityInput';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import { transferOrderApi } from '../api/transferApi';
import type { CreateReceiptRequest, TransferOrderItemDto } from '../types/transfer';

const receiptSchema = z.object({
  transferOrderId: z.string().min(1, 'Transfer emri seçimi zorunludur'),
  note: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        receivedQuantity: z.number().min(0, 'Miktar negatif olamaz'),
      })
    )
    .min(1, 'En az bir kalem olmalıdır'),
});

type FormValues = z.infer<typeof receiptSchema>;

interface ReceiptFormProps {
  onSubmit: (data: CreateReceiptRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
  preselectedOrderId?: string;
}

export function ReceiptForm({ onSubmit, onCancel, isLoading, preselectedOrderId }: ReceiptFormProps) {
  const [orderOption, setOrderOption] = useState<SelectOption | null>(null);
  const [orderItems, setOrderItems] = useState<TransferOrderItemDto[]>([]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(receiptSchema),
    defaultValues: {
      transferOrderId: preselectedOrderId ?? '',
      note: '',
      items: [],
    },
  });

  const { fields, replace } = useFieldArray({ control, name: 'items' });

  const loadTransferOrders = useCallback(async (input: string) => {
    const result = await transferOrderApi.getAll({
      pageNumber: 1,
      pageSize: 20,
      search: input,
      status: 'shipped',
    });
    return result.items.map((o) => ({
      value: o.id,
      label: `${o.number} — ${o.source.name} → ${o.destination.name}`,
    }));
  }, []);

  const handleOrderSelect = useCallback(
    async (opt: SelectOption | null) => {
      setOrderOption(opt);
      setValue('transferOrderId', opt?.value ?? '');

      if (opt?.value) {
        const order = await transferOrderApi.getById(opt.value);
        setOrderItems(order.items);
        replace(
          order.items.map((item) => ({
            productId: item.productId,
            receivedQuantity: item.shippedQuantity - item.deliveredQuantity,
          }))
        );
      } else {
        setOrderItems([]);
        replace([]);
      }
    },
    [setValue, replace]
  );

  useEffect(() => {
    if (preselectedOrderId) {
      transferOrderApi.getById(preselectedOrderId).then((order) => {
        setOrderOption({ value: order.id, label: `${order.number} — ${order.source.name} → ${order.destination.name}` });
        setOrderItems(order.items);
        replace(
          order.items.map((item) => ({
            productId: item.productId,
            receivedQuantity: item.shippedQuantity - item.deliveredQuantity,
          }))
        );
      });
    }
  }, [preselectedOrderId, replace]);

  const handleFormSubmit = (values: FormValues) => {
    onSubmit({
      shipmentId: values.transferOrderId,
      notes: values.note || undefined,
      lines: values.items.map((i, idx) => ({
        transferShipmentLineId: orderItems[idx]?.id ?? i.productId,
        receivedQuantity: i.receivedQuantity,
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <FormField label="Transfer Emri" required error={errors.transferOrderId?.message}>
        <Controller
          name="transferOrderId"
          control={control}
          render={() => (
            <AsyncSelect
              loadOptions={loadTransferOrders}
              value={orderOption}
              onChange={handleOrderSelect}
              placeholder="Transfer emri ara..."
              isDisabled={!!preselectedOrderId}
            />
          )}
        />
      </FormField>

      <FormField label="Not" error={errors.note?.message}>
        <textarea
          {...register('note')}
          placeholder="Teslim hakkında not..."
          rows={2}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </FormField>

      {/* Kalem Bazlı Teslim */}
      {fields.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Teslim Kalemleri</h3>
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">Ürün</th>
                  <th className="px-4 py-3 text-right font-medium">Sevk Edilen</th>
                  <th className="px-4 py-3 text-right font-medium">Beklenen</th>
                  <th className="px-4 py-3 text-center font-medium">Teslim Alınan</th>
                  <th className="px-4 py-3 text-right font-medium">Fark</th>
                </tr>
              </thead>
              <tbody>
                {fields.map((field, index) => {
                  const orderItem = orderItems[index];
                  const expected = orderItem ? orderItem.shippedQuantity - orderItem.deliveredQuantity : 0;
                  const received = field.receivedQuantity ?? 0;
                  const diff = received - expected;
                  return (
                    <tr key={field.id} className="border-b last:border-b-0">
                      <td className="px-4 py-3">{orderItem?.productName ?? '—'}</td>
                      <td className="px-4 py-3 text-right">{orderItem?.shippedQuantity ?? 0}</td>
                      <td className="px-4 py-3 text-right">{expected}</td>
                      <td className="px-4 py-3">
                        <Controller
                          name={`items.${index}.receivedQuantity`}
                          control={control}
                          render={({ field: f }) => (
                            <QuantityInput
                              value={f.value}
                              onChange={(v) => f.onChange(v ?? 0)}
                              min={0}
                              step={1}
                            />
                          )}
                        />
                      </td>
                      <td className={`px-4 py-3 text-right font-medium ${diff !== 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {diff > 0 ? `+${diff}` : diff}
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
        onSave={handleSubmit(handleFormSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
      />
    </form>
  );
}
