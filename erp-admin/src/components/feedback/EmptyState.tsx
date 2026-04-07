import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';
import { Button } from '../ui/button';
import { PermissionGate } from '../common/PermissionGate';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    permission?: string;
  };
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}: EmptyStateProps) {
  const actionButton = action && (
    <Button onClick={action.onClick}>{action.label}</Button>
  );

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Icon className="h-16 w-16 text-muted-foreground/40" />
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      {action && (
        <div className="mt-4">
          {action.permission ? (
            <PermissionGate permission={action.permission}>
              {actionButton}
            </PermissionGate>
          ) : (
            actionButton
          )}
        </div>
      )}
    </div>
  );
}
