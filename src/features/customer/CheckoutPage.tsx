import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { TierBadge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { useAuth, useCart } from '../../context';
import { formatCurrency } from '../../engine/format';
import { CheckoutStepper } from './CheckoutStepper';
import { VipPriorityBanner } from './VipPriorityBanner';

export function CheckoutPage() {
  const { session } = useAuth();
  const { items, notes, setNotes, subtotal, tax, total } = useCart();
  const navigate = useNavigate();

  const isVip = session?.tier === 'VIP';

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <CheckoutStepper currentStep={2} />
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-ink-primary">Checkout</h1>

      {isVip && (
        <VipPriorityBanner
          message="Your order will be tagged VIP Priority and processed ahead of all Normal orders."
          className="mb-6"
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 space-y-5">
          {/* Customer Details Confirmation */}
          <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-5 sm:p-6 card-elevated">
            <h2 className="text-lg font-extrabold text-ink-primary">Customer Details</h2>
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
                  Name
                </dt>
                <dd className="mt-1 font-bold text-ink-primary">{session?.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
                  Membership Tier
                </dt>
                <dd className="mt-1">
                  <TierBadge tier={session?.tier ?? 'NORMAL'} />
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
                  Email
                </dt>
                <dd className="mt-1 font-semibold text-ink-primary">{session?.email}</dd>
              </div>
            </dl>
          </div>

          {/* Kitchen Notes */}
          <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-5 sm:p-6 card-elevated">
            <div className="flex items-center justify-between gap-2 mb-2">
              <label htmlFor="order-notes" className="text-lg font-extrabold text-ink-primary">
                Kitchen Notes <span className="text-xs font-semibold text-ink-secondary">(Optional)</span>
              </label>
              <span className="text-xs font-semibold text-ink-secondary tabular-nums">
                {notes.length}/160
              </span>
            </div>
            <textarea
              id="order-notes"
              rows={3}
              maxLength={160}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. No pickles, extra chili sauce, light ice..."
              className="w-full rounded-xl border border-border-subtle bg-surface-muted/40 px-4 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 transition-colors hover:border-ink-primary/35 focus:border-ink-primary focus:bg-surface-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-1"
            />
          </div>
        </section>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-5 sm:p-6 card-elevated sticky top-24">
            <h2 className="text-lg font-extrabold text-ink-primary">Order Review</h2>
            <ul className="mt-4 space-y-2.5 text-sm border-b border-border-subtle pb-4">
              {items.map((item) => (
                <li key={item.menuItemId} className="flex justify-between gap-2">
                  <span className="text-ink-primary">
                    <span className="font-bold tabular-nums">{item.quantity}x</span> {item.name}
                  </span>
                  <span className="font-semibold text-ink-secondary tabular-nums shrink-0">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-ink-primary tabular-nums">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <dt>SST (6%)</dt>
                <dd className="font-semibold text-ink-primary tabular-nums">
                  {formatCurrency(tax)}
                </dd>
              </div>
              <div className="flex justify-between items-baseline border-t border-border-subtle pt-3 text-ink-primary">
                <dt className="text-sm font-bold">Total Due</dt>
                <dd className="text-xl font-extrabold tabular-nums">{formatCurrency(total)}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-2.5">
              <Button size="lg" className="w-full" onClick={() => navigate('/payment')}>
                <span>Pay Now</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Link to="/cart" className="w-full">
                <Button variant="secondary" size="md" className="w-full">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Cart</span>
                </Button>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
