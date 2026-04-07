import type { CustomCellRendererProps } from 'ag-grid-react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '../ui/tooltip';
import { PermissionGate } from '../common/PermissionGate';

interface ActionsCellRendererParams {
  onView?: (data: unknown) => void;
  onEdit?: (data: unknown) => void;
  onDelete?: (data: unknown) => void;
  viewPermission?: string;
  editPermission?: string;
  deletePermission?: string;
}

export function ActionsCellRenderer(
  props: CustomCellRendererProps & ActionsCellRendererParams
) {
  const {
    data,
    onView,
    onEdit,
    onDelete,
    viewPermission,
    editPermission,
    deletePermission,
  } = props;

  if (!data) return null;

  const renderButton = (
    action: ((data: unknown) => void) | undefined,
    permission: string | undefined,
    icon: React.ReactNode,
    label: string,
    variant: 'ghost' | 'destructive' = 'ghost'
  ) => {
    if (!action) return null;

    const btn = (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={variant === 'destructive' ? 'ghost' : 'ghost'}
            size="icon"
            className={`h-8 w-8 ${variant === 'destructive' ? 'text-destructive hover:text-destructive' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              action(data);
            }}
          >
            {icon}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    );

    if (permission) {
      return <PermissionGate permission={permission}>{btn}</PermissionGate>;
    }

    return btn;
  };

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex items-center justify-center gap-1">
        {renderButton(onView, viewPermission, <Eye className="h-4 w-4" />, 'Görüntüle')}
        {renderButton(onEdit, editPermission, <Pencil className="h-4 w-4" />, 'Düzenle')}
        {renderButton(
          onDelete,
          deletePermission,
          <Trash2 className="h-4 w-4" />,
          'Sil',
          'destructive'
        )}
      </div>
    </TooltipProvider>
  );
}
