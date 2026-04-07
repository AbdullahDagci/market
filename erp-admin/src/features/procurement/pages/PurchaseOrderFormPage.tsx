// @ts-nocheck
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../../components/ui/card';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { PurchaseOrderWizard } from '../components/PurchaseOrderWizard';
import {
  usePurchaseOrder,
  useCreatePurchaseOrder,
  useUpdatePurchaseOrder,
} from '../hooks/useProcurement';

export default function PurchaseOrderFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: order, isLoading } = usePurchaseOrder(id ?? '');
  const createMutation = useCreatePurchaseOrder();
  const updateMutation = useUpdatePurchaseOrder(id ?? '');

  if (isEdit && isLoading) return <PageSkeleton />;

  const priceSourceToUI: Record<number, 'manual' | 'rfq' | 'contract'> = { 0: 'manual', 1: 'rfq', 2: 'contract' };

  const defaultValues =
    isEdit && order
      ? {
          priceSource: priceSourceToUI[order.priceSource] ?? 'manual',
          rfqId: order.quotationResponseId ?? '',
          contractId: order.purchaseContractId ?? '',
          supplierId: order.supplier.id,
          supplierLabel: order.supplier.name,
          deliveryLocationId: order.warehouseId,
          deliveryLocationLabel: order.warehouseName ?? '',
          expectedDelivery: order.expectedDeliveryDate,
          notes: order.notes ?? '',
          items: order.lines.map((item) => ({
            productId: item.productId,
            productLabel: item.productName,
            quantity: item.orderedQuantity,
            unitPrice: item.unitPrice,
            vatRate: item.vatRate,
          })),
        }
      : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Siparişi Düzenle' : 'Yeni Satın Alma Siparişi'}
        description={isEdit ? `Sipariş: ${order?.number ?? ''}` : '4 adımlı sipariş oluşturma sihirbazı'}
        backTo="/purchasing/orders"
      />

      <Card>
        <CardContent className="pt-6">
          <PurchaseOrderWizard
            defaultValues={defaultValues}
            onSubmit={(data) => {
              if (isEdit) {
                updateMutation.mutate(data, {
                  onSuccess: () => navigate(`/purchasing/orders/${id}`),
                });
              } else {
                createMutation.mutate(data, {
                  onSuccess: () => navigate('/purchasing/orders'),
                });
              }
            }}
            onCancel={() => navigate('/purchasing/orders')}
            isLoading={isEdit ? updateMutation.isPending : createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
