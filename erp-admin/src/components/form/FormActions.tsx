import { Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { PermissionGate } from '../common/PermissionGate';
import { cn } from '../../lib/utils/cn';

interface FormActionsProps {
  onSave: () => void;
  onCancel?: () => void;
  saveLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  isDirty?: boolean;
  savePermission?: string;
  className?: string;
}

export function FormActions({
  onSave,
  onCancel,
  saveLabel = 'Kaydet',
  cancelLabel = 'İptal',
  isLoading = false,
  isDirty = true,
  savePermission,
  className,
}: FormActionsProps) {
  const saveButton = (
    <Button
      type="button"
      onClick={onSave}
      disabled={!isDirty || isLoading}
    >
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {isLoading ? 'Kaydediliyor...' : saveLabel}
    </Button>
  );

  return (
    <div className={cn('flex items-center justify-end gap-2 pt-4', className)}>
      {onCancel && (
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          {cancelLabel}
        </Button>
      )}
      {savePermission ? (
        <PermissionGate permission={savePermission}>{saveButton}</PermissionGate>
      ) : (
        saveButton
      )}
    </div>
  );
}
