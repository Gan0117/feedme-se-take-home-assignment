import { useMemo } from 'react';
import { OrderStatusBadge, TierBadge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { formatCountdown, formatCurrency, formatDateTime, formatTime } from '../../engine/format';
import { getQueuePosition, getRemainingMs } from '../../engine/selectors';
import type { Order, WorldState } from '../../engine/types';
import { RejectOrderPopover } from './RejectOrderPopover';

interface OrderTableProps {
  orders: Order[];
  worldState: WorldState;
  now: number;
  confirmingQueuedOrderId: number | null;
  onRequestReject: (order: Order) => void;
  onConfirmQueuedReject: (orderNumber: number) => void;
  onCancelQueuedReject: () => void;
  isBusy: boolean;
}

function summarizeItems(order: Order): string {
  const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const first = order.items[0]?.name ?? 'Order item';
  if (order.items.length === 1) {
    return `${totalQty} item${totalQty === 1 ? '' : 's'} · ${first}`;
  }
  return `${totalQty} items · ${first} +${order.items.length - 1}`;
}

export function OrderTable({
  orders,
  worldState,
  now,
  confirmingQueuedOrderId,
  onRequestReject,
  onConfirmQueuedReject,
  onCancelQueuedReject,
  isBusy,
}: OrderTableProps) {
  const botMap = useMemo(
    () => new Map(worldState.bots.map((bot) => [bot.id, bot])),
    [worldState.bots]
  );

  const renderStatus = (order: Order) => {
    const assignedBot =
      order.assignedBotId !== null ? botMap.get(order.assignedBotId) ?? null : null;

    if (order.status === 'PENDING' && assignedBot !== null) {
      return (
        <OrderStatusBadge
          status="PENDING"
          assignedBotId={order.assignedBotId}
          label={`Cooking · Bot #${assignedBot.id} · ${formatCountdown(getRemainingMs(assignedBot, now))}`}
        />
      );
    }

    if (order.status === 'PENDING') {
      const pos = getQueuePosition(worldState, order.orderNumber);
      return (
        <OrderStatusBadge
          status="PENDING"
          label={pos !== null ? `In Queue · Pos #${pos}` : 'In Queue'}
        />
      );
    }

    if (order.status === 'COMPLETE') {
      return (
        <OrderStatusBadge
          status="COMPLETE"
          label={
            order.completedAt !== null ? `COMPLETE · ${formatTime(order.completedAt)}` : 'COMPLETE'
          }
        />
      );
    }

    return (
      <OrderStatusBadge
        status="CANCELLED"
        label={
          order.cancelledAt !== null ? `CANCELLED · ${formatTime(order.cancelledAt)}` : 'CANCELLED'
        }
      />
    );
  };

  return (
    <>
      {/* Desktop / Tablet Table (>= 640px) */}
      <div className="hidden sm:block overflow-x-auto rounded-2xl border border-border-subtle bg-surface-canvas card-elevated">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-subtle bg-surface-muted/80 text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
              <th className="py-3.5 px-4">Order #</th>
              <th className="py-3.5 px-4">Placed</th>
              <th className="py-3.5 px-4">Customer &amp; Tier</th>
              <th className="py-3.5 px-4">Items</th>
              <th className="py-3.5 px-4 text-right">Total</th>
              <th className="py-3.5 px-4">Status / Progress</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle text-sm">
            {orders.map((order) => {
              const isVip = order.customerTier === 'VIP';
              const isPending = order.status === 'PENDING';
              const isConfirmingInline = confirmingQueuedOrderId === order.orderNumber;

              return (
                <tr
                  key={order.orderNumber}
                  className={`transition-colors hover:bg-surface-warm/45 ${
                    isVip ? 'border-l-[4px] border-l-brand-gold-accent' : ''
                  }`}
                >
                  <td className="py-3.5 px-4 font-extrabold text-ink-primary tabular-nums whitespace-nowrap">
                    #{order.orderNumber}
                  </td>
                  <td
                    className="py-3.5 px-4 font-semibold text-ink-secondary tabular-nums whitespace-nowrap"
                    title={formatDateTime(order.createdAt)}
                  >
                    {formatTime(order.createdAt)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink-primary">{order.customerName}</span>
                      <TierBadge tier={order.customerTier} />
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-ink-secondary max-w-56 truncate">
                    {summarizeItems(order)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-extrabold text-ink-primary tabular-nums whitespace-nowrap">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="py-3.5 px-4">{renderStatus(order)}</td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    {!isPending ? (
                      <span className="text-ink-secondary font-semibold" aria-label="No actions available">
                        —
                      </span>
                    ) : isConfirmingInline ? (
                      <RejectOrderPopover
                        orderNumber={order.orderNumber}
                        isBusy={isBusy}
                        onConfirm={() => onConfirmQueuedReject(order.orderNumber)}
                        onCancel={onCancelQueuedReject}
                      />
                    ) : (
                      <Button
                        variant="destructiveOutline"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => onRequestReject(order)}
                        className="px-3 py-1.5 text-xs"
                      >
                        Reject
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards (< 640px) */}
      <div className="sm:hidden space-y-3">
        {orders.map((order) => {
          const isVip = order.customerTier === 'VIP';
          const isPending = order.status === 'PENDING';
          const isConfirmingInline = confirmingQueuedOrderId === order.orderNumber;

          return (
            <article
              key={order.orderNumber}
              className={`rounded-2xl border border-border-subtle bg-surface-canvas p-4 card-elevated ${
                isVip ? 'border-l-[4px] border-l-brand-gold-accent' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold text-ink-primary tabular-nums">
                    #{order.orderNumber}
                  </span>
                  <TierBadge tier={order.customerTier} />
                </div>
                <span className="text-xs font-semibold text-ink-secondary tabular-nums">
                  {formatTime(order.createdAt)}
                </span>
              </div>

              <div className="mt-2">{renderStatus(order)}</div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border-subtle pt-3 text-sm">
                <div className="min-w-0">
                  <p className="font-bold text-ink-primary truncate">{order.customerName}</p>
                  <p className="text-xs text-ink-secondary truncate">{summarizeItems(order)}</p>
                </div>
                <span className="text-base font-extrabold text-ink-primary tabular-nums shrink-0">
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>

              {isPending && (
                <div className="mt-3">
                  {isConfirmingInline ? (
                    <RejectOrderPopover
                      orderNumber={order.orderNumber}
                      isBusy={isBusy}
                      onConfirm={() => onConfirmQueuedReject(order.orderNumber)}
                      onCancel={onCancelQueuedReject}
                    />
                  ) : (
                    <Button
                      variant="destructiveOutline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => onRequestReject(order)}
                      className="w-full"
                    >
                      Reject
                    </Button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
