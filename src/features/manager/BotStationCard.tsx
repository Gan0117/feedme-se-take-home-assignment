import { TierBadge } from '../../components/Badge';
import { ProgressBar } from '../../components/ProgressBar';
import { BotCookingSvg, BotCookingVipSvg, BotIdleSvg } from '../../components/icons/BotIcons';
import { formatCountdown } from '../../engine/format';
import { getProgressPercent, getRemainingMs } from '../../engine/selectors';
import type { Bot, Order } from '../../engine/types';

interface BotStationCardProps {
  bot: Bot;
  activeOrder: Order | null;
  now: number;
}

export function BotStationCard({ bot, activeOrder, now }: BotStationCardProps) {
  const isCooking = bot.status === 'COOKING' && activeOrder !== null;
  const isVipCooking = isCooking && activeOrder.customerTier === 'VIP';

  const remainingMs = isCooking ? getRemainingMs(bot, now) : 0;
  const progressPercent = isCooking ? getProgressPercent(bot, now) : 0;

  if (isVipCooking && activeOrder) {
    return (
      <article
        className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-ink-primary bg-surface-canvas card-elevated"
        aria-label={`Bot ${bot.id} cooking VIP Order ${activeOrder.orderNumber}`}
      >
        <div className="h-1.5 w-full bg-brand-gold" aria-hidden="true" />
        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-ink-primary tabular-nums">
              Bot #{bot.id}
            </span>
            <TierBadge tier="VIP" />
          </div>

          <div className="my-3 flex items-center justify-center rounded-xl bg-surface-warm/70 py-2">
            <BotCookingVipSvg className="h-20 w-24" />
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-extrabold text-ink-primary tabular-nums">
                Order #{activeOrder.orderNumber}
              </span>
              <span className="text-lg font-extrabold text-ink-primary tabular-nums">
                {formatCountdown(remainingMs)}
              </span>
            </div>

            <ProgressBar
              percent={progressPercent}
              label={`Bot #${bot.id} cooking progress`}
              className="mt-2"
            />

            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-status-cooking-ink">
              <span
                className="h-2 w-2 rounded-full bg-status-cooking-border motion-safe:animate-pulse"
                aria-hidden="true"
              />
              <span>COOKING · Priority Lane</span>
            </p>
          </div>
        </div>
      </article>
    );
  }

  if (isCooking && activeOrder) {
    return (
      <article
        className="flex h-full flex-col justify-between rounded-2xl border border-brand-gold-accent bg-surface-canvas p-4 card-elevated"
        aria-label={`Bot ${bot.id} cooking Normal Order ${activeOrder.orderNumber}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-extrabold text-ink-primary tabular-nums">
            Bot #{bot.id}
          </span>
          <TierBadge tier="NORMAL" />
        </div>

        <div className="my-3 flex items-center justify-center rounded-xl bg-status-cooking-bg/45 py-2">
          <BotCookingSvg className="h-20 w-24" />
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-extrabold text-ink-primary tabular-nums">
              Order #{activeOrder.orderNumber}
            </span>
            <span className="text-lg font-extrabold text-status-cooking-ink tabular-nums">
              {formatCountdown(remainingMs)}
            </span>
          </div>

          <ProgressBar
            percent={progressPercent}
            label={`Bot #${bot.id} cooking progress`}
            className="mt-2"
          />

          <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-status-cooking-ink">
            <span
              className="h-2 w-2 rounded-full bg-status-cooking-border motion-safe:animate-pulse"
              aria-hidden="true"
            />
            <span>COOKING</span>
          </p>
        </div>
      </article>
    );
  }

  return (
    <article
      className="flex h-full flex-col justify-between rounded-2xl border border-border-subtle bg-surface-canvas p-4 card-elevated"
      aria-label={`Bot ${bot.id} idle and ready`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold text-ink-primary tabular-nums">
          Bot #{bot.id}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-tier-normal-border bg-tier-normal-bg px-2.5 py-0.5 text-xs font-semibold text-tier-normal-ink">
          <span
            className="h-2 w-2 rounded-full bg-tier-normal-border motion-safe:animate-pulse"
            aria-hidden="true"
          />
          <span>IDLE</span>
        </span>
      </div>

      <div className="my-3 flex items-center justify-center rounded-xl bg-surface-muted/60 py-2">
        <BotIdleSvg className="h-20 w-24" />
      </div>

      <div className="rounded-xl bg-surface-muted px-3 py-2.5 text-center">
        <p className="text-xs font-semibold text-ink-secondary">
          Ready for next order
        </p>
      </div>
    </article>
  );
}
