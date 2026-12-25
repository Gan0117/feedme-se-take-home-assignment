import { useEffect, useState, type FormEvent } from 'react';
import { Check, Info, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/Button';
import { BotCookingVipSvg } from '../../components/icons/BotIcons';
import { FeedMeBrandMark, VipCrownIcon } from '../../components/icons/BrandIcons';
import { useAuth, useToast } from '../../context';
import type { CustomerTier, UserRole } from '../../engine/types';
import type { DemoAccountPreset } from '../../mocks/accounts.mock';
import { AuthServiceError } from '../../services/authApi';
import { RoleToggle } from './RoleToggle';
import { TierSelector } from './TierSelector';

type AuthMode = 'login' | 'signup';

export function AuthPage() {
  const { login, signup, loginAsDemo, authResetNotice, clearAuthResetNotice } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [mode, setMode] = useState<AuthMode>('login');
  const [selectedTier, setSelectedTier] = useState<CustomerTier>('NORMAL');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeDemo, setActiveDemo] = useState<DemoAccountPreset | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const redirectForRole = (nextRole: UserRole) => {
    navigate(nextRole === 'MANAGER' ? '/manager/bots' : '/menu', { replace: true });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    clearAuthResetNotice();
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const session = await login({ email, password, expectedRole: role });
        pushToast(`Welcome back, ${session.name}`, 'success');
        redirectForRole(session.role);
      } else {
        const session = await signup({
          name,
          email,
          password,
          role,
          tier: selectedTier,
        });
        pushToast(`Account created for ${session.name}`, 'success');
        redirectForRole(session.role);
      }
    } catch (err) {
      if (err instanceof AuthServiceError) {
        setError(err.message);
      } else {
        setError('Unable to complete sign in. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (preset: DemoAccountPreset) => {
    setError(null);
    clearAuthResetNotice();
    setActiveDemo(preset);
    setIsSubmitting(true);
    try {
      const session = await loginAsDemo(preset);
      pushToast(
        `Signed in as ${session.name}${session.role === 'CUSTOMER' && session.tier === 'VIP' ? ' (VIP Priority)' : ''}`,
        'success'
      );
      redirectForRole(session.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to launch demo account.');
    } finally {
      setIsSubmitting(false);
      setActiveDemo(null);
    }
  };

  return (
    <main className="min-h-screen bg-surface-muted/40 px-4 py-6 sm:px-6 lg:py-8 flex items-center justify-center">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-border-subtle bg-surface-canvas shadow-[0_8px_30px_rgba(41,41,41,0.06)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Panel */}
        <section className="lg:col-span-5 bg-surface-warm p-6 sm:p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-border-subtle/80">
          <div>
            <div className="flex items-center gap-3">
              <FeedMeBrandMark className="h-11 w-11 shadow-xs rounded-lg" />
              <div>
                <p className="text-lg font-extrabold tracking-tight text-ink-primary leading-tight">
                  FeedMe Kitchen
                </p>
                <p className="text-xs font-semibold text-ink-secondary">
                  Automated Bot Order Controller
                </p>
              </div>
            </div>

            <h1 className="mt-6 lg:mt-10 text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-primary leading-[1.15]">
              Automated Kitchen Dispatch
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              Run side-by-side Customer and Manager tabs with live priority queueing, exact
              10-second cooking bots, and instant cross-tab sync.
            </p>

            <ul className="mt-6 hidden lg:flex flex-col gap-3.5 text-sm font-medium text-ink-primary">
              {[
                'VIP orders cut ahead of Normal orders (FIFO within tier)',
                'Exclusive 1:1 bot pairing with exact 10.0s completion',
                'Instant live sync across tabs with zero backend required',
              ].map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-gold text-ink-primary shadow-xs">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="leading-snug">{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 hidden lg:flex flex-col items-center justify-center rounded-2xl border border-brand-gold-accent/20 bg-surface-canvas/85 p-5 shadow-xs">
            <BotCookingVipSvg className="w-36 h-28" />
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-status-cooking-border/30 bg-status-cooking-bg px-3 py-1 text-xs font-bold text-status-cooking-ink tabular-nums">
              <span
                className="h-2 w-2 rounded-full bg-status-cooking-border motion-safe:animate-pulse"
                aria-hidden="true"
              />
              <span>10.0s Automated Cook</span>
            </span>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="lg:col-span-7 p-6 sm:p-8 lg:p-10">
          {authResetNotice && (
            <div
              role="status"
              className="mb-5 flex items-center gap-2.5 rounded-2xl border border-brand-gold-accent/40 bg-surface-warm px-4 py-3 text-sm font-semibold text-status-queued-ink"
            >
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authResetNotice}</span>
            </div>
          )}

          {/* 1. Role Toggle */}
          <RoleToggle
            value={role}
            onChange={(nextRole) => {
              setRole(nextRole);
              setError(null);
            }}
            disabled={isSubmitting}
          />

          {/* 2. Mode Switch Tabs */}
          <div
            className="mt-6 flex border-b border-border-subtle"
            role="tablist"
            aria-label="Authentication mode"
          >
            {(['login', 'signup'] as const).map((tabMode) => {
              const active = mode === tabMode;
              return (
                <button
                  key={tabMode}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMode(tabMode);
                    setError(null);
                  }}
                  className={`relative px-5 pb-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-inset ${
                    active ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {tabMode === 'login' ? 'Login' : 'Sign Up'}
                  {active && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-brand-gold-accent"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* 3. Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-sm font-bold text-ink-primary mb-1.5"
                >
                  Display Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="e.g. Aina Rahman"
                  aria-invalid={error?.toLowerCase().includes('name') ? true : undefined}
                  className="w-full rounded-xl border border-border-subtle bg-surface-muted/40 px-4 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 transition-colors hover:border-ink-primary/35 focus:border-ink-primary focus:bg-surface-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-1 disabled:opacity-50"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-bold text-ink-primary mb-1.5"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                placeholder={role === 'MANAGER' ? 'manager@feedme.demo' : 'normal@feedme.demo'}
                aria-invalid={error?.toLowerCase().includes('email') ? true : undefined}
                className="w-full rounded-xl border border-border-subtle bg-surface-muted/40 px-4 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 transition-colors hover:border-ink-primary/35 focus:border-ink-primary focus:bg-surface-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-1 disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-bold text-ink-primary mb-1.5"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                placeholder="Min. 4 characters (demo)"
                aria-invalid={error?.toLowerCase().includes('password') ? true : undefined}
                className="w-full rounded-xl border border-border-subtle bg-surface-muted/40 px-4 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 transition-colors hover:border-ink-primary/35 focus:border-ink-primary focus:bg-surface-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-1 disabled:opacity-50"
              />
            </div>

            {role === 'CUSTOMER' && mode === 'signup' && (
              <TierSelector
                selectedTier={selectedTier}
                onTierChange={setSelectedTier}
                mode={mode}
                disabled={isSubmitting}
              />
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-status-cancelled-border bg-status-cancelled-bg px-4 py-2.5 text-sm font-semibold text-status-cancelled-ink"
              >
                {error}
              </div>
            )}

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full mt-1">
              {isSubmitting && !activeDemo && (
                <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
              )}
              <span>
                {isSubmitting && !activeDemo
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Log In'
                    : 'Create Account'}
              </span>
            </Button>
          </form>

          {/* 4. 1-Click Quick Demo Strip */}
          <div className="mt-7 rounded-2xl border border-border-subtle bg-surface-muted/45 p-4">
            <p className="text-center text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Quick Demo Access · 1-Click Launch
            </p>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                disabled={isSubmitting}
                onClick={() => handleDemoLogin('manager')}
                className="flex-col gap-0.5 rounded-xl py-2.5 h-auto"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  {activeDemo === 'manager' && (
                    <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                  )}
                  <span>Demo Manager</span>
                </span>
                <span className="text-[11px] font-medium text-ink-secondary">Bot Console</span>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                disabled={isSubmitting}
                onClick={() => handleDemoLogin('normal')}
                className="flex-col gap-0.5 rounded-xl py-2.5 h-auto"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  {activeDemo === 'normal' && (
                    <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                  )}
                  <span>Demo Normal</span>
                </span>
                <span className="text-[11px] font-medium text-ink-secondary">Standard FIFO</span>
              </Button>

              <Button
                variant="vip"
                size="sm"
                disabled={isSubmitting}
                onClick={() => handleDemoLogin('vip')}
                className="flex-col gap-0.5 rounded-xl py-2.5 h-auto"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  {activeDemo === 'vip' ? (
                    <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                  ) : (
                    <VipCrownIcon className="h-3.5 w-3.5" />
                  )}
                  <span>Demo VIP</span>
                </span>
                <span className="text-[11px] font-medium text-brand-gold/80">Priority Queue</span>
              </Button>
            </div>
            <p className="mt-3 text-center text-xs text-ink-secondary">
              Tip: Open a second browser tab to run Customer and Manager side-by-side.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
