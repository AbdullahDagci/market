import { useState, useCallback, useEffect } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { QuantityInput } from '../../../components/form/QuantityInput';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import { transferOrderApi } from '../api/transferApi';
import type { CreateShipmentRequest, TransferOrderDto, TransferOrderItemDto } from '../types/transfer';

const shipmentSchema = z.object({
  transferOrderId: z.string().min(1, 'Transfer emri seçimi zorunludur'),
  vehiclePlate: z.string().min(1, 'Araç plakası zorunludur'),
  driverName: z.string().min(1, 'Şoför adı zorunludur'),
  items: z
    .array(
      z.object({
        productId: z.string(),
        shippedQuantity: z.number().min(0, 'Miktar negatif olamaz'),
      })
    )
    .min(1, 'En az bir kalem olmalıdır'),
});

type FormValues = z.infer<typeof shipmentSchema>;

interface ShipmentFormProps {
  onSubmit: (data: CreateShipmentRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
  preselectedOrderId?: string;
}

export function ShipmentForm({ onSubmit, onCancel, isLoading, preselectedOrderId }: ShipmentFormProps) {
  const [orderOption, setOrderOption] = useState<SelectOption | null>(null);
  const [orderItems, setOrderItems] = useState<TransferOrderItemDto[]>([]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: {
      transferOrderId: preselectedOrderId ?? '',
      vehiclePlate: '',
      driverName: '',
      items: [],
    },
  });

  const { fields, replace } = useFieldArray({ control, name: 'items' });

  const loadTransferOrders = useCallback(async (input: string) => {
    const result = await transferOrderApi.getAll({
      pageNumber: 1,
      pageSize: 20,
      search: input,
      status: 'approved',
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
            shippedQuantity: item.quantity - item.shippedQuantity,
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
            shippedQuantity: item.quantity - item.shippedQuantity,
          }))
        );
      });
    }
  }, [preselectedOrderId, replace]);

  const handleFormSubmit = (values: FormValues) => {
    const lines = values.items
      .map((i, idx) => ({
        transferOrderLineId: orderItems[idx]?.id ?? i.productId,
        shippedQuantity: i.shippedQuantity,
      }))
      .filter((l) => l.shippedQuantity > 0);

    onSubmit({
      transferOrderId: values.transferOrderId,
      vehiclePlate: values.vehiclePlate || undefined,
      driverName: values.driverName || undefined,
      lines,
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

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Araç Plakası" required error={errors.vehiclePlate?.message}>
          <Input {...register('vehiclePlate')} placeholder="34 ABC 123" />
        </FormField>

        <FormField label="Şoför Adı" required error={errors.driverName?.message}>
          <Input {...register('driverName')} placeholder="Şoför adı soyadı" />
        </FormField>
      </div>

      {/* Kalem Bazlı Sevk Miktarı */}
      {fields.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Sevk Kalemleri</h3>
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">Ürün</th>
                  <th className="px-4 py-3 text-right font-medium">Emir Miktarı</th>
                  <th className="px-4 py-3 text-right font-medium">Sevk Edilen</th>
                  <th className="px-4 py-3 text-right font-medium">Kalan</th>
                  <th className="px-4 py-3 text-center font-medium">Sevk Miktarı</th>
                </tr>
              </thead>
              <tbody>
                {fields.map((field, index) => {
                  const orderItem = orderItems[index];
                  const remaining = orderItem ? orderItem.quantity - orderItem.shippedQuantity : 0;
                  return (
                    <tr key={field.id} className="border-b last:border-b-0">
                      <td className="px-4 py-3">{orderItem?.productName ?? '—'}</td>
                      <td className="px-4 py-3 text-right">{orderItem?.quantity ?? 0}</td>
                      <td className="px-4 py-3 text-right">{orderItem?.shippedQuantity ?? 0}</td>
                      <td className="px-4 py-3 text-right">{remaining}</td>
                      <td className="px-4 py-3">
                        <Controller
                          name={`items.${index}.shippedQuantity`}
                          control={control}
                          render={({ field: f }) => (
                            <QuantityInput
                              value={f.value}
                              onChange={(v) => f.onChange(v ?? 0)}
                              min={0}
                              max={remaining}
                              step={1}
                            />
                          )}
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
        onSave={handleSubmit(handleFormSubmit)}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={isDirty}
      />
    </form>
  );
}
