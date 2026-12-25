import { useEffect, useState, type FormEvent } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { Button } from '../../components/Button';
import { VipCrownIcon } from '../../components/icons/BrandIcons';
import { MAX_BOTS } from '../../engine/types';

interface FleetControlBarProps {
  botCount: number;
  isBusy: boolean;
  onAddBot: () => void;
  onRemoveBot: () => void;
  onSetBotCount: (count: number) => void;
  onQuickNormalOrder: () => void;
  onQuickVipOrder: () => void;
  onRequestResetDemo: () => void;
}

export function FleetControlBar({
  botCount,
  isBusy,
  onAddBot,
  onRemoveBot,
  onSetBotCount,
  onQuickNormalOrder,
  onQuickVipOrder,
  onRequestResetDemo,
}: FleetControlBarProps) {
  const [countInput, setCountInput] = useState(String(botCount));
  const [helperNotice, setHelperNotice] = useState<string | null>(null);

  useEffect(() => {
    setCountInput(String(botCount));
  }, [botCount]);

  const handleApplySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = Number(countInput);
    if (!Number.isFinite(parsed) || countInput.trim() === '') {
      setHelperNotice(`Allowed range: 0–${MAX_BOTS} bots`);
      setCountInput(String(botCount));
      return;
    }
    const floored = Math.floor(parsed);
    if (floored < 0 || floored > MAX_BOTS) {
      const clamped = Math.min(MAX_BOTS, Math.max(0, floored));
      setHelperNotice(`Clamped to valid range (0–${MAX_BOTS})`);
      setCountInput(String(clamped));
      onSetBotCount(clamped);
      return;
    }
    setHelperNotice(floored !== parsed ? `Rounded down to ${floored} bots` : null);
    onSetBotCount(floored);
  };

  return (
    <section
      aria-label="Fleet and demo order controls"
      className="rounded-2xl border border-border-subtle bg-surface-canvas p-4 card-elevated"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0 lg:divide-x lg:divide-border-subtle">
        {/* Group 1: Fleet Scaling Controls */}
        <div className="flex flex-col gap-1.5 lg:pr-5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            Fleet Scaling
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={botCount <= 0 || isBusy}
              aria-busy={isBusy}
              aria-label="Remove newest bot"
              title={botCount <= 0 ? 'Minimum 0 bots reached' : 'Destroy newest bot (LIFO)'}
              onClick={() => {
                setHelperNotice(null);
                onRemoveBot();
              }}
              className="h-9 px-3.5 hover:border-brand-red hover:text-brand-red hover:bg-status-cancelled-bg/50"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
              <span>Bot</span>
            </Button>

            <form
              onSubmit={handleApplySubmit}
              className="inline-flex items-center gap-1.5"
              noValidate
            >
              <label htmlFor="bot-count-input" className="sr-only">
                Target bot count (0 to {MAX_BOTS})
              </label>
              <input
                id="bot-count-input"
                type="number"
                min={0}
                max={MAX_BOTS}
                step={1}
                value={countInput}
                disabled={isBusy}
                onChange={(e) => setCountInput(e.target.value)}
                className="h-9 w-16 rounded-full border border-border-subtle bg-surface-muted/50 text-center text-sm font-extrabold text-ink-primary tabular-nums transition-colors hover:border-ink-primary/35 focus:border-ink-primary focus:bg-surface-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-1"
              />
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                disabled={isBusy}
                className="h-9 px-3.5"
              >
                Apply
              </Button>
            </form>

            <Button
              variant="primary"
              size="sm"
              disabled={botCount >= MAX_BOTS || isBusy}
              aria-busy={isBusy}
              aria-label="Add cooking bot"
              title={
                botCount >= MAX_BOTS
                  ? `Fleet at max capacity (${MAX_BOTS} bots)`
                  : 'Add a new cooking bot'
              }
              onClick={() => {
                setHelperNotice(null);
                onAddBot();
              }}
              className="h-9 px-4"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Bot</span>
            </Button>
          </div>
        </div>

        {/* Group 2: Quick-Order Demo Triggers (README mandatory buttons) */}
        <div className="flex flex-col gap-1.5 lg:px-5 lg:flex-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            Quick Dispatch
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={isBusy}
              aria-busy={isBusy}
              onClick={onQuickNormalOrder}
              className="h-9 px-4"
            >
              New Normal Order
            </Button>
            <Button
              variant="vip"
              size="sm"
              disabled={isBusy}
              aria-busy={isBusy}
              onClick={onQuickVipOrder}
              className="h-9 px-4"
            >
              <VipCrownIcon className="h-3.5 w-3.5" />
              <span>New VIP Order</span>
            </Button>
          </div>
        </div>

        {/* Group 3: Session / Reset Demo */}
        <div className="flex flex-col gap-1.5 lg:pl-5 lg:items-end">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            Session
          </span>
          <Button
            variant="destructiveOutline"
            size="sm"
            disabled={isBusy}
            onClick={onRequestResetDemo}
            className="h-9 px-4 w-fit"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Demo</span>
          </Button>
        </div>
      </div>

      {/* Inline capacity / clamping helper notice */}
      {(helperNotice || botCount >= MAX_BOTS) && (
        <p className="mt-3 text-xs font-semibold text-status-queued-ink" role="status">
          {helperNotice ?? `Fleet at max capacity (${MAX_BOTS} bots)`}
        </p>
      )}
    </section>
  );
}
