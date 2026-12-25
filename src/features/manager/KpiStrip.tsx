import { Bot, CheckCircle2, Clock, Flame, ListOrdered } from 'lucide-react';
import { MAX_BOTS, type DashboardKpis } from '../../engine/types';

interface KpiStripProps {
  kpis: DashboardKpis;
}

export function KpiStrip({ kpis }: KpiStripProps) {
  return (
    <section
      aria-label="Kitchen fleet summary metrics"
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
    >
      {/* Total Bots */}
      <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-4 sm:p-5 card-elevated">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
            Total Bots
          </p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-warm text-brand-gold-accent">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-ink-primary tabular-nums">
          {kpis.totalBots}
          <span className="text-base sm:text-lg font-bold text-ink-secondary"> / {MAX_BOTS}</span>
        </p>
      </div>

      {/* Cooking Bots */}
      <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-4 sm:p-5 card-elevated">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-secondary">
            <span
              className={`h-2 w-2 rounded-full bg-status-cooking-border ${
                kpis.cookingBots > 0 ? 'motion-safe:animate-pulse' : ''
              }`}
              aria-hidden="true"
            />
            <span>Cooking</span>
          </p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-status-cooking-bg text-status-cooking-ink">
            <Flame className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-status-cooking-ink tabular-nums">
          {kpis.cookingBots}
        </p>
      </div>

      {/* Idle Bots */}
      <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-4 sm:p-5 card-elevated">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
            Idle Bots
          </p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-ink-primary tabular-nums">
          {kpis.idleBots}
        </p>
      </div>

      {/* Pending Orders */}
      <div className="rounded-2xl border border-border-subtle bg-surface-canvas p-4 sm:p-5 card-elevated">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
            Pending
          </p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-status-queued-bg text-status-queued-ink">
            <ListOrdered className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-status-queued-ink tabular-nums">
          {kpis.pendingOrders}
        </p>
        <p className="mt-1.5 text-xs font-semibold text-ink-secondary tabular-nums">
          {kpis.pendingVipOrders} VIP · {kpis.pendingNormalOrders} Normal
        </p>
      </div>

      {/* Completed Orders */}
      <div className="col-span-2 sm:col-span-1 rounded-2xl border border-border-subtle bg-surface-canvas p-4 sm:p-5 card-elevated">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
            Completed
          </p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-status-complete-bg text-status-complete-ink">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-status-complete-ink tabular-nums">
          {kpis.completedOrders}
        </p>
      </div>
    </section>
  );
}
