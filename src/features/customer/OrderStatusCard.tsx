import { Check } from 'lucide-react';
import { OrderStatusBadge, TierBadge } from '../../components/Badge';
import { ProgressBar } from '../../components/ProgressBar';
import { formatCountdown, formatCurrency, formatDateTime, formatTime } from '../../engine/format';
import { getProgressPercent, getRemainingMs } from '../../engine/selectors';
import type { Bot, Order } from '../../engine/types';

interface OrderStatusCardProps {
  order: Order;
  assignedBot: Bot | null;
  queuePosition: number | null;
  now: number;
}

const TRACK_STEPS = [
  { key: 'queued', label: 'Queued' },
  { key: 'cooking', label: 'Cooking' },
  { key: 'complete', label: 'Complete' },
] as const;

export function OrderStatusCard({ order, assignedBot, queuePosition, now }: OrderStatusCardProps) {
  const isVip = order.customerTier === 'VIP';
  const isCooking = order.status === 'PENDING' && assignedBot !== null;
  const isComplete = order.status === 'COMPLETE';
  const isCancelled = order.status === 'CANCELLED';
  const remainingMs = isCooking && assignedBot ? getRemainingMs(assignedBot, now) : 0;
  const progressPercent = isCooking && assignedBot ? getProgressPercent(assignedBot, now) : 0;

  const activeStageIndex = isComplete ? 2 : isCooking ? 1 : 0;

  let statusLabel: string | undefined;
  if (order.status === 'PENDING' && isCooking && assignedBot) {
    statusLabel = `Cooking · Bot #${assignedBot.id}`;
  } else if (order.status === 'PENDING') {
    statusLabel = queuePosition !== null ? `In Queue · Position #${queuePosition}` : 'In Queue';
  } else if (isComplete && order.completedAt !== null) {
    statusLabel = `COMPLETE · ${formatTime(order.completedAt)}`;
  } else if (isCancelled && order.cancelledAt !== null) {
    statusLabel = `CANCELLED · ${formatTime(order.cancelledAt)}`;
  }

  return (
    <article
      className={`rounded-2xl border border-border-subtle bg-surface-canvas p-5 card-elevated ${
        isVip ? 'border-l-[4px] border-l-brand-gold-accent' : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-xl font-extrabold text-ink-primary tabular-nums">
            Order #{order.orderNumber}
          </h3>
          <TierBadge tier={order.customerTier} />
          <OrderStatusBadge
            status={order.status}
            assignedBotId={order.assignedBotId}
            label={statusLabel}
          />
        </div>
        <div className="text-right">
          <p className="text-lg font-extrabold text-ink-primary tabular-nums">
            {formatCurrency(order.totalAmount)}
          </p>
          <p
            className="text-xs font-semibold text-ink-secondary tabular-nums"
            title={formatDateTime(order.createdAt)}
          >
            Placed {formatTime(order.createdAt)}
          </p>
        </div>
      </div>

      {/* 3-Step Live Order Tracker (non-cancelled orders) */}
      {!isCancelled && (
        <div
          className="mt-4 flex items-center gap-2"
          aria-label={`Order #${order.orderNumber} stage`}
        >
          {TRACK_STEPS.map((step, idx) => {
            const done = isComplete || idx < activeStageIndex;
            const current = !isComplete && idx === activeStageIndex;
            return (
              <div key={step.key} className="flex flex-1 items-center gap-2 last:flex-none">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                      done
                        ? 'bg-status-complete-border text-white'
                        : current
                          ? 'bg-brand-gold text-ink-primary border border-ink-primary'
                          : 'bg-surface-muted text-ink-secondary border border-border-subtle'
                    }`}
                  >
                    {done ? <Check className="h-3 w-3" aria-hidden="true" /> : idx + 1}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      done
                        ? 'text-status-complete-ink'
                        : current
                          ? 'text-ink-primary'
                          : 'text-ink-secondary'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < TRACK_STEPS.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 rounded-full ${
                      idx < activeStageIndex || isComplete
                        ? 'bg-status-complete-border'
                        : 'bg-border-subtle'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Live Cooking Countdown */}
      {isCooking && assignedBot && (
        <div className="mt-4 rounded-xl border border-status-cooking-border/35 bg-status-cooking-bg/60 p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-status-cooking-ink">
            <span className="tabular-nums">Bot #{assignedBot.id} is preparing your order</span>
            <span className="text-base font-extrabold tabular-nums">
              {formatCountdown(remainingMs)} left
            </span>
          </div>
          <ProgressBar
            percent={progressPercent}
            label={`Order #${order.orderNumber} cooking progress`}
          />
        </div>
      )}

      {/* Items list */}
      <ul className="mt-4 space-y-1.5 border-t border-border-subtle pt-3">
        {order.items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 text-sm text-ink-primary"
          >
            <span>
              <span className="font-bold tabular-nums">{item.quantity}x</span> {item.name}
            </span>
            <span className="font-semibold text-ink-secondary tabular-nums">
              {formatCurrency(item.unitPrice * item.quantity)}
            </span>
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="mt-3 rounded-xl bg-surface-muted px-3 py-2 text-xs text-ink-secondary">
          <span className="font-bold text-ink-primary">Notes:</span> {order.notes}
        </p>
      )}
    </article>
  );
}
