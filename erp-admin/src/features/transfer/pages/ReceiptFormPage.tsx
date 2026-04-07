import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { ReceiptForm } from '../components/ReceiptForm';
import { useCreateReceipt } from '../hooks/useTransfer';

export default function ReceiptFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedOrderId = searchParams.get('orderId') ?? undefined;
  const createMutation = useCreateReceipt();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teslim Al"
        description="Transfer emri için teslim kaydı oluşturun"
        backTo={preselectedOrderId ? `/transfer/orders/${preselectedOrderId}` : '/transfer/orders'}
      />
      <Card>
        <CardContent className="pt-6">
          <ReceiptForm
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
