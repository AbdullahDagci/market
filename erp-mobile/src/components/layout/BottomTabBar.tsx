import { useLocation, useNavigate } from 'react-router-dom';
import { Home, PackageCheck, ArrowLeftRight, ClipboardList, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

const tabs = [
  { path: '/', icon: Home, label: 'Ana Sayfa' },
  { path: '/goods-receipt', icon: PackageCheck, label: 'Mal Kabul' },
  { path: '/picking', icon: ArrowLeftRight, label: 'Transfer' },
  { path: '/counting', icon: ClipboardList, label: 'Sayım' },
  { path: '/waste', icon: Trash2, label: 'Fire' },
];

export function BottomTabBar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white safe-bottom">
      <div className="flex items-stretch">
        {tabs.map((tab) => {
          const active = isActive(tab.path);
          const Icon = tab.icon;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 transition-colors',
                active
                  ? 'text-blue-700 bg-blue-50'
                  : 'text-slate-500 active:bg-slate-100'
              )}
            >
              <Icon className={cn('h-6 w-6', active && 'stroke-[2.5]')} />
              <span className={cn('text-[10px] font-medium', active && 'font-bold')}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
