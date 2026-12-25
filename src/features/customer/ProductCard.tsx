import { Minus, Plus } from 'lucide-react';
import { CircularStepperButton } from '../../components/Button';
import { FoodIllustration } from '../../components/icons/FoodIllustration';
import { formatCurrency } from '../../engine/format';
import type { MenuItem } from '../../engine/types';

interface ProductCardProps {
  item: MenuItem;
  quantity: number;
  onAdd: (item: MenuItem) => void;
  onUpdateQuantity: (menuItemId: string, quantity: number) => void;
}

export function ProductCard({ item, quantity, onAdd, onUpdateQuantity }: ProductCardProps) {
  return (
    <article className="group flex h-full flex-col justify-between rounded-2xl border border-border-subtle bg-surface-canvas p-4 sm:p-5 card-elevated card-elevated-hover hover:border-brand-gold-accent/70">
      <div>
        <div className="relative mb-3.5 flex h-32 items-center justify-center rounded-xl bg-gradient-to-b from-surface-warm/90 to-surface-warm/25 px-2 overflow-hidden">
          {item.popular && (
            <span className="absolute top-2.5 right-2.5 z-10 rounded-full border border-brand-gold-accent/35 bg-surface-canvas/95 px-2.5 py-0.5 text-[11px] font-extrabold text-status-queued-ink shadow-xs">
              Popular
            </span>
          )}
          <FoodIllustration
            visualKey={item.visualKey}
            className="h-24 w-28 transition-transform duration-200 motion-safe:group-hover:scale-105"
          />
        </div>
        <h3 className="text-[15px] sm:text-base font-bold text-ink-primary leading-snug">
          {item.name}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary line-clamp-2">
          {item.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-border-subtle/70">
        <span className="text-base font-extrabold text-ink-primary tabular-nums">
          {formatCurrency(item.price)}
        </span>

        {quantity === 0 ? (
          <button
            type="button"
            onClick={() => onAdd(item)}
            className="inline-flex items-center gap-1 rounded-full bg-brand-gold px-4 py-1.5 text-sm font-bold text-ink-primary shadow-xs transition-all duration-150 hover:bg-brand-gold-hover motion-safe:active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        ) : (
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold-accent/40 bg-surface-warm p-0.5"
            role="group"
            aria-label={`${item.name} quantity`}
          >
            <CircularStepperButton
              label={`Decrease ${item.name}`}
              onClick={() => onUpdateQuantity(item.id, quantity - 1)}
              className="h-7 w-7"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </CircularStepperButton>
            <span className="min-w-5 text-center text-sm font-extrabold text-ink-primary tabular-nums">
              {quantity}
            </span>
            <CircularStepperButton
              label={`Increase ${item.name}`}
              onClick={() => onUpdateQuantity(item.id, quantity + 1)}
              className="h-7 w-7"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </CircularStepperButton>
          </div>
        )}
      </div>
    </article>
  );
}
