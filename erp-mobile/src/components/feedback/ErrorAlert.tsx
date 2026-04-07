import { AlertTriangle, X } from 'lucide-react';

interface ErrorAlertProps {
  message: string;
  onClose?: () => void;
}

export function ErrorAlert({ message, onClose }: ErrorAlertProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
        <p className="flex-1 text-sm font-medium text-red-700">{message}</p>
        {onClose && (
          <button onClick={onClose} className="shrink-0 active:opacity-60">
            <X className="h-4 w-4 text-red-400" />
          </button>
        )}
      </div>
    </div>
  );
}
