import { KPIGrid } from '../features/dashboard/components/KPIGrid';
import { SalesTrendChart } from '../features/dashboard/components/SalesTrendChart';
import { HourlySalesChart } from '../features/dashboard/components/HourlySalesChart';
import { PaymentDistributionChart } from '../features/dashboard/components/PaymentDistributionChart';
import { CategorySalesChart } from '../features/dashboard/components/CategorySalesChart';
import { RecentSalesWidget } from '../features/dashboard/components/RecentSalesWidget';
import { CriticalStockWidget } from '../features/dashboard/components/CriticalStockWidget';
import { ExpiringProductsWidget } from '../features/dashboard/components/ExpiringProductsWidget';
import { PendingRequestsWidget } from '../features/dashboard/components/PendingRequestsWidget';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Genel bakis</p>
      </div>

      {/* Row 1: KPI Cards */}
      <KPIGrid />

      {/* Row 2: Sales Trend + Payment Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SalesTrendChart />
        </div>
        <div>
          <PaymentDistributionChart />
        </div>
      </div>

      {/* Row 3: Hourly Sales + Category Sales */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <HourlySalesChart />
        <CategorySalesChart />
      </div>

      {/* Row 4: Recent Sales + Critical Stock */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <RecentSalesWidget />
        <CriticalStockWidget />
      </div>

      {/* Row 5: Expiring Products + Pending Requests */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <ExpiringProductsWidget />
        <PendingRequestsWidget />
      </div>
    </div>
  );
}
