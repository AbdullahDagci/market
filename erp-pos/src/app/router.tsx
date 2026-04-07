import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { usePosStore } from '../store/posStore';

const LoginPage = lazy(() =>
  import('../features/session/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const CashSessionOpenPage = lazy(() =>
  import('../features/session/pages/CashSessionOpenPage').then((m) => ({
    default: m.CashSessionOpenPage,
  }))
);
const CashSessionClosePage = lazy(() =>
  import('../features/session/pages/CashSessionClosePage').then((m) => ({
    default: m.CashSessionClosePage,
  }))
);
const SalePage = lazy(() =>
  import('../features/sale/pages/SalePage').then((m) => ({ default: m.SalePage }))
);
const ReturnPage = lazy(() =>
  import('../features/sale/pages/ReturnPage').then((m) => ({ default: m.ReturnPage }))
);

const Loading = () => (
  <div className="min-h-screen bg-gray-900 flex items-center justify-center">
    <div className="text-white text-xl">Yükleniyor...</div>
  </div>
);

function AuthGuard({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.accessToken);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function SessionGuard({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.accessToken);
  const session = usePosStore((s) => s.session);
  if (!token) return <Navigate to="/login" replace />;
  if (!session) return <Navigate to="/session/open" replace />;
  return <>{children}</>;
}

function SuspenseWrap({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Loading />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <SuspenseWrap>
        <LoginPage />
      </SuspenseWrap>
    ),
  },
  {
    path: '/session/open',
    element: (
      <SuspenseWrap>
        <AuthGuard>
          <CashSessionOpenPage />
        </AuthGuard>
      </SuspenseWrap>
    ),
  },
  {
    path: '/session/close',
    element: (
      <SuspenseWrap>
        <SessionGuard>
          <CashSessionClosePage />
        </SessionGuard>
      </SuspenseWrap>
    ),
  },
  {
    path: '/',
    element: (
      <SuspenseWrap>
        <SessionGuard>
          <SalePage />
        </SessionGuard>
      </SuspenseWrap>
    ),
  },
  {
    path: '/return',
    element: (
      <SuspenseWrap>
        <SessionGuard>
          <ReturnPage />
        </SessionGuard>
      </SuspenseWrap>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
