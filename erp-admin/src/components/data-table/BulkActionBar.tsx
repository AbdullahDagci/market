import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '../ui/button';

interface BulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  children: ReactNode;
}

export function BulkActionBar({ selectedCount, onClearSelection, children }: BulkActionBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-muted/50 px-4 py-2">
      <span className="text-sm font-medium">
        {selectedCount} kayıt seçildi
      </span>
      <div className="flex items-center gap-2">{children}</div>
      <Button variant="ghost" size="sm" className="ml-auto" onClick={onClearSelection}>
        <X className="mr-1.5 h-4 w-4" />
        Seçimi Temizle
      </Button>
    </div>
  );
}
