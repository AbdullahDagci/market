import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { useOnlineStatus } from '../lib/hooks/useOnlineStatus';
import { startAutoSync } from '../lib/offline/syncManager';
import { useOfflineStore } from '../store/offlineStore';
import { onSyncStatusChange } from '../lib/offline/syncManager';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function SyncProvider({ children }: { children: React.ReactNode }) {
  useOnlineStatus();
  const { setSyncStatus, setPendingCount } = useOfflineStore();

  useEffect(() => {
    const cleanup = startAutoSync();
    const unsubscribe = onSyncStatusChange((status, pending) => {
      setSyncStatus(status);
      setPendingCount(pending);
    });
    return () => {
      cleanup();
      unsubscribe();
    };
  }, [setSyncStatus, setPendingCount]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SyncProvider>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              fontSize: '14px',
              borderRadius: '12px',
              padding: '12px 16px',
            },
          }}
        />
      </SyncProvider>
    </QueryClientProvider>
  );
}
