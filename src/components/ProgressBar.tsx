interface ProgressBarProps {
  percent: number;
  label: string;
  compact?: boolean;
  className?: string;
}

/**
 * High-contrast functional progress bar.
 * Uses brand-gold-accent (#B45309) for >= 3:1 contrast against white/muted tracks.
 */
export function ProgressBar({ percent, label, compact = false, className = '' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={`w-full overflow-hidden rounded-full border border-border-subtle bg-surface-muted ${
        compact ? 'h-2' : 'h-2.5'
      } ${className}`}
    >
      <div
        className="h-full rounded-full bg-brand-gold-accent progress-fill-smooth"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
