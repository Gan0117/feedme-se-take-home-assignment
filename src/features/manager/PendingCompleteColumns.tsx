import { useMemo } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { OrderStatusBadge, TierBadge } from '../../components/Badge';
import { DualToneRibbon } from '../../components/DualToneRibbon';
import { EmptyState } from '../../components/EmptyState';
import { ProgressBar } from '../../components/ProgressBar';
import { formatCountdown, formatCurrency, formatTime } from '../../engine/format';
import {
  getCompleteOrdersSorted,
  getPendingOrdersSorted,
  getProgressPercent,
  getQueuePosition,
  getRemainingMs,
} from '../../engine/selectors';
import type { WorldState } from '../../engine/types';

interface PendingCompleteColumnsProps {
  worldState: WorldState;
  now: number;
}

export function PendingCompleteColumns({ worldState, now }: PendingCompleteColumnsProps) {
  const pendingOrders = useMemo(() => getPendingOrdersSorted(worldState), [worldState]);
  const completeOrders = useMemo(() => getCompleteOrdersSorted(worldState), [worldState]);
  const botMap = useMemo(
    () => new Map(worldState.bots.map((bot) => [bot.id, bot])),
    [worldState.bots]
  );

  return (
    <section
      aria-label="Live pending and complete order areas"
      className="grid grid-cols-1 lg:grid-cols-2 gap-6"
    >
      {/* PENDING Column */}
      <div className="flex flex-col">
        <DualToneRibbon title="PENDING" count={pendingOrders.length} className="mb-3" />
        <div className="flex-1 rounded-2xl border border-border-subtle bg-surface-canvas p-4 max-h-[420px] overflow-y-auto card-elevated">
          {pendingOrders.length === 0 ? (
            <EmptyState
              compact
              illustration={
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-status-complete-bg text-status-complete-ink">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
              }
              title="Queue is clear"
              description="New Normal and VIP orders will appear here in priority order."
            />
          ) : (
            <ul className="space-y-3">
              {pendingOrders.map((order) => {
                const isVip = order.customerTier === 'VIP';
                const assignedBot =
                  order.assignedBotId !== null ? botMap.get(order.assignedBotId) ?? null : null;
                const isCooking = assignedBot !== null;
                const queuePos = isCooking ? null : getQueuePosition(worldState, order.orderNumber);
                const remainingMs = assignedBot ? getRemainingMs(assignedBot, now) : 0;
                const progress = assignedBot ? getProgressPercent(assignedBot, now) : 0;

                return (
                  <li
                    key={order.orderNumber}
                    className={`rounded-xl border border-border-subtle bg-surface-canvas p-3.5 transition-colors hover:bg-surface-warm/35 ${
                      isVip ? 'border-l-[4px] border-l-brand-gold-accent' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-ink-primary tabular-nums">
                          #{order.orderNumber}
                        </span>
                        <TierBadge tier={order.customerTier} />
                        <OrderStatusBadge
                          status="PENDING"
                          assignedBotId={order.assignedBotId}
                          label={
                            isCooking && assignedBot
                              ? `Cooking · Bot #${assignedBot.id}`
                              : `In Queue · Position #${queuePos ?? 1}`
                          }
                        />
                      </div>
                      <span className="text-xs font-semibold text-ink-secondary tabular-nums">
                        {formatTime(order.createdAt)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-xs text-ink-secondary">
                      <span className="truncate">
                        {order.customerName} · {order.items.reduce((s, i) => s + i.quantity, 0)}{' '}
                        items
                      </span>
                      <span className="font-bold text-ink-primary tabular-nums shrink-0">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>

                    {isCooking && assignedBot && (
                      <div className="mt-2.5 flex items-center gap-2.5">
                        <ProgressBar
                          compact
                          percent={progress}
                          label={`Order #${order.orderNumber} progress`}
                        />
                        <span className="w-11 text-right text-xs font-extrabold text-status-cooking-ink tabular-nums shrink-0">
                          {formatCountdown(remainingMs)}
                        </span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* COMPLETE Column */}
      <div className="flex flex-col">
        <DualToneRibbon title="COMPLETE" count={completeOrders.length} className="mb-3" />
        <div className="flex-1 rounded-2xl border border-border-subtle bg-surface-canvas p-4 max-h-[420px] overflow-y-auto card-elevated">
          {completeOrders.length === 0 ? (
            <EmptyState
              compact
              illustration={
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
              }
              title="No completed orders yet"
              description="Orders move here automatically after 10.0s of bot cooking."
            />
          ) : (
            <ul className="space-y-3">
              {completeOrders.map((order) => {
                const isVip = order.customerTier === 'VIP';
                return (
                  <li
                    key={order.orderNumber}
                    className={`rounded-xl border border-border-subtle bg-surface-canvas p-3.5 transition-colors hover:bg-surface-muted/40 ${
                      isVip ? 'border-l-[4px] border-l-brand-gold-accent' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-ink-primary tabular-nums">
                          #{order.orderNumber}
                        </span>
                        <TierBadge tier={order.customerTier} />
                        <OrderStatusBadge
                          status="COMPLETE"
                          label={
                            order.completedAt !== null
                              ? `COMPLETE · ${formatTime(order.completedAt)}`
                              : 'COMPLETE'
                          }
                        />
                      </div>
                      <span className="text-sm font-extrabold text-ink-primary tabular-nums">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-ink-secondary truncate">
                      {order.customerName} · {order.items.reduce((s, i) => s + i.quantity, 0)} items
                      · Placed {formatTime(order.createdAt)}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
