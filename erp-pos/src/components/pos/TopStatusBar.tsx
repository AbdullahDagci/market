import React, { useEffect, useState } from 'react';
import { Store, Monitor, User, Wifi, WifiOff, Clock } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { usePosStore } from '../../store/posStore';
import { formatTime } from '../../lib/utils/formatters';

export const TopStatusBar: React.FC = () => {
  const { store, cashRegister, user } = useAuthStore();
  const session = usePosStore((s) => s.session);
  const [time, setTime] = useState(new Date());
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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

  return (
    <div className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center justify-between text-sm">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-blue-400">
          <Store size={18} />
          <span>{store?.name || '—'}</span>
        </div>
        <div className="flex items-center gap-2 text-green-400">
          <Monitor size={18} />
          <span>{cashRegister?.name || '—'}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-300">
          <User size={18} />
          <span>{user?.fullName || '—'}</span>
        </div>
      </div>
      <div className="flex items-center gap-6">
        {session && (
          <span className="text-green-400 text-xs px-2 py-1 bg-green-900/30 rounded">
            Oturum Açık
          </span>
        )}
        <div className={`flex items-center gap-1 ${online ? 'text-green-400' : 'text-red-400'}`}>
          {online ? <Wifi size={16} /> : <WifiOff size={16} />}
          <span className="text-xs">{online ? 'Çevrimiçi' : 'Çevrimdışı'}</span>
        </div>
        <div className="flex items-center gap-1 text-gray-300">
          <Clock size={16} />
          <span className="font-mono">{formatTime(time)}</span>
        </div>
      </div>
    </div>
  );
};
