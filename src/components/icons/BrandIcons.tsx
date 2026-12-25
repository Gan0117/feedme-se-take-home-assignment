interface IconProps {
  className?: string;
}

/**
 * Original geometric FeedMe Kitchen emblem:
 * A rounded crimson tile holding a stylized chef-cloche / bot visor silhouette.
 * No trademarked logos or golden arches.
 */
export function FeedMeBrandMark({ className = 'w-11 h-11' }: IconProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg bg-brand-red shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
        {/* Cloche handle */}
        <circle cx="18" cy="9" r="2.2" className="fill-brand-gold" />
        {/* Cloche dome / bot helmet */}
        <path
          d="M7 22C7 15.925 11.925 11 18 11C24.075 11 29 15.925 29 22H7Z"
          className="fill-surface-canvas"
        />
        {/* Bot visor stripe */}
        <rect x="11.5" y="16" width="13" height="3.6" rx="1.8" className="fill-ink-primary" />
        {/* Visor glowing eyes */}
        <circle cx="15" cy="17.8" r="1.1" className="fill-brand-gold" />
        <circle cx="21" cy="17.8" r="1.1" className="fill-brand-gold" />
        {/* Tray base */}
        <rect x="5" y="23.5" width="26" height="3.2" rx="1.6" className="fill-brand-gold" />
      </svg>
    </span>
  );
}

/**
 * Original 3-point geometric crown icon for VIP priority indicators.
 */
export function VipCrownIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M2.5 14.5L1.5 6.5L6.2 9.8L10 4L13.8 9.8L18.5 6.5L17.5 14.5H2.5ZM3 16H17V17.5H3V16Z" />
    </svg>
  );
}

export function CardIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="5.5" width="19" height="13" rx="2.5" />
      <line x1="2.5" y1="10" x2="21.5" y2="10" />
      <line x1="6.5" y1="14.5" x2="11" y2="14.5" />
    </svg>
  );
}

export function EWalletIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a1.5 1.5 0 0 1 1.5 1.5V9" />
      <rect x="3" y="8" width="18" height="11" rx="2.5" />
      <circle cx="16.5" cy="13.5" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function QrCodeIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="14" width="2.5" height="2.5" fill="currentColor" stroke="none" />
      <rect x="18" y="14" width="2.5" height="2.5" fill="currentColor" stroke="none" />
      <rect x="14" y="18" width="2.5" height="2.5" fill="currentColor" stroke="none" />
      <rect x="18" y="18" width="2.5" height="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
