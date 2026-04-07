// @ts-nocheck
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { PurchaseRequestForm } from '../components/PurchaseRequestForm';
import {
  usePurchaseRequest,
  useCreatePurchaseRequest,
  useUpdatePurchaseRequest,
} from '../hooks/useProcurement';

export default function PurchaseRequestFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: request, isLoading } = usePurchaseRequest(id ?? '');
  const createMutation = useCreatePurchaseRequest();
  const updateMutation = useUpdatePurchaseRequest(id ?? '');

  if (isEdit && isLoading) return <PageSkeleton />;

  const priorityToUrgency: Record<number, string> = { 0: 'low', 1: 'normal', 2: 'high', 3: 'urgent' };

  const defaultValues = isEdit && request
    ? {
        urgency: priorityToUrgency[request.priority] ?? 'normal',
        note: request.notes ?? '',
        items: request.lines.map((item) => ({
          productId: item.productId,
          productLabel: item.productName,
          quantity: item.requestedQuantity,
          description: item.notes ?? '',
        })),
      }
    : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Talebi Düzenle' : 'Yeni Satın Alma Talebi'}
        description={isEdit ? `Talep: ${request?.number ?? ''}` : 'Yeni satın alma talebi oluşturun'}
        backTo="/purchasing/requests"
      />

      <Card>
        <CardContent className="pt-6">
          <PurchaseRequestForm
            defaultValues={defaultValues}
            onSubmit={(data) => {
              if (isEdit) {
                updateMutation.mutate(data, { onSuccess: () => navigate(`/purchasing/requests/${id}`) });
              } else {
                createMutation.mutate(data, { onSuccess: () => navigate('/purchasing/requests') });
              }
            }}
            onCancel={() => navigate('/purchasing/requests')}
            isLoading={isEdit ? updateMutation.isPending : createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
