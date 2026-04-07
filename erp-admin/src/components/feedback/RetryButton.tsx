import { RefreshCw } from 'lucide-react';
import { Button } from '../ui/button';

interface RetryButtonProps {
  onRetry: () => void;
  message?: string;
  retryLabel?: string;
}

export function RetryButton({
  onRetry,
  message = 'Bir hata oluştu',
  retryLabel = 'Tekrar Dene',
}: RetryButtonProps) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" className="mt-3" onClick={onRetry}>
        <RefreshCw className="mr-2 h-4 w-4" />
        {retryLabel}
      </Button>
    </div>
  );
}
