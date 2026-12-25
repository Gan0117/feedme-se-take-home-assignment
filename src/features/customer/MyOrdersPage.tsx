import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TierBadge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { EmptyOrdersSvg } from '../../components/icons/EmptyStateSvgs';
import { useAuth, useWorldState } from '../../context';
import { getQueuePosition } from '../../engine/selectors';
import { OrderStatusCard } from './OrderStatusCard';
import { VipPriorityBanner } from './VipPriorityBanner';

export function MyOrdersPage() {
  const { session } = useAuth();
  const { worldState, now } = useWorldState();

  const myOrders = useMemo(() => {
    if (!session) {
      return [];
    }
    return worldState.orders
      .filter((order) => order.customerId === session.id)
      .sort((a, b) => b.orderNumber - a.orderNumber);
  }, [worldState.orders, session]);

  const botMap = useMemo(() => {
    const map = new Map(worldState.bots.map((bot) => [bot.id, bot]));
    return map;
  }, [worldState.bots]);

  const isVip = session?.tier === 'VIP';

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary">My Orders</h1>
            {session && <TierBadge tier={session.tier} />}
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            Live queue positions and bot cooking countdowns update automatically.
          </p>
        </div>

        <Link to="/menu">
          <Button variant="primary">Order Again</Button>
        </Link>
      </div>

      {isVip && (
        <VipPriorityBanner
          message="VIP Priority lane is active on your account. Active orders appear ahead of Normal queue."
          className="mb-6"
        />
      )}

      {myOrders.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface-canvas">
          <EmptyState
            illustration={<EmptyOrdersSvg />}
            title="No orders placed yet"
            description="Orders you place will appear here with live kitchen status and countdown timers."
            action={
              <Link to="/menu">
                <Button variant="primary">Start Ordering</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => {
            const assignedBot =
              order.assignedBotId !== null ? botMap.get(order.assignedBotId) ?? null : null;
            const queuePosition =
              order.status === 'PENDING' && assignedBot === null
                ? getQueuePosition(worldState, order.orderNumber)
                : null;

            return (
              <OrderStatusCard
                key={order.orderNumber}
                order={order}
                assignedBot={assignedBot}
                queuePosition={queuePosition}
                now={now}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}
