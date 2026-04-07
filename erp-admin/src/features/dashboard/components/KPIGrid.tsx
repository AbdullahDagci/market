import { ShoppingCart, RotateCcw, Package, ClipboardList, AlertTriangle } from 'lucide-react';
import { KPICard } from './KPICard';
import { useDashboardKPIs } from '../hooks/useDashboard';
import { formatCurrency } from '../../../lib/utils/formatters';

export function KPIGrid() {
  const { data: kpi, isLoading } = useDashboardKPIs();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      <KPICard
        title="Bugunun Satisi"
        value={formatCurrency(kpi?.todaySales ?? 0)}
        change={kpi?.todaySalesChange}
        icon={ShoppingCart}
        iconColor="text-green-500"
        loading={isLoading}
      />
      <KPICard
        title="Bugunun Iadesi"
        value={formatCurrency(kpi?.todayReturns ?? 0)}
        change={kpi?.todayReturnsChange}
        icon={RotateCcw}
        iconColor="text-red-500"
        loading={isLoading}
      />
      <KPICard
        title="Stok Degeri"
        value={formatCurrency(kpi?.totalStockValue ?? 0)}
        change={kpi?.totalStockValueChange}
        icon={Package}
        iconColor="text-blue-500"
        loading={isLoading}
      />
      <KPICard
        title="Bekleyen PO"
        value={String(kpi?.pendingPurchaseOrders ?? 0)}
        icon={ClipboardList}
        iconColor="text-yellow-500"
        loading={isLoading}
      />
      <KPICard
        title="Acik Alarm"
        value={String(kpi?.activeAlerts ?? 0)}
        icon={AlertTriangle}
        iconColor="text-orange-500"
        loading={isLoading}
      />
    </div>
  );
}
