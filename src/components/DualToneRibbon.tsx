import type { ReactNode } from 'react';

interface DualToneRibbonProps {
  title: string;
  count?: number;
  rightSlot?: ReactNode;
  className?: string;
}

/**
 * Signature FeedMe angled dual-tone section ribbon:
 * Gold header bar capped on the right with a slanted crimson tail.
 */
export function DualToneRibbon({ title, count, rightSlot, className = '' }: DualToneRibbonProps) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <div className="inline-flex items-stretch h-9 rounded-l-lg drop-shadow-[0_1px_1px_rgba(41,41,41,0.06)]">
        <div className="flex items-center gap-2.5 rounded-l-lg bg-brand-gold pl-4 pr-3 text-ink-primary">
          <h2 className="text-[15px] sm:text-base font-extrabold tracking-tight leading-none">
            {title}
          </h2>
          {count !== undefined && (
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-ink-primary px-2 py-0.5 text-[11px] font-bold leading-none text-brand-gold tabular-nums">
              {count}
            </span>
          )}
        </div>
        {/* Slanted crimson cap */}
        <svg viewBox="0 0 26 36" className="h-9 w-6.5 -ml-px shrink-0" aria-hidden="true">
          <polygon points="0,0 15,0 26,36 0,36" className="fill-brand-red" />
          <polygon points="0,0 7,0 0,22" className="fill-brand-gold" />
        </svg>
      </div>
      {rightSlot && <div className="flex items-center gap-2">{rightSlot}</div>}
    </div>
  );
}
