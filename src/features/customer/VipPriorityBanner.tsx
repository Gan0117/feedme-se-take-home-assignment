import { VipCrownIcon } from '../../components/icons/BrandIcons';

interface VipPriorityBannerProps {
  message?: string;
  className?: string;
}

export function VipPriorityBanner({
  message = 'VIP Priority Active — your orders jump ahead of the Normal queue.',
  className = '',
}: VipPriorityBannerProps) {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border border-brand-gold-accent/35 bg-surface-warm px-4 py-2.5 shadow-xs ${className}`}
    >
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-primary text-brand-gold">
        <VipCrownIcon className="h-3.5 w-3.5" />
      </span>
      <p className="text-xs sm:text-sm font-bold text-ink-primary">{message}</p>
    </div>
  );
}
