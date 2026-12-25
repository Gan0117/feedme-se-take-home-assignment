import type { CustomerTier, OrderStatus } from '../engine/types';
import { VipCrownIcon } from './icons/BrandIcons';

export function TierBadge({ tier, className = '' }: { tier: CustomerTier; className?: string }) {
  if (tier === 'VIP') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border border-brand-gold bg-ink-primary px-2.5 py-0.5 text-xs font-semibold text-brand-gold whitespace-nowrap ${className}`}
      >
        <VipCrownIcon className="h-3.5 w-3.5 shrink-0" />
        <span>VIP</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border border-tier-normal-border bg-tier-normal-bg px-2.5 py-0.5 text-xs font-semibold text-tier-normal-ink whitespace-nowrap ${className}`}
    >
      NORMAL
    </span>
  );
}

interface OrderStatusBadgeProps {
  status: OrderStatus;
  assignedBotId?: number | null;
  label?: string;
  className?: string;
}

export function OrderStatusBadge({
  status,
  assignedBotId = null,
  label,
  className = '',
}: OrderStatusBadgeProps) {
  if (status === 'PENDING' && assignedBotId !== null) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-status-cooking-border bg-status-cooking-bg px-2.5 py-0.5 text-xs font-semibold text-status-cooking-ink whitespace-nowrap ${className}`}
      >
        <span
          className="h-2 w-2 rounded-full bg-status-cooking-border motion-safe:animate-pulse"
          aria-hidden="true"
        />
        <span className="tabular-nums">{label ?? `Cooking · Bot #${assignedBotId}`}</span>
      </span>
    );
  }

  if (status === 'PENDING') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-status-queued-border bg-status-queued-bg px-2.5 py-0.5 text-xs font-semibold text-status-queued-ink whitespace-nowrap ${className}`}
      >
        <span className="tabular-nums">{label ?? 'PENDING · Queued'}</span>
      </span>
    );
  }

  if (status === 'COMPLETE') {
    return (
      <span
        className={`inline-flex items-center rounded-full border border-status-complete-border bg-status-complete-bg px-2.5 py-0.5 text-xs font-semibold text-status-complete-ink whitespace-nowrap ${className}`}
      >
        <span className="tabular-nums">{label ?? 'COMPLETE'}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border border-status-cancelled-border bg-status-cancelled-bg px-2.5 py-0.5 text-xs font-semibold text-status-cancelled-ink whitespace-nowrap ${className}`}
    >
      <span className="tabular-nums">{label ?? 'CANCELLED'}</span>
    </span>
  );
}
