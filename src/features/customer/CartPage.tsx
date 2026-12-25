import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, CircularStepperButton } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { VipCrownIcon } from '../../components/icons/BrandIcons';
import { EmptyCartSvg } from '../../components/icons/EmptyStateSvgs';
import { FoodIllustration } from '../../components/icons/FoodIllustration';
import { useAuth, useCart } from '../../context';
import { formatCurrency } from '../../engine/format';
import { CheckoutStepper } from './CheckoutStepper';

export function CartPage() {
  const { session } = useAuth();
  const { items, subtotal, tax, total, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  const isVip = session?.tier === 'VIP';

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary mb-6">Your Cart</h1>
        <div className="rounded-2xl border border-border-subtle bg-surface-canvas">
          <EmptyState
            illustration={<EmptyCartSvg />}
            title="Your cart is empty"
            description="Add burgers, breakfast favorites, sides, or drinks to start an order."
            action={
              <Link to="/menu">
                <Button variant="primary">Browse Menu</Button>
              </Link>
            }
          />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <CheckoutStepper currentStep={1} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary">Your Cart</h1>
        <Link
          to="/menu"
          className="text-sm font-bold text-ink-primary underline decoration-brand-gold-accent decoration-2 underline-offset-4 hover:text-brand-gold-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red rounded"
        >
          Add more items
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Line Items */}
        <section className="lg:col-span-8 space-y-3">
          {items.map((entry) => (
            <article
              key={entry.menuItemId}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-canvas p-4 card-elevated"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-surface-warm/90 to-surface-warm/30">
                  <FoodIllustration visualKey={entry.visualKey} className="h-14 w-14" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-ink-primary truncate">{entry.name}</h2>
                  <p className="text-sm font-semibold text-ink-secondary tabular-nums">
                    {formatCurrency(entry.unitPrice)} each
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold-accent/40 bg-surface-warm p-0.5">
                  <CircularStepperButton
                    label={`Decrease quantity for ${entry.name}`}
                    onClick={() => updateQuantity(entry.menuItemId, entry.quantity - 1)}
                    className="h-7 w-7"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </CircularStepperButton>
                  <span className="min-w-6 text-center text-sm font-extrabold tabular-nums text-ink-primary">
                    {entry.quantity}
                  </span>
                  <CircularStepperButton
                    label={`Increase quantity for ${entry.name}`}
                    onClick={() => updateQuantity(entry.menuItemId, entry.quantity + 1)}
                    className="h-7 w-7"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </CircularStepperButton>
                </div>

                <span className="min-w-20 text-right text-base font-extrabold text-ink-primary tabular-nums">
                  {formatCurrency(entry.unitPrice * entry.quantity)}
                </span>

                <button
                  type="button"
                  onClick={() => removeItem(entry.menuItemId)}
                  aria-label={`Remove ${entry.name} from cart`}
                  className="rounded-full p-2 text-ink-secondary transition-colors hover:bg-status-cancelled-bg hover:text-brand-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* Order Summary */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-5 sm:p-6 card-elevated sticky top-24">
            <h2 className="text-lg font-extrabold text-ink-primary">Order Summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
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
              {isVip && (
                <div className="flex items-center justify-between border-t border-border-subtle pt-2.5 text-ink-primary">
                  <dt className="inline-flex items-center gap-1.5 font-bold">
                    <VipCrownIcon className="h-4 w-4 text-brand-gold-accent" />
                    <span>Queue Lane</span>
                  </dt>
                  <dd className="rounded-full bg-ink-primary px-2.5 py-0.5 text-xs font-bold text-brand-gold">
                    VIP Priority
                  </dd>
                </div>
              )}
              <div className="flex justify-between items-baseline border-t border-border-subtle pt-3 text-ink-primary">
                <dt className="text-sm font-bold">Total</dt>
                <dd className="text-xl font-extrabold tabular-nums">{formatCurrency(total)}</dd>
              </div>
            </dl>

            <Button
              size="lg"
              className="mt-6 w-full"
              onClick={() => navigate('/checkout')}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </aside>
      </div>
    </main>
  );
}
