import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { PromotionForm } from '../components/PromotionForm';
import { usePromotion, useCreatePromotion, useUpdatePromotion } from '../hooks/usePricing';
import type { CreatePromotionRequest } from '../types/pricing';

export default function PromotionFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: promotion, isLoading } = usePromotion(id ?? '');
  const createMutation = useCreatePromotion();
  const updateMutation = useUpdatePromotion(id ?? '');

  if (isEdit && isLoading) return <PageSkeleton />;

  if (isEdit && !promotion) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Promosyon bulunamadı.</p>
      </div>
    );
  }

  const handleSubmit = (data: CreatePromotionRequest) => {
    if (isEdit) {
      updateMutation.mutate(data, {
        onSuccess: () => navigate('/sales/promotions'),
      });
    } else {
      createMutation.mutate(data, {
        onSuccess: () => navigate('/sales/promotions'),
      });
    }
  };

  const defaultValues = promotion
    ? {
        code: promotion.code,
        name: promotion.name,
        description: promotion.description ?? '',
        type: promotion.type,
        startDate: new Date(promotion.startDate),
        endDate: new Date(promotion.endDate),
        storeIds: promotion.storeIds,
        storeOptions: promotion.storeNames.map((name, i) => ({
          value: promotion.storeIds[i],
          label: name,
        })),
        rules: promotion.rules.map((r) => ({
          targetType: r.targetType,
          targetId: r.targetId,
          targetName: r.targetName,
          discountPercent: r.discountPercent ?? undefined,
          discountAmount: r.discountAmount ?? undefined,
          buyQuantity: r.buyQuantity ?? undefined,
          getQuantity: r.getQuantity ?? undefined,
          bundlePrice: r.bundlePrice ?? undefined,
        })),
      }
    : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Promosyon Düzenle' : 'Yeni Promosyon'}
        description={isEdit ? `${promotion!.code} — ${promotion!.name}` : 'Yeni promosyon kampanyası oluşturun'}
        backTo="/sales/promotions"
      />
      <PromotionForm
        defaultValues={defaultValues}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/sales/promotions')}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}
