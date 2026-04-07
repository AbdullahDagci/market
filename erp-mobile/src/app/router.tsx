import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MobileShell } from '../components/layout/MobileShell';
import { useAuthStore } from '../store/authStore';

const LoginPage = lazy(() => import('../features/auth/pages/LoginPage'));
const HomePage = lazy(() => import('../features/home/pages/HomePage'));
const GoodsReceiptListPage = lazy(() => import('../features/goods-receipt/pages/GoodsReceiptListPage'));
const GoodsReceiptPage = lazy(() => import('../features/goods-receipt/pages/GoodsReceiptPage'));
const PickingListPage = lazy(() => import('../features/transfer/pages/PickingListPage'));
const PickingPage = lazy(() => import('../features/transfer/pages/PickingPage'));
const ReceivingListPage = lazy(() => import('../features/transfer/pages/ReceivingListPage'));
const ReceivingPage = lazy(() => import('../features/transfer/pages/ReceivingPage'));
const CountListPage = lazy(() => import('../features/counting/pages/CountListPage'));
const CountPage = lazy(() => import('../features/counting/pages/CountPage'));
const WasteRecordPage = lazy(() => import('../features/waste/pages/WasteRecordPage'));

function Loading() {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-700" />
    </div>
  );
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.accessToken);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <Suspense fallback={<Loading />}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: (
      <AuthGuard>
        <MobileShell />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<Loading />}>
            <HomePage />
          </Suspense>
        ),
      },
      {
        path: 'goods-receipt',
        element: (
          <Suspense fallback={<Loading />}>
            <GoodsReceiptListPage />
          </Suspense>
        ),
      },
      {
        path: 'goods-receipt/:id',
        element: (
          <Suspense fallback={<Loading />}>
            <GoodsReceiptPage />
          </Suspense>
        ),
      },
      {
        path: 'picking',
        element: (
          <Suspense fallback={<Loading />}>
            <PickingListPage />
          </Suspense>
        ),
      },
      {
        path: 'picking/:id',
        element: (
          <Suspense fallback={<Loading />}>
            <PickingPage />
          </Suspense>
        ),
      },
      {
        path: 'receiving',
        element: (
          <Suspense fallback={<Loading />}>
            <ReceivingListPage />
          </Suspense>
        ),
      },
      {
        path: 'receiving/:id',
        element: (
          <Suspense fallback={<Loading />}>
            <ReceivingPage />
          </Suspense>
        ),
      },
      {
        path: 'counting',
        element: (
          <Suspense fallback={<Loading />}>
            <CountListPage />
          </Suspense>
        ),
      },
      {
        path: 'counting/:id',
        element: (
          <Suspense fallback={<Loading />}>
            <CountPage />
          </Suspense>
        ),
      },
      {
        path: 'waste',
        element: (
          <Suspense fallback={<Loading />}>
            <WasteRecordPage />
          </Suspense>
        ),
      },
    ],
  },
]);
