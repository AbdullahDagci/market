import {
  ShoppingCart,
  Package,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Truck,
  AlertTriangle,
  BarChart3,
  DollarSign,
  Users,
  Percent,
  Clock,
  type LucideIcon,
} from 'lucide-react';
import { KPICard } from '../../dashboard/components/KPICard';

const ICON_MAP: Record<string, LucideIcon> = {
  'shopping-cart': ShoppingCart,
  package: Package,
  'trending-up': TrendingUp,
  'trending-down': TrendingDown,
  'credit-card': CreditCard,
  truck: Truck,
  'alert-triangle': AlertTriangle,
  'bar-chart': BarChart3,
  'dollar-sign': DollarSign,
  users: Users,
  percent: Percent,
  clock: Clock,
};

export interface SummaryCardItem {
  label: string;
  value: string;
  change?: number;
  icon: string;
  iconColor?: string;
}

interface ReportSummaryCardsProps {
  items: SummaryCardItem[];
  loading?: boolean;
}

export function ReportSummaryCards({ items, loading }: ReportSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <KPICard
          key={item.label}
          title={item.label}
          value={item.value}
          change={item.change}
          icon={ICON_MAP[item.icon] ?? BarChart3}
          iconColor={item.iconColor ?? 'text-blue-500'}
          loading={loading}
        />
      ))}
    </div>
  );
}
