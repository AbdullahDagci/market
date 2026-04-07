import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { DelegationForm } from '../components/DelegationForm';
import { useCreateDelegation } from '../hooks/useDelegations';

export default function DelegationCreatePage() {
  const navigate = useNavigate();
  const createMutation = useCreateDelegation();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeni Vekalet Oluştur"
        description="Bir kullanıcıya vekalet verin"
        backTo="/delegations"
      />

      <Card>
        <CardContent className="pt-6">
          <DelegationForm
            onSubmit={(data) => {
              createMutation.mutate(data, {
                onSuccess: () => navigate('/delegations'),
              });
            }}
            onCancel={() => navigate('/delegations')}
            isLoading={createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
