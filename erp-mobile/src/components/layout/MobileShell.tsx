import { Outlet } from 'react-router-dom';
import { StatusBar } from './StatusBar';
import { BottomTabBar } from './BottomTabBar';

export function MobileShell() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <StatusBar />
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  );
}
