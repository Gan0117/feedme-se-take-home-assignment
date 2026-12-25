interface BotSvgProps {
  className?: string;
}

/**
 * Calm geometric kitchen bot silhouette in IDLE standby pose.
 */
export function BotIdleSvg({ className = 'w-20 h-20' }: BotSvgProps) {
  return (
    <svg viewBox="0 0 96 84" className={className} fill="none" aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="48" cy="76" rx="24" ry="4" className="fill-border-subtle" />
      {/* Antenna */}
      <line x1="48" y1="18" x2="48" y2="11" strokeWidth="3" strokeLinecap="round" className="stroke-food-slate" />
      <circle cx="48" cy="9" r="3.5" className="fill-food-slate" />
      {/* Head */}
      <rect x="28" y="18" width="40" height="24" rx="10" className="fill-tier-normal-bg stroke-food-slate" strokeWidth="2.5" />
      {/* Visor */}
      <rect x="34" y="25" width="28" height="10" rx="5" className="fill-ink-primary" />
      {/* Calm flat eyes */}
      <line x1="40" y1="30" x2="45" y2="30" strokeWidth="2.5" strokeLinecap="round" className="stroke-tier-normal-border" />
      <line x1="51" y1="30" x2="56" y2="30" strokeWidth="2.5" strokeLinecap="round" className="stroke-tier-normal-border" />
      {/* Torso */}
      <rect x="30" y="45" width="36" height="24" rx="8" className="fill-tier-normal-bg stroke-food-slate" strokeWidth="2.5" />
      {/* Apron badge */}
      <rect x="38" y="51" width="20" height="12" rx="3" className="fill-surface-canvas stroke-border-subtle" strokeWidth="1.5" />
      <circle cx="48" cy="57" r="2.5" className="fill-tier-normal-border" />
      {/* Resting arms */}
      <rect x="21" y="48" width="8" height="16" rx="4" className="fill-tier-normal-bg stroke-food-slate" strokeWidth="2" />
      <rect x="67" y="48" width="8" height="16" rx="4" className="fill-tier-normal-bg stroke-food-slate" strokeWidth="2" />
    </svg>
  );
}

/**
 * Active kitchen bot cooking a NORMAL order, with spatula/pan & motion-safe rising steam.
 */
export function BotCookingSvg({ className = 'w-20 h-20' }: BotSvgProps) {
  return (
    <svg viewBox="0 0 104 84" className={className} fill="none" aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="48" cy="76" rx="26" ry="4" className="fill-status-cooking-bg" />
      {/* Steam wisps */}
      <path
        d="M74 37C72 33 76 31 74 26"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="stroke-brand-gold-accent bot-steam-1"
      />
      <path
        d="M82 35C80 31 84 29 82 24"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="stroke-status-cooking-border bot-steam-2"
      />
      <path
        d="M90 38C88 34 92 32 90 28"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="stroke-brand-gold-accent bot-steam-3"
      />
      <g className="bot-body-active">
        {/* Chef hat */}
        <path
          d="M36 20C33 14 39 9 44 11C46 7 52 7 54 11C59 9 65 14 62 20H36Z"
          className="fill-surface-canvas stroke-ink-primary"
          strokeWidth="2"
        />
        {/* Head */}
        <rect x="28" y="20" width="40" height="23" rx="10" className="fill-surface-warm stroke-brand-gold-accent" strokeWidth="2.5" />
        {/* Visor */}
        <rect x="34" y="26.5" width="28" height="10" rx="5" className="fill-ink-primary" />
        {/* Happy focused eyes */}
        <circle cx="42" cy="31.5" r="2.2" className="fill-brand-gold" />
        <circle cx="54" cy="31.5" r="2.2" className="fill-brand-gold" />
        {/* Torso */}
        <rect x="30" y="46" width="36" height="23" rx="8" className="fill-surface-canvas stroke-brand-gold-accent" strokeWidth="2.5" />
        {/* Gold apron stripe */}
        <rect x="36" y="51" width="24" height="13" rx="3" className="fill-brand-gold" />
        <rect x="40" y="55" width="16" height="3" rx="1.5" className="fill-ink-primary" />
        {/* Left resting arm */}
        <rect x="20" y="48" width="9" height="15" rx="4.5" className="fill-surface-warm stroke-brand-gold-accent" strokeWidth="2" />
      </g>
      {/* Cooking arm + pan */}
      <g className="bot-arm">
        <rect x="65" y="47" width="13" height="8" rx="4" className="fill-surface-warm stroke-ink-primary" strokeWidth="2" />
        <rect x="75" y="43" width="21" height="6" rx="3" className="fill-ink-primary" />
        <ellipse cx="85" cy="42" rx="8" ry="2.2" className="fill-food-crust" />
      </g>
    </svg>
  );
}

/**
 * Priority kitchen bot cooking a VIP order: obsidian accent, gold apron, crown antenna, motion-safe steam.
 */
export function BotCookingVipSvg({ className = 'w-20 h-20' }: BotSvgProps) {
  return (
    <svg viewBox="0 0 104 84" className={className} fill="none" aria-hidden="true">
      {/* Ground glow */}
      <ellipse cx="48" cy="76" rx="28" ry="4.5" className="fill-brand-gold-soft" />
      {/* Steam wisps */}
      <path
        d="M74 37C72 33 76 31 74 26"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="stroke-brand-gold-accent bot-steam-1"
      />
      <path
        d="M82 35C80 31 84 29 82 24"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="stroke-brand-red bot-steam-2"
      />
      <path
        d="M90 38C88 34 92 32 90 28"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="stroke-brand-gold-accent bot-steam-3"
      />
      <g className="bot-body-active">
        {/* Golden crown */}
        <path
          d="M36 19L34 8L42 13L48 5L54 13L62 8L60 19H36Z"
          className="fill-brand-gold stroke-ink-primary"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Head */}
        <rect x="28" y="20" width="40" height="23" rx="10" className="fill-ink-primary stroke-brand-gold" strokeWidth="2.5" />
        {/* Visor */}
        <rect x="34" y="26.5" width="28" height="10" rx="5" className="fill-surface-warm" />
        {/* Focused VIP eyes */}
        <circle cx="42" cy="31.5" r="2.3" className="fill-ink-primary" />
        <circle cx="54" cy="31.5" r="2.3" className="fill-ink-primary" />
        {/* Torso */}
        <rect x="30" y="46" width="36" height="23" rx="8" className="fill-ink-primary stroke-ink-primary" strokeWidth="2" />
        {/* Gold VIP apron */}
        <rect x="35" y="50" width="26" height="15" rx="3.5" className="fill-brand-gold" />
        <path d="M43 60L42 54.5L45.5 57L48 53L50.5 57L54 54.5L53 60H43Z" className="fill-ink-primary" />
        {/* Left arm */}
        <rect x="20" y="48" width="9" height="15" rx="4.5" className="fill-ink-primary stroke-brand-gold" strokeWidth="1.8" />
      </g>
      {/* Cooking arm + golden pan */}
      <g className="bot-arm">
        <rect x="65" y="47" width="13" height="8" rx="4" className="fill-ink-primary stroke-brand-gold" strokeWidth="1.8" />
        <rect x="75" y="43" width="21" height="6" rx="3" className="fill-brand-gold-accent" />
        <ellipse cx="85" cy="42" rx="8" ry="2.2" className="fill-brand-gold" />
      </g>
    </svg>
  );
}
