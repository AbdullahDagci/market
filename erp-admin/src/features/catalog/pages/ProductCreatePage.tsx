import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { ProductWizard } from '../components/ProductWizard';
import { useCreateProduct } from '../hooks/useProducts';

export default function ProductCreatePage() {
  const navigate = useNavigate();
  const createMutation = useCreateProduct();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeni Ürün"
        description="Yeni ürün kaydı oluşturun"
        backTo="/catalog/products"
      />
      <Card>
        <CardContent className="pt-6">
          <ProductWizard
            onSubmit={(data) =>
              createMutation.mutate(data, {
                onSuccess: () => navigate('/catalog/products'),
              })
            }
            onCancel={() => navigate('/catalog/products')}
            isLoading={createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
