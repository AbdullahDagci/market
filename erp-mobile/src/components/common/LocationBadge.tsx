import { MapPin } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface LocationBadgeProps {
  location: string;
  active?: boolean;
}

export function LocationBadge({ location, active = false }: LocationBadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium',
      active ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
    )}>
      <MapPin className="h-3 w-3" />
      {location}
    </span>
  );
}
