import { Wifi, WifiOff, User } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useOfflineStore } from '../../store/offlineStore';
import { SyncIndicator } from './SyncIndicator';

export function StatusBar() {
  const user = useAuthStore((s) => s.user);
  const isOnline = useOfflineStore((s) => s.isOnline);

  return (
    <div className="sticky top-0 z-50 flex items-center justify-between bg-blue-800 px-4 py-2 text-white safe-top">
      <div className="flex items-center gap-2">
        {isOnline ? (
          <Wifi className="h-4 w-4 text-green-300" />
        ) : (
          <WifiOff className="h-4 w-4 text-red-300" />
        )}
        <span className="text-xs font-medium">
          {isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}
        </span>
      </div>
      <SyncIndicator />
      <div className="flex items-center gap-1.5">
        <User className="h-4 w-4" />
        <span className="text-xs font-medium truncate max-w-[120px]">
          {user?.fullName || 'Kullanıcı'}
        </span>
      </div>
    </div>
  );
}
