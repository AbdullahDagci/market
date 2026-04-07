import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface TaskCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: 'blue' | 'orange' | 'green' | 'red';
  count?: number;
  onClick?: () => void;
}

const badgeColors = {
  blue: 'bg-blue-100 text-blue-700',
  orange: 'bg-orange-100 text-orange-700',
  green: 'bg-green-100 text-green-700',
  red: 'bg-red-100 text-red-700',
};

export function TaskCard({ title, subtitle, badge, badgeColor = 'blue', count, onClick }: TaskCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl bg-white p-4 text-left shadow-sm border border-slate-200 active:bg-slate-50 transition-colors"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-900 truncate">{title}</h3>
          {badge && (
            <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-medium', badgeColors[badgeColor])}>
              {badge}
            </span>
          )}
        </div>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500 truncate">{subtitle}</p>}
      </div>
      {count !== undefined && (
        <span className="shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
          {count}
        </span>
      )}
      <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
    </button>
  );
}
