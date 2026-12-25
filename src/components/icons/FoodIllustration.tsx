import type { FoodVisualKey } from '../../engine/types';

interface FoodIllustrationProps {
  visualKey: FoodVisualKey;
  className?: string;
}

/**
 * Original custom geometric food illustrations keyed from menu.mock.ts.
 * Zero trademarked imagery, zero golden arches, zero raw OS emojis.
 */
export function FoodIllustration({ visualKey, className = 'w-24 h-20' }: FoodIllustrationProps) {
  switch (visualKey) {
    case 'burger-classic':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="76" rx="36" ry="5" className="fill-surface-muted" />
          {/* Bottom bun */}
          <path d="M22 61C22 58 24 56 27 56H83C86 56 88 58 88 61V64C88 68.5 84 72 79 72H31C26 72 22 68.5 22 64V61Z" className="fill-food-bun" />
          {/* Patty */}
          <rect x="19" y="48" width="72" height="10" rx="5" className="fill-food-patty" />
          {/* Cheddar slice */}
          <path d="M21 44H89L80 54L68 48L55 54L40 48L28 53L21 44Z" className="fill-brand-gold" />
          {/* Lettuce */}
          <path d="M18 42C23 36 30 45 36 39C42 35 48 45 55 39C62 35 68 45 75 39C82 35 88 43 92 42C92 46 86 48 80 46C73 48 64 46 55 47C45 46 36 48 28 46C22 48 18 45 18 42Z" className="fill-food-lettuce" />
          {/* Tomato */}
          <rect x="24" y="36" width="62" height="5" rx="2.5" className="fill-brand-red" />
          {/* Top bun */}
          <path d="M23 36C23 21 37 12 55 12C73 12 87 21 87 36H23Z" className="fill-food-bun" />
          <ellipse cx="42" cy="22" rx="2.4" ry="1.4" transform="rotate(-18 42 22)" className="fill-surface-warm" />
          <ellipse cx="56" cy="19" rx="2.4" ry="1.4" transform="rotate(8 56 19)" className="fill-surface-warm" />
          <ellipse cx="69" cy="23" rx="2.4" ry="1.4" transform="rotate(20 69 23)" className="fill-surface-warm" />
          <ellipse cx="34" cy="29" rx="2.2" ry="1.3" transform="rotate(-12 34 29)" className="fill-surface-warm" />
          <ellipse cx="62" cy="29" rx="2.2" ry="1.3" transform="rotate(14 62 29)" className="fill-surface-warm" />
        </svg>
      );

    case 'burger-chicken':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="76" rx="36" ry="5" className="fill-surface-muted" />
          <path d="M22 62C22 59 24 57 27 57H83C86 57 88 59 88 62V65C88 69 84 72 79 72H31C26 72 22 69 22 65V62Z" className="fill-food-bun-light" />
          {/* Crispy fillet */}
          <path d="M17 50C17 45 23 43 32 44H78C87 43 93 45 93 50C93 56 87 59 78 58H32C23 59 17 56 17 50Z" className="fill-food-crust" />
          {/* Slaw / mayo */}
          <rect x="24" y="40" width="62" height="6" rx="3" className="fill-surface-warm" />
          <path d="M19 39C26 33 34 42 43 36C51 32 59 42 68 36C76 32 84 41 91 38C91 42 84 44 77 42C68 44 58 42 48 43C38 42 29 44 22 42Z" className="fill-food-lettuce" />
          {/* Brioche top */}
          <path d="M24 38C24 22 38 13 55 13C72 13 86 22 86 38H24Z" className="fill-food-bun-light" />
          <path d="M36 24C43 19 60 18 71 22" strokeWidth="3" strokeLinecap="round" className="stroke-surface-warm" />
        </svg>
      );

    case 'burger-double':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="77" rx="37" ry="4.5" className="fill-surface-muted" />
          <path d="M22 65C22 62 24 61 27 61H83C86 61 88 62 88 65V67C88 70.5 84 73 79 73H31C26 73 22 70.5 22 67V65Z" className="fill-food-bun" />
          {/* Patty 2 */}
          <rect x="19" y="53" width="72" height="9" rx="4.5" className="fill-food-patty" />
          {/* Melt cheese 2 */}
          <path d="M20 49H90L77 59L63 52L50 58L34 52L20 49Z" className="fill-brand-gold" />
          {/* Patty 1 */}
          <rect x="19" y="40" width="72" height="9" rx="4.5" className="fill-food-patty" />
          {/* Melt cheese 1 */}
          <path d="M22 36H88L79 45L64 39L52 46L37 39L26 44L22 36Z" className="fill-brand-gold" />
          {/* Pickles */}
          <rect x="28" y="32" width="14" height="4" rx="2" className="fill-food-lettuce" />
          <rect x="49" y="32" width="14" height="4" rx="2" className="fill-food-lettuce" />
          <rect x="69" y="32" width="14" height="4" rx="2" className="fill-food-lettuce" />
          {/* Top bun */}
          <path d="M23 32C23 18 37 10 55 10C73 10 87 18 87 32H23Z" className="fill-food-bun" />
          <ellipse cx="44" cy="18" rx="2.3" ry="1.3" className="fill-surface-warm" />
          <ellipse cx="58" cy="16" rx="2.3" ry="1.3" className="fill-surface-warm" />
          <ellipse cx="70" cy="22" rx="2.3" ry="1.3" className="fill-surface-warm" />
        </svg>
      );

    case 'breakfast-muffin':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="75" rx="34" ry="5" className="fill-surface-muted" />
          <rect x="24" y="57" width="62" height="14" rx="6" className="fill-food-bun-light" />
          <rect x="20" y="48" width="70" height="10" rx="5" className="fill-food-patty" />
          <path d="M22 44H88L82 52H28L22 44Z" className="fill-brand-gold" />
          <rect x="22" y="35" width="66" height="10" rx="5" className="fill-food-cream stroke-brand-gold" strokeWidth="1.5" />
          <rect x="24" y="21" width="62" height="16" rx="8" className="fill-food-bun-light" />
          <path d="M36 27H74" strokeWidth="2.5" strokeLinecap="round" className="stroke-food-bun" />
        </svg>
      );

    case 'breakfast-hashbrown':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="75" rx="34" ry="4.5" className="fill-surface-muted" />
          {/* Sleeve */}
          <path d="M22 46L88 46L84 71H26L22 46Z" className="fill-surface-warm stroke-border-subtle" strokeWidth="2" />
          {/* Crisp oval patty */}
          <rect x="26" y="16" width="58" height="44" rx="20" className="fill-food-crust stroke-brand-gold-accent" strokeWidth="2" />
          <rect x="33" y="23" width="44" height="30" rx="14" className="fill-brand-gold" />
          <circle cx="44" cy="33" r="2.2" className="fill-food-crust" />
          <circle cx="57" cy="30" r="2.2" className="fill-food-crust" />
          <circle cx="66" cy="38" r="2.2" className="fill-food-crust" />
          <circle cx="49" cy="43" r="2.2" className="fill-food-crust" />
          <circle cx="60" cy="44" r="2" className="fill-food-crust" />
        </svg>
      );

    case 'breakfast-pancakes':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="72" rx="40" ry="7" className="fill-border-subtle" />
          <ellipse cx="55" cy="68" rx="34" ry="6" className="fill-surface-canvas" />
          {/* Stack of 3 pancakes */}
          <rect x="22" y="51" width="66" height="14" rx="7" className="fill-food-bun" />
          <rect x="24" y="39" width="62" height="14" rx="7" className="fill-food-bun-light" />
          <rect x="26" y="27" width="58" height="14" rx="7" className="fill-food-bun" />
          {/* Syrup drizzle */}
          <path d="M35 27H75C75 34 70 34 70 43C70 46 66 46 66 37C66 34 59 34 59 48C59 51 54 51 54 38C54 33 44 33 44 41C44 44 40 44 40 35C40 32 35 32 35 27Z" className="fill-food-crust" />
          {/* Butter pat */}
          <rect x="46" y="20" width="18" height="9" rx="2.5" className="fill-food-cream stroke-brand-gold" strokeWidth="1.5" />
        </svg>
      );

    case 'side-fries':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="76" rx="28" ry="4.5" className="fill-surface-muted" />
          {/* Fries sticks */}
          <rect x="33" y="14" width="8" height="36" rx="3" transform="rotate(-12 33 14)" className="fill-brand-gold" />
          <rect x="43" y="9" width="8" height="40" rx="3" transform="rotate(-4 43 9)" className="fill-food-bun-light" />
          <rect x="53" y="10" width="8" height="40" rx="3" transform="rotate(3 53 10)" className="fill-brand-gold" />
          <rect x="64" y="14" width="8" height="36" rx="3" transform="rotate(10 64 14)" className="fill-food-bun-light" />
          <rect x="39" y="18" width="7" height="32" rx="2.5" transform="rotate(-7 39 18)" className="fill-food-crust" />
          <rect x="58" y="19" width="7" height="31" rx="2.5" transform="rotate(6 58 19)" className="fill-food-crust" />
          {/* Plain original geometric red carton (no trademarked arches) */}
          <path d="M27 40H83L77 73H33L27 40Z" className="fill-brand-red" />
          <rect x="38" y="51" width="34" height="5" rx="2.5" className="fill-brand-gold" />
          <rect x="45" y="60" width="20" height="4" rx="2" className="fill-surface-warm" />
        </svg>
      );

    case 'side-nuggets':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="75" rx="38" ry="5" className="fill-surface-muted" />
          {/* Dip cup */}
          <rect x="70" y="20" width="24" height="20" rx="4" className="fill-surface-canvas stroke-border-subtle" strokeWidth="2" />
          <rect x="73" y="23" width="18" height="12" rx="2.5" className="fill-brand-red" />
          {/* Nuggets */}
          <ellipse cx="38" cy="48" rx="16" ry="12" transform="rotate(-12 38 48)" className="fill-food-crust" />
          <ellipse cx="58" cy="54" rx="15" ry="11" transform="rotate(14 58 54)" className="fill-food-bun" />
          <ellipse cx="36" cy="64" rx="14" ry="10" transform="rotate(8 36 64)" className="fill-food-bun-light" />
          <ellipse cx="50" cy="34" rx="14" ry="10" transform="rotate(18 50 34)" className="fill-food-bun" />
          <circle cx="34" cy="45" r="1.8" className="fill-food-cream" />
          <circle cx="56" cy="51" r="1.8" className="fill-food-cream" />
        </svg>
      );

    case 'side-corn':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="76" rx="26" ry="4.5" className="fill-surface-muted" />
          {/* Cup */}
          <path d="M31 40H79L72 73H38L31 40Z" className="fill-surface-canvas stroke-brand-gold-accent" strokeWidth="2.5" />
          <path d="M33 50H77L75 60H35L33 50Z" className="fill-brand-gold" />
          {/* Corn kernels mound */}
          <circle cx="42" cy="36" r="5" className="fill-brand-gold" />
          <circle cx="52" cy="31" r="5.5" className="fill-food-bun-light" />
          <circle cx="63" cy="34" r="5.2" className="fill-brand-gold" />
          <circle cx="49" cy="39" r="5" className="fill-brand-gold" />
          <circle cx="60" cy="40" r="4.8" className="fill-food-bun-light" />
          <circle cx="70" cy="39" r="4.5" className="fill-brand-gold" />
          <circle cx="56" cy="24" r="4.5" className="fill-brand-gold" />
        </svg>
      );

    case 'drink-iced-tea':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="76" rx="22" ry="4" className="fill-surface-muted" />
          {/* Straw */}
          <path d="M58 10L53 38" strokeWidth="5" strokeLinecap="round" className="stroke-brand-red" />
          {/* Lemon slice */}
          <circle cx="72" cy="26" r="10" className="fill-brand-gold stroke-food-crust" strokeWidth="2" />
          {/* Cup */}
          <path d="M34 28H76L70 73H40L34 28Z" className="fill-food-tea stroke-ink-primary" strokeWidth="2" />
          {/* Ice cubes */}
          <rect x="42" y="34" width="11" height="11" rx="2" transform="rotate(-12 42 34)" className="fill-surface-warm" />
          <rect x="56" y="42" width="10" height="10" rx="2" transform="rotate(14 56 42)" className="fill-surface-warm" />
          {/* Lid */}
          <rect x="30" y="22" width="50" height="7" rx="3.5" className="fill-surface-canvas stroke-ink-primary" strokeWidth="2" />
        </svg>
      );

    case 'drink-coffee':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="76" rx="22" ry="4" className="fill-surface-muted" />
          <path d="M56 10L54 25" strokeWidth="5" strokeLinecap="round" className="stroke-ink-primary" />
          <path d="M34 28H76L70 73H40L34 28Z" className="fill-food-coffee stroke-ink-primary" strokeWidth="2" />
          {/* Milk swirl */}
          <path d="M37 47H73L71 61H39L37 47Z" className="fill-food-cream" />
          <rect x="44" y="34" width="10" height="10" rx="2" transform="rotate(-10 44 34)" className="fill-surface-canvas" />
          <rect x="30" y="22" width="50" height="7" rx="3.5" className="fill-surface-canvas stroke-ink-primary" strokeWidth="2" />
        </svg>
      );

    case 'drink-cola':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="76" rx="22" ry="4" className="fill-surface-muted" />
          <path d="M62 8L56 26" strokeWidth="5" strokeLinecap="round" className="stroke-brand-gold" />
          <path d="M34 28H76L70 73H40L34 28Z" className="fill-food-cola stroke-ink-primary" strokeWidth="2" />
          {/* Band */}
          <path d="M36 44H74L72 58H38L36 44Z" className="fill-brand-red" />
          <circle cx="48" cy="36" r="2.2" className="fill-surface-warm" />
          <circle cx="62" cy="34" r="1.8" className="fill-surface-warm" />
          <rect x="30" y="22" width="50" height="7" rx="3.5" className="fill-surface-canvas stroke-ink-primary" strokeWidth="2" />
        </svg>
      );

    case 'drink-orange-juice':
      return (
        <svg viewBox="0 0 110 86" className={className} fill="none" aria-hidden="true">
          <ellipse cx="55" cy="76" rx="22" ry="4" className="fill-surface-muted" />
          <circle cx="71" cy="24" r="11" className="fill-food-citrus stroke-brand-gold-accent" strokeWidth="2" />
          <path d="M34 28H76L70 73H40L34 28Z" className="fill-food-citrus stroke-ink-primary" strokeWidth="2" />
          <rect x="42" y="36" width="11" height="11" rx="2" transform="rotate(-14 42 36)" className="fill-surface-warm" />
          <rect x="55" y="45" width="10" height="10" rx="2" transform="rotate(10 55 45)" className="fill-surface-warm" />
          <rect x="30" y="22" width="50" height="7" rx="3.5" className="fill-surface-canvas stroke-ink-primary" strokeWidth="2" />
        </svg>
      );
  }
}
