import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { ShipmentForm } from '../components/ShipmentForm';
import { useCreateShipment } from '../hooks/useTransfer';

export default function ShipmentFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedOrderId = searchParams.get('orderId') ?? undefined;
  const createMutation = useCreateShipment();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeni Sevkiyat"
        description="Transfer emri için sevkiyat oluşturun"
        backTo={preselectedOrderId ? `/transfer/orders/${preselectedOrderId}` : '/transfer/orders'}
      />
      <Card>
        <CardContent className="pt-6">
          <ShipmentForm
            preselectedOrderId={preselectedOrderId}
            onSubmit={(data) =>
              createMutation.mutate(data, {
                onSuccess: () => navigate(preselectedOrderId ? `/transfer/orders/${preselectedOrderId}` : '/transfer/orders'),
              })
            }
            onCancel={() => navigate(preselectedOrderId ? `/transfer/orders/${preselectedOrderId}` : '/transfer/orders')}
            isLoading={createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
