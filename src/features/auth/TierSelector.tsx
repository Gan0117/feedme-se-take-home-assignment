import { VipCrownIcon } from '../../components/icons/BrandIcons';
import type { CustomerTier } from '../../engine/types';

interface TierSelectorProps {
  selectedTier: CustomerTier;
  onTierChange: (tier: CustomerTier) => void;
  mode: 'login' | 'signup';
  disabled?: boolean;
}

export function TierSelector({
  selectedTier,
  onTierChange,
  mode,
  disabled = false,
}: TierSelectorProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
          Customer Tier
        </span>
        {mode === 'login' && (
          <span className="text-xs text-ink-secondary">
            Existing accounts retain stored tier
          </span>
        )}
      </div>

      <div role="radiogroup" aria-label="Customer tier" className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          role="radio"
          aria-checked={selectedTier === 'NORMAL'}
          disabled={disabled}
          onClick={() => onTierChange('NORMAL')}
          className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 ${
            selectedTier === 'NORMAL'
              ? 'border-2 border-border-strong bg-surface-muted shadow-xs'
              : 'border-border-subtle bg-surface-canvas hover:border-ink-primary/40 hover:bg-surface-muted/40'
          }`}
        >
          <span className="text-sm font-bold text-ink-primary">Normal</span>
          <span className="mt-0.5 text-xs text-ink-secondary">Standard FIFO queue</span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={selectedTier === 'VIP'}
          disabled={disabled}
          onClick={() => onTierChange('VIP')}
          className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 ${
            selectedTier === 'VIP'
              ? 'border-2 border-brand-gold-accent bg-surface-warm shadow-xs'
              : 'border-border-subtle bg-surface-canvas hover:border-brand-gold-accent/60 hover:bg-surface-warm/40'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-primary">
            <span className="inline-flex items-center justify-center rounded-full bg-ink-primary p-1 text-brand-gold">
              <VipCrownIcon className="h-3 w-3" />
            </span>
            VIP
          </span>
          <span className="mt-0.5 text-xs text-ink-secondary">Cuts ahead of Normal orders</span>
        </button>
      </div>
    </div>
  );
}
