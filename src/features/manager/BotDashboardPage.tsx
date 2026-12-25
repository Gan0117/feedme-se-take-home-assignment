import { useCallback, useMemo, useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast, useWorldState } from '../../context';
import { getDashboardKpis } from '../../engine/selectors';
import { botApi, orderApi, systemApi } from '../../services';
import { BotBay } from './BotBay';
import { EventLogPanel } from './EventLogPanel';
import { FleetControlBar } from './FleetControlBar';
import { KpiStrip } from './KpiStrip';
import { PendingCompleteColumns } from './PendingCompleteColumns';

export function BotDashboardPage() {
  const { worldState, now, announce } = useWorldState();
  const { pushToast } = useToast();

  const [isBusy, setIsBusy] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const kpis = useMemo(() => getDashboardKpis(worldState), [worldState]);

  const runAction = async (fn: () => Promise<void>, errorFallback: string) => {
    setIsBusy(true);
    try {
      await fn();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : errorFallback, 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddBot = () =>
    void runAction(async () => {
      const next = await botApi.addBot();
      announce(`Bot fleet scaled to ${next.bots.length} bots`);
    }, 'Failed to add cooking bot');

  const handleRemoveBot = () =>
    void runAction(async () => {
      const next = await botApi.removeBot();
      announce(`Bot fleet scaled to ${next.bots.length} bots`);
    }, 'Failed to remove cooking bot');

  const handleSetBotCount = (count: number) =>
    void runAction(async () => {
      const next = await botApi.setBotCount(count);
      announce(`Bot fleet set to ${next.bots.length} bots`);
    }, 'Failed to update bot count');

  const handleQuickOrder = (tier: 'NORMAL' | 'VIP') =>
    void runAction(async () => {
      const created = await orderApi.createQuickDemoOrder(tier);
      const label = tier === 'VIP' ? 'VIP' : 'Normal';
      pushToast(`Created ${label} Order #${created.orderNumber}`, 'success');
      announce(`Created ${label} order number ${created.orderNumber}`);
    }, 'Failed to create demo order');

  const handleCloseReset = useCallback(() => {
    setResetOpen(false);
  }, []);

  const handleConfirmReset = () =>
    void runAction(async () => {
      await systemApi.resetDemo();
      setResetOpen(false);
      pushToast('Demo state reset', 'info');
      announce('Demo state has been reset');
    }, 'Failed to reset demo state');

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary">
            Cooking Bot Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Scale automated cooking stations, monitor live VIP priority dispatch, and inspect event
            logs in real time.
          </p>
        </div>
      </div>

      <KpiStrip kpis={kpis} />

      <FleetControlBar
        botCount={worldState.bots.length}
        isBusy={isBusy}
        onAddBot={handleAddBot}
        onRemoveBot={handleRemoveBot}
        onSetBotCount={handleSetBotCount}
        onQuickNormalOrder={() => handleQuickOrder('NORMAL')}
        onQuickVipOrder={() => handleQuickOrder('VIP')}
        onRequestResetDemo={() => setResetOpen(true)}
      />

      <BotBay
        bots={worldState.bots}
        orders={worldState.orders}
        now={now}
        onAddBot={handleAddBot}
        isBusy={isBusy}
      />

      <PendingCompleteColumns worldState={worldState} now={now} />

      <EventLogPanel entries={worldState.eventLog} />

      <ConfirmDialog
        open={resetOpen}
        title="Reset Demo Environment?"
        description="This will permanently clear all synced orders, active cooking bots, the event log, and non-seeded customer accounts across all open tabs. Seeded demo accounts (Demo Manager, Demo Normal, Demo VIP) will remain available."
        confirmLabel="Reset Everything"
        cancelLabel="Cancel"
        isBusy={isBusy}
        onConfirm={handleConfirmReset}
        onCancel={handleCloseReset}
      />
    </main>
  );
}
