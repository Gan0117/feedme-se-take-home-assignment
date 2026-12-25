import { ArrowDownUp, RotateCcw } from 'lucide-react';
import { toDateTimeLocalValue } from '../../engine/format';
import type {
  CustomerTier,
  DatePreset,
  OrderFilterOptions,
  OrderStatus,
} from '../../engine/types';

interface OrderFilterToolbarProps {
  filters: Required<OrderFilterOptions>;
  onChange: (next: Required<OrderFilterOptions>) => void;
  onClear: () => void;
  shownCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
}

const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'LAST_15M', label: 'Last 15m' },
  { value: 'TODAY', label: 'Today' },
  { value: 'CUSTOM', label: 'Custom' },
];

const STATUS_OPTIONS: { value: 'ALL' | OrderStatus; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'PENDING' },
  { value: 'COMPLETE', label: 'COMPLETE' },
  { value: 'CANCELLED', label: 'CANCELLED' },
];

const TIER_OPTIONS: { value: 'ALL' | CustomerTier; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'VIP', label: 'VIP' },
  { value: 'NORMAL', label: 'NORMAL' },
];

export function OrderFilterToolbar({
  filters,
  onChange,
  onClear,
  shownCount,
  totalCount,
  hasActiveFilters,
}: OrderFilterToolbarProps) {
  return (
    <section
      aria-label="Order dashboard filters"
      className="rounded-2xl border border-border-subtle bg-surface-canvas p-4 card-elevated"
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* Date / Time Preset Group */}
        <div className="flex items-center gap-2 max-w-full min-w-0">
          <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider text-ink-secondary shrink-0">
            Time
          </span>
          <div
            className="inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto no-scrollbar rounded-full border border-border-subtle bg-surface-muted p-1"
            role="group"
            aria-label="Filter by date range"
          >
            {DATE_PRESETS.map((preset) => {
              const active = filters.datePreset === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onChange({
                      ...filters,
                      datePreset: preset.value,
                      ...(preset.value !== 'CUSTOM'
                        ? { fromTimestamp: null, toTimestamp: null }
                        : {}),
                    })
                  }
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red ${
                    active
                      ? 'bg-surface-canvas text-ink-primary shadow-xs'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inline Custom Range Inputs */}
        {filters.datePreset === 'CUSTOM' && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
              <span>From</span>
              <input
                type="datetime-local"
                value={
                  filters.fromTimestamp !== null
                    ? toDateTimeLocalValue(filters.fromTimestamp)
                    : ''
                }
                onChange={(e) => {
                  const parsed = e.target.value ? new Date(e.target.value).getTime() : null;
                  onChange({
                    ...filters,
                    fromTimestamp: parsed !== null && Number.isFinite(parsed) ? parsed : null,
                  });
                }}
                className="rounded-lg border border-border-subtle bg-surface-muted/50 px-2 py-1 text-xs font-semibold text-ink-primary focus:border-ink-primary focus:bg-surface-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
              <span>To</span>
              <input
                type="datetime-local"
                value={
                  filters.toTimestamp !== null ? toDateTimeLocalValue(filters.toTimestamp) : ''
                }
                onChange={(e) => {
                  const parsed = e.target.value ? new Date(e.target.value).getTime() : null;
                  onChange({
                    ...filters,
                    toTimestamp: parsed !== null && Number.isFinite(parsed) ? parsed : null,
                  });
                }}
                className="rounded-lg border border-border-subtle bg-surface-muted/50 px-2 py-1 text-xs font-semibold text-ink-primary focus:border-ink-primary focus:bg-surface-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
              />
            </label>
          </div>
        )}

        {/* Status Group */}
        <div className="flex items-center gap-2 max-w-full min-w-0">
          <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider text-ink-secondary shrink-0">
            Status
          </span>
          <div
            className="inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto no-scrollbar rounded-full border border-border-subtle bg-surface-muted p-1"
            role="group"
            aria-label="Filter by order status"
          >
            {STATUS_OPTIONS.map((opt) => {
              const active = filters.status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filters, status: opt.value })}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red ${
                    active
                      ? 'bg-surface-canvas text-ink-primary shadow-xs'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tier Group */}
        <div className="flex items-center gap-2 max-w-full min-w-0">
          <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider text-ink-secondary shrink-0">
            Tier
          </span>
          <div
            className="inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto no-scrollbar rounded-full border border-border-subtle bg-surface-muted p-1"
            role="group"
            aria-label="Filter by customer tier"
          >
            {TIER_OPTIONS.map((opt) => {
              const active = filters.tier === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filters, tier: opt.value })}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red ${
                    active
                      ? 'bg-surface-canvas text-ink-primary shadow-xs'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sort Toggle */}
        <button
          type="button"
          onClick={() =>
            onChange({
              ...filters,
              sort: filters.sort === 'NEWEST' ? 'OLDEST' : 'NEWEST',
            })
          }
          className="inline-flex items-center gap-1.5 rounded-full border border-ink-primary/25 bg-surface-canvas px-3 py-1.5 text-xs font-bold text-ink-primary transition-colors hover:border-border-strong hover:bg-surface-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
        >
          <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{filters.sort === 'NEWEST' ? 'Newest First' : 'Oldest First'}</span>
        </button>

        {/* Right Utility Cluster */}
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs font-semibold text-ink-secondary tabular-nums whitespace-nowrap">
            Showing {shownCount} of {totalCount} orders
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-canvas px-3 py-1 text-xs font-bold text-ink-primary transition-colors hover:border-border-strong hover:bg-surface-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
