import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { StoreRequestForm } from '../components/StoreRequestForm';
import { useStoreRequest, useCreateStoreRequest, useUpdateStoreRequest } from '../hooks/useTransfer';

export default function StoreRequestFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: request, isLoading: isLoadingRequest } = useStoreRequest(id ?? '');
  const createMutation = useCreateStoreRequest();
  const updateMutation = useUpdateStoreRequest(id ?? '');

  if (isEdit && isLoadingRequest) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (isEdit && !request) {
    return <div className="text-center text-muted-foreground">Talep bulunamadı</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? `Talep Düzenle — ${request!.number}` : 'Yeni Mağaza Talebi'}
        description={isEdit ? 'Mağaza talebini düzenleyin' : 'Yeni mağaza stok talebi oluşturun'}
        backTo="/transfer/store-requests"
      />
      <Card>
        <CardContent className="pt-6">
          <StoreRequestForm
            defaultValues={
              isEdit && request
                ? {
                    storeId: request.store.id,
                    storeName: request.store.name,
                    priority: request.priority,
                    note: request.note ?? '',
                    items: request.items.map((i) => ({
                      productId: i.productId,
                      productName: i.productName,
                      requestedQuantity: i.requestedQuantity,
                    })),
                  }
                : undefined
            }
            onSubmit={(data) => {
              if (isEdit) {
                updateMutation.mutate(data, {
                  onSuccess: () => navigate('/transfer/store-requests'),
                });
              } else {
                createMutation.mutate(data, {
                  onSuccess: () => navigate('/transfer/store-requests'),
                });
              }
            }}
            onCancel={() => navigate('/transfer/store-requests')}
            isLoading={isEdit ? updateMutation.isPending : createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
