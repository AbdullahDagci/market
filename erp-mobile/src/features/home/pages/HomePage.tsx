import { useNavigate } from 'react-router-dom';
import { PackageCheck, ArrowLeftRight, ClipboardList, Trash2, LogOut } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useOfflineStore } from '../../../store/offlineStore';
import { PullToRefresh } from '../../../components/feedback/PullToRefresh';
import { useQueryClient } from '@tanstack/react-query';

const quickActions = [
  {
    label: 'Mal Kabul',
    icon: PackageCheck,
    path: '/goods-receipt',
    color: 'bg-blue-100 text-blue-700',
    desc: 'Bekleyen siparişleri teslim al',
  },
  {
    label: 'Transfer',
    icon: ArrowLeftRight,
    path: '/picking',
    color: 'bg-purple-100 text-purple-700',
    desc: 'Depo transfer işlemleri',
  },
  {
    label: 'Sayım',
    icon: ClipboardList,
    path: '/counting',
    color: 'bg-amber-100 text-amber-700',
    desc: 'Stok sayım işlemleri',
  },
  {
    label: 'Fire',
    icon: Trash2,
    path: '/waste',
    color: 'bg-red-100 text-red-700',
    desc: 'Fire ve zaiyat kayıtları',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { pendingCount, syncStatus } = useOfflineStore();

  const handleRefresh = async () => {
    await queryClient.invalidateQueries();
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Merhaba, {user?.fullName?.split(' ')[0] || 'Kullanıcı'}
            </h1>
            <p className="text-sm text-slate-500">
              {user?.warehouseName || 'Depo yönetim paneli'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 active:bg-slate-200"
          >
            <LogOut className="h-5 w-5 text-slate-600" />
          </button>
        </div>

        {/* Pending sync warning */}
        {pendingCount > 0 && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
            <p className="text-sm font-medium text-amber-800">
              {pendingCount} bekleyen işlem senkronize edilecek
            </p>
            <p className="text-xs text-amber-600 mt-0.5">
              {syncStatus === 'syncing' ? 'Senkronize ediliyor...' : 'İnternet bağlantısı bekleniyor'}
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-500 uppercase tracking-wide">
            Hızlı İşlemler
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.path}
                  onClick={() => navigate(action.path)}
                  className="flex flex-col items-start rounded-xl bg-white p-4 shadow-sm border border-slate-200 active:bg-slate-50 transition-colors text-left"
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${action.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-semibold text-slate-900">{action.label}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{action.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </PullToRefresh>
  );
}
