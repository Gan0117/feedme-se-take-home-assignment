import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { TierBadge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { CardIcon, EWalletIcon, QrCodeIcon } from '../../components/icons/BrandIcons';
import { useAuth, useCart, useToast, useWorldState } from '../../context';
import { formatCurrency } from '../../engine/format';
import type { PaymentMethodId } from '../../engine/types';
import { orderApi } from '../../services';
import { CheckoutStepper } from './CheckoutStepper';
import { VipPriorityBanner } from './VipPriorityBanner';

function PaymentMethodIcon({ id }: { id: PaymentMethodId }) {
  switch (id) {
    case 'card':
      return <CardIcon className="h-6 w-6" />;
    case 'ewallet':
      return <EWalletIcon className="h-6 w-6" />;
    case 'duitnow':
      return <QrCodeIcon className="h-6 w-6" />;
  }
}

export function PaymentPage() {
  const { session } = useAuth();
  const { items, notes, total, clearCart } = useCart();
  const { pushToast } = useToast();
  const { announce } = useWorldState();
  const navigate = useNavigate();

  const methods = useMemo(() => orderApi.listPaymentMethods(), []);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isVip = session?.tier === 'VIP';

  const handleConfirmPayment = async () => {
    if (!session || isProcessing || items.length === 0) {
      return;
    }
    setError(null);
    setIsProcessing(true);

    try {
      const result = await orderApi.processMockPayment(
        {
          customerId: session.id,
          customerName: session.name,
          customerTier: session.tier,
          items: items.map((entry) => ({
            id: entry.menuItemId,
            name: entry.name,
            unitPrice: entry.unitPrice,
            quantity: entry.quantity,
          })),
          totalAmount: total,
          notes,
        },
        selectedMethod
      );

      const tierText = result.order.customerTier === 'VIP' ? ' (VIP Priority)' : '';
      pushToast(`Order #${result.order.orderNumber} placed${tierText}`, 'success');
      announce(`Order number ${result.order.orderNumber} placed successfully`);
      navigate('/orders', { replace: true });
      clearCart();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Simulated payment failed. Your cart is safe — please retry.'
      );
      setIsProcessing(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <CheckoutStepper currentStep={3} />
      <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-ink-primary">
        Mock Payment Gateway
      </h1>
      <p className="mb-6 flex items-center gap-1.5 text-sm text-ink-secondary">
        <ShieldCheck className="h-4 w-4 text-status-complete-ink" aria-hidden="true" />
        <span>Prototype simulation — no real card or bank charge occurs.</span>
      </p>

      {isVip && (
        <VipPriorityBanner
          message="VIP Priority confirmed — your order enters ahead of queued Normal orders immediately after payment."
          className="mb-6"
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <section className="md:col-span-7">
          <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-5 sm:p-6 card-elevated">
            <h2 className="text-lg font-extrabold text-ink-primary mb-4">Choose Payment Method</h2>
            <div role="radiogroup" aria-label="Payment method" className="space-y-3">
              {methods.map((method) => {
                const active = selectedMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={isProcessing}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                      active
                        ? 'border-2 border-brand-gold-accent bg-surface-warm shadow-xs'
                        : 'border-border-subtle bg-surface-canvas hover:border-ink-primary/35 hover:bg-surface-muted/40'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                          active
                            ? 'border-ink-primary bg-brand-gold text-ink-primary'
                            : 'border-border-subtle bg-surface-muted text-ink-primary'
                        }`}
                      >
                        <PaymentMethodIcon id={method.id} />
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-ink-primary">{method.label}</p>
                        <p className="text-xs text-ink-secondary">{method.subtitle}</p>
                      </div>
                    </div>
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 ${
                        active ? 'text-brand-gold-accent' : 'text-border-subtle'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-brand-red bg-status-cancelled-bg p-4 text-sm font-semibold text-status-cancelled-ink"
              >
                <p>{error}</p>
                <Button
                  variant="destructive"
                  size="sm"
                  className="mt-3"
                  onClick={handleConfirmPayment}
                >
                  Retry Payment
                </Button>
              </div>
            )}
          </div>
        </section>

        <aside className="md:col-span-5">
          <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-5 sm:p-6 card-elevated">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-ink-primary">Payment Total</h2>
              <TierBadge tier={session?.tier ?? 'NORMAL'} />
            </div>
            <p className="mt-3 text-4xl font-extrabold tracking-tight text-ink-primary tabular-nums">
              {formatCurrency(total)}
            </p>
            <p className="mt-1 text-xs font-semibold text-ink-secondary tabular-nums">
              {items.reduce((sum, i) => sum + i.quantity, 0)} items · Simulated Instant Checkout
            </p>

            <Button
              size="lg"
              disabled={isProcessing}
              onClick={handleConfirmPayment}
              className="mt-6 w-full"
            >
              {isProcessing && (
                <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
              )}
              <span>{isProcessing ? 'Processing payment...' : 'Confirm & Place Order'}</span>
            </Button>

            <Link to="/checkout" className="mt-2.5 block">
              <Button variant="secondary" disabled={isProcessing} className="w-full">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Checkout</span>
              </Button>
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
