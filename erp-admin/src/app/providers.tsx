import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { TOAST_DURATION } from '../lib/constants';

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

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: TOAST_DURATION,
          style: {
            borderRadius: '8px',
            fontSize: '14px',
          },
        }}
        containerStyle={{ top: 16, right: 16 }}
      />
    </QueryClientProvider>
  );
}
