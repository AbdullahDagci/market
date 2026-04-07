import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useOfflineStore } from '../../store/offlineStore';

export function SyncIndicator() {
  const { syncStatus, pendingCount } = useOfflineStore();

  if (syncStatus === 'syncing') {
    return (
      <div className="flex items-center gap-1 text-yellow-300">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-xs">Senkronize ediliyor...</span>
      </div>
    );
  }

  if (syncStatus === 'error' || pendingCount > 0) {
    return (
      <div className="flex items-center gap-1 text-red-300">
        <AlertCircle className="h-4 w-4" />
        <span className="text-xs">{pendingCount} bekleyen</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 text-green-300">
      <CheckCircle2 className="h-4 w-4" />
      <span className="text-xs">Güncel</span>
    </div>
  );
}
