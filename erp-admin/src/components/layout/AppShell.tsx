import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { SessionTimeout } from './SessionTimeout';
import { NetworkStatus } from './NetworkStatus';

export function AppShell() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <NetworkStatus />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
      <SessionTimeout />
    </div>
  );
}
