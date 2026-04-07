import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { SupplierForm } from '../components/SupplierForm';
import { useCreateSupplier } from '../hooks/useSuppliers';

export default function SupplierCreatePage() {
  const navigate = useNavigate();
  const createMutation = useCreateSupplier();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeni Tedarikçi"
        description="Yeni tedarikçi kaydı oluşturun"
        backTo="/suppliers"
      />

      <Card>
        <CardContent className="pt-6">
          <SupplierForm
            onSubmit={(data) => {
              createMutation.mutate(data, {
                onSuccess: () => navigate('/suppliers'),
              });
            }}
            onCancel={() => navigate('/suppliers')}
            isLoading={createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
