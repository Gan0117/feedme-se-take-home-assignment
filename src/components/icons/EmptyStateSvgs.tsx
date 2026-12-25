interface EmptySvgProps {
  className?: string;
}

export function EmptyBotBaySvg({ className = 'w-24 h-24' }: EmptySvgProps) {
  return (
    <svg viewBox="0 0 112 96" className={className} fill="none" aria-hidden="true">
      <circle cx="56" cy="48" r="38" className="fill-surface-canvas stroke-border-subtle" strokeWidth="2" />
      <rect x="34" y="32" width="44" height="30" rx="10" className="fill-surface-warm stroke-ink-primary" strokeWidth="2.5" strokeDasharray="5 4" />
      <circle cx="48" cy="47" r="3" className="fill-food-slate" />
      <circle cx="64" cy="47" r="3" className="fill-food-slate" />
      <rect x="48" y="68" width="16" height="6" rx="3" className="fill-border-subtle" />
    </svg>
  );
}

export function EmptyCartSvg({ className = 'w-24 h-24' }: EmptySvgProps) {
  return (
    <svg viewBox="0 0 112 96" className={className} fill="none" aria-hidden="true">
      <circle cx="56" cy="48" r="38" className="fill-surface-warm" />
      <path d="M28 30H38L44 60H80L86 38H41" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink-primary" />
      <circle cx="49" cy="70" r="4.5" className="fill-brand-gold stroke-ink-primary" strokeWidth="2" />
      <circle cx="75" cy="70" r="4.5" className="fill-brand-gold stroke-ink-primary" strokeWidth="2" />
    </svg>
  );
}

export function EmptyOrdersSvg({ className = 'w-24 h-24' }: EmptySvgProps) {
  return (
    <svg viewBox="0 0 112 96" className={className} fill="none" aria-hidden="true">
      <circle cx="56" cy="48" r="38" className="fill-surface-warm" />
      <rect x="34" y="22" width="44" height="52" rx="6" className="fill-surface-canvas stroke-ink-primary" strokeWidth="2.5" />
      <rect x="44" y="34" width="24" height="4" rx="2" className="fill-brand-gold" />
      <rect x="44" y="45" width="20" height="4" rx="2" className="fill-border-subtle" />
      <rect x="44" y="56" width="16" height="4" rx="2" className="fill-border-subtle" />
    </svg>
  );
}

export function EmptySearchSvg({ className = 'w-24 h-24' }: EmptySvgProps) {
  return (
    <svg viewBox="0 0 112 96" className={className} fill="none" aria-hidden="true">
      <circle cx="56" cy="48" r="38" className="fill-surface-warm" />
      <circle cx="50" cy="44" r="18" className="fill-surface-canvas stroke-ink-primary" strokeWidth="3" />
      <line x1="63" y1="57" x2="77" y2="71" strokeWidth="5" strokeLinecap="round" className="stroke-brand-gold-accent" />
      <circle cx="50" cy="44" r="7" className="fill-brand-gold-soft" />
    </svg>
  );
}
