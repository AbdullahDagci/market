import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const NetworkStatusBar: React.FC = () => {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div className="bg-red-600 text-white text-center py-2 px-4 flex items-center justify-center gap-2 text-sm font-medium">
      <WifiOff size={16} />
      <span>İnternet bağlantısı kesildi. Bağlantı yeniden kurulduğunda işlemler devam edecek.</span>
    </div>
  );
};
