import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { TransferOrderForm } from '../components/TransferOrderForm';
import { useTransferOrder, useCreateTransferOrder, useUpdateTransferOrder } from '../hooks/useTransfer';

export default function TransferOrderFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: order, isLoading: isLoadingOrder } = useTransferOrder(id ?? '');
  const createMutation = useCreateTransferOrder();
  const updateMutation = useUpdateTransferOrder(id ?? '');

  if (isEdit && isLoadingOrder) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (isEdit && !order) {
    return <div className="text-center text-muted-foreground">Transfer emri bulunamadı</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? `Transfer Emri Düzenle — ${order!.number}` : 'Yeni Transfer Emri'}
        description={isEdit ? 'Transfer emrini düzenleyin' : 'Yeni transfer emri oluşturun'}
        backTo="/transfer/orders"
      />
      <Card>
        <CardContent className="pt-6">
          <TransferOrderForm
            defaultValues={
              isEdit && order
                ? {
                    type: order.type,
                    sourceId: order.source.id,
                    sourceName: order.source.name,
                    sourceType: order.source.type,
                    destinationId: order.destination.id,
                    destinationName: order.destination.name,
                    destinationType: order.destination.type,
                    storeRequestId: order.storeRequestId ?? undefined,
                    note: order.note ?? '',
                    items: order.items.map((i) => ({
                      productId: i.productId,
                      productName: i.productName,
                      quantity: i.quantity,
                    })),
                  }
                : undefined
            }
            onSubmit={(data) => {
              if (isEdit) {
                updateMutation.mutate(data, {
                  onSuccess: () => navigate(`/transfer/orders/${id}`),
                });
              } else {
                createMutation.mutate(data, {
                  onSuccess: () => navigate('/transfer/orders'),
                });
              }
            }}
            onCancel={() => navigate(isEdit ? `/transfer/orders/${id}` : '/transfer/orders')}
            isLoading={isEdit ? updateMutation.isPending : createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
