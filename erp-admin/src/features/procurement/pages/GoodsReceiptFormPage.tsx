import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { GoodsReceiptForm } from '../components/GoodsReceiptForm';
import { useCreateGoodsReceipt } from '../hooks/useProcurement';

export default function GoodsReceiptFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPoId = searchParams.get('poId') ?? undefined;
  const createMutation = useCreateGoodsReceipt();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeni Mal Kabul"
        description="Satın alma siparişi seçerek mal kabul işlemi yapın"
        backTo={preselectedPoId ? `/purchasing/orders/${preselectedPoId}` : '/purchasing/receiving'}
      />

      <Card>
        <CardContent className="pt-6">
          <GoodsReceiptForm
            preselectedPoId={preselectedPoId}
            onSubmit={(poId, data) => {
              createMutation.mutate({ poId, data }, {
                onSuccess: () => navigate(preselectedPoId ? `/purchasing/orders/${preselectedPoId}` : '/purchasing/receiving'),
              });
            }}
            onCancel={() => navigate(preselectedPoId ? `/purchasing/orders/${preselectedPoId}` : '/purchasing/receiving')}
            isLoading={createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
