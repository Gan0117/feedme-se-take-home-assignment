import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../../components/Button';
import { DualToneRibbon } from '../../components/DualToneRibbon';
import { EmptyState } from '../../components/EmptyState';
import { EmptyBotBaySvg } from '../../components/icons/EmptyStateSvgs';
import type { Bot, Order } from '../../engine/types';
import { BotStationCard } from './BotStationCard';

interface BotBayProps {
  bots: Bot[];
  orders: Order[];
  now: number;
  onAddBot: () => void;
  isBusy: boolean;
}

export function BotBay({ bots, orders, now, onAddBot, isBusy }: BotBayProps) {
  const orderMap = useMemo(
    () => new Map(orders.map((order) => [order.orderNumber, order])),
    [orders]
  );

  const sortedBots = useMemo(() => [...bots].sort((a, b) => a.id - b.id), [bots]);

  return (
    <section aria-label="2D Cooking Bot Visualization Bay">
      <DualToneRibbon
        title="Cooking Bot Bay"
        count={bots.length}
        rightSlot={
          <span className="text-xs font-semibold text-ink-secondary">
            Live 2D Fleet (0–20 stations · 10.0s per order)
          </span>
        }
        className="mb-3"
      />

      <div className="rounded-2xl border border-border-subtle bg-surface-warm/75 kitchen-dot-grid p-4 sm:p-5">
        {sortedBots.length === 0 ? (
          <EmptyState
            illustration={<EmptyBotBaySvg className="w-28 h-24" />}
            title="No cooking bots active"
            description={'Click "+ Bot" or set a fleet count to deploy automated cooking stations.'}
            action={
              <Button variant="primary" size="sm" disabled={isBusy} onClick={onAddBot}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Bot</span>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sortedBots.map((bot) => {
              const activeOrder =
                bot.currentOrderId !== null ? orderMap.get(bot.currentOrderId) ?? null : null;
              return (
                <BotStationCard key={bot.id} bot={bot} activeOrder={activeOrder} now={now} />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
