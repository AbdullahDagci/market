import type { CustomCellRendererProps } from 'ag-grid-react';
import { Badge } from '../ui/badge';
import { cn } from '../../lib/utils/cn';

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-800 border-green-200',
  aktif: 'bg-green-100 text-green-800 border-green-200',
  approved: 'bg-green-100 text-green-800 border-green-200',
  onaylandı: 'bg-green-100 text-green-800 border-green-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
  tamamlandı: 'bg-green-100 text-green-800 border-green-200',

  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  beklemede: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  processing: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  işleniyor: 'bg-yellow-100 text-yellow-800 border-yellow-200',

  inactive: 'bg-gray-100 text-gray-800 border-gray-200',
  pasif: 'bg-gray-100 text-gray-800 border-gray-200',
  draft: 'bg-gray-100 text-gray-800 border-gray-200',
  taslak: 'bg-gray-100 text-gray-800 border-gray-200',

  cancelled: 'bg-red-100 text-red-800 border-red-200',
  iptal: 'bg-red-100 text-red-800 border-red-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
  reddedildi: 'bg-red-100 text-red-800 border-red-200',
  deleted: 'bg-red-100 text-red-800 border-red-200',

  shipped: 'bg-blue-100 text-blue-800 border-blue-200',
  kargoda: 'bg-blue-100 text-blue-800 border-blue-200',
  preparing: 'bg-blue-100 text-blue-800 border-blue-200',
  hazırlanıyor: 'bg-blue-100 text-blue-800 border-blue-200',
};

export function StatusBadge({ value }: CustomCellRendererProps) {
  if (!value) return null;

  const key = String(value).toLowerCase();
  const colorClass = STATUS_COLORS[key] ?? 'bg-gray-100 text-gray-800 border-gray-200';

  return (
    <Badge variant="outline" className={cn('font-medium', colorClass)}>
      {value}
    </Badge>
  );
}
