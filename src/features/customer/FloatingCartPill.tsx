import { ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../engine/format';

interface FloatingCartPillProps {
  totalQuantity: number;
  totalAmount: number;
}

export function FloatingCartPill({ totalQuantity, totalAmount }: FloatingCartPillProps) {
  if (totalQuantity === 0) {
    return null;
  }

  return (
    <Link
      to="/cart"
      className="fixed inset-x-4 bottom-4 sm:inset-x-auto sm:right-6 sm:bottom-6 z-40 inline-flex items-center justify-between sm:justify-start gap-3 rounded-full border-2 border-ink-primary bg-brand-gold px-5 py-3 text-sm font-extrabold text-ink-primary shadow-xl transition-all duration-150 hover:bg-brand-gold-hover motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2"
    >
      <span className="inline-flex items-center gap-2.5">
        <span className="relative inline-flex items-center justify-center rounded-full bg-ink-primary p-1.5 text-brand-gold">
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="tabular-nums">
          {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
        </span>
      </span>
      <span className="inline-flex items-center gap-2.5">
        <span className="h-4 w-px bg-ink-primary/25 hidden sm:inline-block" aria-hidden="true" />
        <span className="tabular-nums">{formatCurrency(totalAmount)}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </Link>
  );
}
