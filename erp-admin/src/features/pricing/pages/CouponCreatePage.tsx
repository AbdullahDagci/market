import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/common/PageHeader';
import { CouponForm } from '../components/CouponForm';
import { useCreateCoupon } from '../hooks/useCoupons';
import type { CreateCouponRequest } from '../types/coupon';

export default function CouponCreatePage() {
  const navigate = useNavigate();
  const createMutation = useCreateCoupon();

  const handleSubmit = (data: CreateCouponRequest) => {
    createMutation.mutate(data, {
      onSuccess: () => navigate('/sales/coupons'),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeni Kupon Oluştur"
        description="Yeni kupon kampanyası oluşturun"
        backTo="/sales/coupons"
      />
      <CouponForm
        onSubmit={handleSubmit}
        onCancel={() => navigate('/sales/coupons')}
        isLoading={createMutation.isPending}
      />
    </div>
  );
}
