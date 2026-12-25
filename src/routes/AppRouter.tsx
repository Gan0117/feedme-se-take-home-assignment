import { useEffect, useRef } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { TopNav } from '../components/TopNav';
import { useAuth, useCart, useToast } from '../context';
import { AuthPage } from '../features/auth/AuthPage';
import { CartPage } from '../features/customer/CartPage';
import { CheckoutPage } from '../features/customer/CheckoutPage';
import { MenuPage } from '../features/customer/MenuPage';
import { MyOrdersPage } from '../features/customer/MyOrdersPage';
import { PaymentPage } from '../features/customer/PaymentPage';
import { BotDashboardPage } from '../features/manager/BotDashboardPage';
import { OrderDashboardPage } from '../features/manager/OrderDashboardPage';
import type { UserRole } from '../engine/types';
import { systemApi } from '../services';

function HomeRedirect() {
  const { session } = useAuth();
  if (!session) {
    return <Navigate to="/auth" replace />;
  }
  return <Navigate to={session.role === 'MANAGER' ? '/manager/bots' : '/menu'} replace />;
}

function AuthRouteGuard() {
  const { session } = useAuth();
  if (session) {
    return <Navigate to={session.role === 'MANAGER' ? '/manager/bots' : '/menu'} replace />;
  }
  return <AuthPage />;
}

function RoleGuard({ allowedRole }: { allowedRole: UserRole }) {
  const { session } = useAuth();
  if (!session) {
    return <Navigate to="/auth" replace />;
  }
  if (session.role !== allowedRole) {
    return <Navigate to={session.role === 'MANAGER' ? '/manager/bots' : '/menu'} replace />;
  }
  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col">
      <TopNav />
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}

function NonEmptyCartGuard() {
  const { items } = useCart();
  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }
  return <Outlet />;
}

/**
 * Handles cross-tab Reset Demo redirection for open seeded Customer tabs
 * if mid-/checkout or /payment when cart clears.
 */
function CrossTabResetObserver() {
  const { session } = useAuth();
  const { pushToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const locationRef = useRef(location.pathname);
  const sessionRef = useRef(session);

  locationRef.current = location.pathname;
  sessionRef.current = session;

  useEffect(() => {
    const unsubscribe = systemApi.subscribeReset(() => {
      const currentSession = sessionRef.current;
      const pathname = locationRef.current;

      if (currentSession?.role === 'CUSTOMER' && currentSession.isSeeded) {
        if (pathname === '/checkout' || pathname === '/payment') {
          pushToast('Demo was reset — cart cleared', 'info');
          navigate('/menu', { replace: true });
        } else {
          pushToast('Demo was reset — cart cleared', 'info');
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [navigate, pushToast]);

  return null;
}

export function AppRouter() {
  return (
    <>
      <CrossTabResetObserver />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/auth" element={<AuthRouteGuard />} />
        <Route path="/login" element={<Navigate to="/auth" replace />} />

        {/* Shared Customer Routes (VIP --EXTEND--> Customer) */}
        <Route element={<RoleGuard allowedRole="CUSTOMER" />}>
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<MyOrdersPage />} />
          <Route element={<NonEmptyCartGuard />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/payment" element={<PaymentPage />} />
          </Route>
        </Route>

        {/* Manager Routes */}
        <Route element={<RoleGuard allowedRole="MANAGER" />}>
          <Route path="/manager" element={<Navigate to="/manager/bots" replace />} />
          <Route path="/manager/bots" element={<BotDashboardPage />} />
          <Route path="/manager/orders" element={<OrderDashboardPage />} />
        </Route>

        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </>
  );
}
