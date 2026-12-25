import { LogOut, ShoppingBag } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useCart, useWorldState } from '../context';
import { TierBadge } from './Badge';
import { FeedMeBrandMark } from './icons/BrandIcons';

export function TopNav() {
  const { session, logout } = useAuth();
  const { totalQuantity } = useCart();
  const { isBroadcastSync } = useWorldState();
  const location = useLocation();
  const navigate = useNavigate();

  if (!session) {
    return null;
  }

  const isMenuGoldBar = session.role === 'CUSTOMER' && location.pathname === '/menu';
  const activeUnderline = isMenuGoldBar ? 'bg-brand-red' : 'bg-brand-gold-accent';

  const handleLogout = async () => {
    await logout();
    navigate('/auth', { replace: true });
  };

  const navLinks =
    session.role === 'MANAGER'
      ? [
          { to: '/manager/bots', label: 'Bot Bay' },
          { to: '/manager/orders', label: 'Orders' },
        ]
      : [
          { to: '/menu', label: 'Menu' },
          { to: '/orders', label: 'My Orders' },
        ];

  return (
    <header
      className={`sticky top-0 z-30 h-[72px] backdrop-blur-md transition-colors ${
        isMenuGoldBar
          ? 'bg-brand-gold/95 border-b border-brand-gold-hover/80 shadow-[0_1px_4px_rgba(41,41,41,0.06)]'
          : 'bg-surface-canvas/95 border-b border-border-subtle shadow-[0_1px_3px_rgba(41,41,41,0.04)]'
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Brand Mark */}
        <div className="flex items-center gap-4 sm:gap-8 min-w-0">
          <Link
            to={session.role === 'MANAGER' ? '/manager/bots' : '/menu'}
            className="flex items-center gap-2.5 shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2"
          >
            <FeedMeBrandMark className="w-10 h-10 sm:w-11 sm:h-11 shadow-xs rounded-lg" />
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="text-[15px] font-extrabold tracking-tight text-ink-primary">
                FeedMe Kitchen
              </span>
              <span className="text-[11px] font-semibold text-ink-primary/65">
                {session.role === 'MANAGER' ? 'Manager Console' : 'Order Kiosk'}
              </span>
            </div>
          </Link>

          {/* Center-Left Nav Links */}
          <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative inline-flex h-[72px] items-center px-3 sm:px-4 text-sm sm:text-[15px] font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-inset ${
                    isActive
                      ? 'text-ink-primary'
                      : isMenuGoldBar
                        ? 'text-ink-primary/70 hover:text-ink-primary'
                        : 'text-ink-secondary hover:text-ink-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className={`absolute bottom-0 left-2.5 right-2.5 h-[3px] rounded-t-full ${activeUnderline}`}
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right Utility Cluster */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {session.role === 'CUSTOMER' ? (
            <>
              <div className="hidden md:flex items-center gap-2 pr-1">
                <span className="text-sm font-bold text-ink-primary truncate max-w-32">
                  {session.name}
                </span>
                <TierBadge tier={session.tier} />
              </div>
              <div className="md:hidden">
                <TierBadge tier={session.tier} />
              </div>

              <Link
                to="/cart"
                aria-label={`Cart with ${totalQuantity} items`}
                className={`relative inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-bold shadow-xs transition-all duration-150 motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 ${
                  isMenuGoldBar
                    ? 'border-ink-primary bg-surface-canvas text-ink-primary hover:bg-surface-warm'
                    : 'border-ink-primary/25 bg-surface-canvas text-ink-primary hover:border-border-strong hover:bg-surface-warm'
                }`}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Cart</span>
                {totalQuantity > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand-red px-1.5 py-0.5 text-[11px] font-bold leading-none text-white tabular-nums">
                    {totalQuantity}
                  </span>
                )}
              </Link>
            </>
          ) : (
            <>
              <span
                title={
                  isBroadcastSync
                    ? 'Live cross-tab sync via BroadcastChannel'
                    : 'Live cross-tab sync via storage event fallback'
                }
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-status-complete-border/60 bg-status-complete-bg px-2.5 py-1 text-xs font-semibold text-status-complete-ink"
              >
                <span
                  className="h-2 w-2 rounded-full bg-status-complete-border motion-safe:animate-pulse"
                  aria-hidden="true"
                />
                <span>{isBroadcastSync ? 'Live Sync' : 'Live Sync (fallback)'}</span>
              </span>
              <span className="hidden md:inline-flex items-center rounded-full border border-border-subtle bg-surface-muted px-3 py-1 text-xs font-bold text-ink-primary">
                {session.name}
              </span>
            </>
          )}

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-bold transition-all duration-150 motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 ${
              isMenuGoldBar
                ? 'border-ink-primary/25 bg-brand-gold/50 hover:bg-brand-gold-hover text-ink-primary'
                : 'border-border-subtle bg-surface-canvas hover:bg-surface-muted hover:border-ink-primary/25 text-ink-primary'
            }`}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
