import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { CustomerForm } from '../components/CustomerForm';
import { useCreateCustomer } from '../hooks/useCustomers';

export default function CustomerCreatePage() {
  const navigate = useNavigate();
  const createMutation = useCreateCustomer();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeni Müşteri"
        description="Yeni müşteri kaydı oluşturun"
        backTo="/customers"
      />
      <Card>
        <CardContent className="pt-6">
          <CustomerForm
            onSubmit={(data) =>
              createMutation.mutate(data, {
                onSuccess: () => navigate('/customers'),
              })
            }
            onCancel={() => navigate('/customers')}
            isLoading={createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
