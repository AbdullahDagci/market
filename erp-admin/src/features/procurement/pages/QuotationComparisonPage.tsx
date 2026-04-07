import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { Card, CardContent } from '../../../components/ui/card';
import { QuotationComparison } from '../components/QuotationComparison';
import { useRfq, useConvertRfqToPo } from '../hooks/useProcurement';

export default function QuotationComparisonPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: rfq, isLoading } = useRfq(id!);
  const convertMutation = useConvertRfqToPo(id!);

  if (isLoading) return <PageSkeleton />;

  if (!rfq) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">RFQ bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teklif Karşılaştırma"
        description={`RFQ: ${rfq.number}`}
        backTo={`/purchasing/rfq/${id}`}
      />

      <Card>
        <CardContent className="pt-6">
          <QuotationComparison
            rfq={rfq}
            onSelectSupplier={(supplierId) => {
              convertMutation.mutate(supplierId, {
                onSuccess: () => navigate('/purchasing/orders'),
              });
            }}
            isConverting={convertMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
