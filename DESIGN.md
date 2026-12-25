# FeedMe Frontend — UI/UX Design System (`DESIGN.md`)

Visual, accessibility, and component styling standards for the FeedMe Order Controller frontend—inspired by bright, warm fast-food kiosk aesthetics: crisp editorial white space, golden-yellow and crimson energy, rounded surfaces, and instant glanceability.

Functional requirements, data models, and screen flows live in `docs/product-spec.md`; domain invariants live in `AGENTS.md`. Do not duplicate functional specs here.

---

## 1. Visual Identity & Core Principles

1. **Bright, Appetizing Clarity**: Default to a pure white canvas (`--surface-canvas`) accented with warm butter-cream bands (`--surface-warm`) rather than dark or gray dashboards.
2. **Bold Editorial Hierarchy**: Pair oversized charcoal display numerals (`--ink-primary`) with generous whitespace so key numbers (prices, order `#`, active bots, `10.0s` countdowns) read at a glance.
3. **Signature Motifs (Original Brand Assets)**:
   - **Golden-Yellow Full-Pill CTAs**: `rounded-full` `bg-brand-gold` buttons with bold `text-ink-primary` labels.
   - **Dual-Tone Angled Section Ribbons**: `bg-brand-gold` header bar capped on the right with a slanted `bg-brand-red` crimson tail.
   - **Crisp Framed Cards**: `rounded-2xl` white cards with hairline `border-border-subtle` dividers and minimal shadow.
   - **Original Brand Emblem**: Use an original custom geometric bot/kiosk SVG emblem (`McBot` / `FeedMe Kitchen`)—do **not** use trademarked logos or golden arches.
4. **One Design Language Across Roles**: Customer and Manager screens share the exact same palette, typography, and component grammar; Manager views tighten density for operational monitoring.

---

## 2. Color Palette & Semantic Tokens

Define CSS custom properties and map them to Tailwind theme tokens (`@theme` / `tailwind.config`) so components use semantic classes (`bg-brand-gold`, `text-ink-primary`, etc.) rather than hardcoded hex values:

| Role | CSS Variable | Tailwind Token | Hex | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Brand Gold (Primary)** | `--brand-gold` | `brand-gold` | `#FFBC0D` | Primary pill CTAs, category ribbons, gold header accents |
| **Brand Gold Hover** | `--brand-gold-hover` | `brand-gold-hover` | `#E5A800` | Hover/pressed state on gold buttons and circular controls |
| **Brand Gold Accent** | `--brand-gold-accent` | `brand-gold-accent` | `#B45309` | High-contrast amber-gold (`>= 4.5:1` on white) for active underlines, progress strokes, and non-text UI indicators on white surfaces |
| **Brand Gold Soft** | `--brand-gold-soft` | `brand-gold-soft` | `#FCE08B` | Disabled gold buttons, subtle highlight washes |
| **Brand Red (Accent)** | `--brand-red` | `brand-red` | `#DB0007` | Brand emblem tile, ribbon diagonal tail, destructive/reject actions, VIP highlight |
| **Brand Red Hover** | `--brand-red-hover` | `brand-red-hover` | `#B80006` | Hover state for Reject / Cancel and `- Bot` actions |
| **Canvas White** | `--surface-canvas` | `surface-canvas` | `#FFFFFF` | Primary page background, card interiors |
| **Warm Cream Band** | `--surface-warm` | `surface-warm` | `#FFF8E1` | VIP priority notices, login brand panel, kitchen bay backdrop |
| **Muted Surface** | `--surface-muted` | `surface-muted` | `#F8F8F8` | Table header rows, secondary panels, segmented track backgrounds |
| **Hairline Border** | `--border-subtle` | `border-subtle` | `#E5E7EB` | Standard 1px card/table/panel dividers |
| **Strong Border** | `--border-strong` | `border-strong` | `#292929` | Search inputs, secondary buttons, active toggle outlines |
| **Primary Ink** | `--ink-primary` | `ink-primary` | `#292929` | Headings, nav links, button labels on gold, primary table text |
| **Secondary Ink** | `--ink-secondary` | `ink-secondary` | `#595959` | Subtitles, metadata, timestamps, menu captions |

### Semantic Status & Tier Tokens

| State / Tier | Background | Text | Border / Accent |
| :--- | :--- | :--- | :--- |
| **`PENDING` (Queued)** | `#FFF8E1` | `#92400E` | `#B45309` |
| **`PENDING` (Cooking)** | `#FFF3E0` | `#C2410C` | `#EA580C` (animated pulse dot) |
| **`COMPLETE`** | `#ECFDF5` | `#047857` | `#059669` |
| **`CANCELLED`** | `#FEF2F2` | `#B91C1C` | `#DB0007` |
| **`NORMAL` Customer** | `#F3F4F6` | `#374151` | `#9CA3AF` |
| **`VIP` Customer** | `#292929` | `#FFBC0D` | `#FFBC0D` (+ crown/star SVG icon) |

### WCAG AA Contrast Rules
- **Text on Gold**: Always pair `bg-brand-gold` (`#FFBC0D`) with `text-ink-primary` (`#292929`)—never white text on gold.
- **Non-Text UI on White (`>= 3:1`)**: Because `#FFBC0D` on `#FFFFFF` is only ~1.6:1, **never** use raw `#FFBC0D` alone for active tab underlines, progress bar tracks, or focus/hover borders on white surfaces. Pair gold fills with `border-ink-primary` / `bg-brand-gold-accent` (`#B45309`) or dark borders so every interactive indicator passes WCAG 1.4.11 (`>= 3:1`).

---

## 3. Typography & Numeric Standards

- **Font Family**: Load **`Plus Jakarta Sans`** (`500, 600, 700, 800`) as the primary UI/display typeface with system fallback (`Inter, system-ui, sans-serif`). Use monospace (`ui-monospace, SFMono-Regular, monospace`) for the Manager `HH:MM:SS` Event Log.
- **Type Scale**:
  - **Editorial Hero / KPI Numerals**: `36px–48px`, `font-extrabold`, `tracking-tight`, `leading-none`.
  - **Page Title**: `28px–32px`, `font-extrabold`, `text-ink-primary`.
  - **Ribbon / Section Heading**: `18px–20px`, `font-bold`, `text-ink-primary`.
  - **Card Title / Nav Item**: `15px–16px`, `font-bold`, `text-ink-primary`.
  - **Body / Menu Item Name**: `14px–15px`, `font-medium`.
  - **Badge / Timestamp / Caption**: `12px–13px`, `font-semibold`.
- **Tabular Numerals (`tabular-nums`)**: Apply `tabular-nums` to every price (`RM 14.50`), order ID (`#12`), bot count, timestamp (`14:32:03`), and live `10.0s -> 0.0s` countdown so digits never jitter.
- **Currency & Time Formatting**: Format prices as **`RM XX.XX`** and timestamps as **`HH:MM:SS`**.

---

## 4. Signature Component Grammar

### 4.1 Top Navigation Bar
- Sticky `72px` header inside `max-w-7xl mx-auto px-4 sm:px-6`.
- **Brand Mark**: Left-aligned `44×44px` `rounded-lg bg-brand-red` tile containing an original custom geometric bot/kiosk SVG emblem + `FeedMe Kitchen` label.
- **Surface Variants**:
  - **Customer Order Menu**: Warm `bg-brand-gold` header bar with `text-ink-primary` links and a `3px` `bg-brand-red` active bottom indicator.
  - **All Other Screens (Cart, Checkout, My Orders, Manager)**: Clean `bg-surface-canvas` white header with `border-b border-border-subtle` and a `3px` `bg-brand-gold-accent` active bottom indicator.
- **Right Utility Cluster**: Role/Tier pill badge, Cart button with `bg-brand-red` counter bubble (Customer), live sync dot (Manager), and Logout button.

### 4.2 Dual-Tone Category Ribbon
- Flex header with a `bg-brand-gold px-4 py-1.5 font-bold text-ink-primary` bar joined directly to an angled `bg-brand-red` right end-cap (`skew-x-[-18deg]` or SVG clip-path), compact height (`34px–38px`).

### 4.3 Buttons & Controls
- **Primary CTA**: `rounded-full bg-brand-gold hover:bg-brand-gold-hover text-ink-primary font-bold px-6 py-2.5 transition-colors`.
- **Secondary CTA**: `rounded-full bg-surface-canvas hover:bg-surface-warm text-ink-primary font-bold border border-border-strong px-5 py-2.5`.
- **Destructive / Reject Action**: `rounded-full bg-brand-red hover:bg-brand-red-hover text-white font-bold px-4 py-2` (or crisp red-outlined pill in dense table rows).
- **Circular Stepper**: `w-10 h-10 rounded-full bg-brand-gold hover:bg-brand-gold-hover text-ink-primary` (disabled: `bg-brand-gold-soft text-ink-primary/40 cursor-not-allowed`).
- **Focus Ring**: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2`.

### 4.4 Cards & Product Tiles
- **Standard Card**: `bg-surface-canvas border border-border-subtle rounded-2xl p-5 sm:p-6`. Hoverable cards shift border to `border-brand-gold-accent` with subtle `shadow-sm`.
- **Warm Highlight Card**: `bg-surface-warm border border-brand-gold-accent/40 rounded-2xl p-5 sm:p-6`.
- **Menu Product Tile**: Clean white stage featuring custom SVG food illustrations (no raw OS emojis), item name, bold `tabular-nums` `RM` price, and a compact gold `+ Add` pill that morphs into a `- [qty] +` stepper when in cart.

---

## 5. Lightweight 2D Kitchen Bot Visualization Bay (Manager)

Styled to feel lively and kiosk-crisp using pure **Vite + React + Tailwind + SVG/CSS** (zero Three.js/WebGL overhead):

- **Kitchen Bay Container**: `rounded-2xl bg-surface-warm border border-border-subtle p-5` housing a responsive CSS grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`) supporting `0` to `20` bots cleanly.
- **Empty State (`0` Bots)**: Centered illustration and prompt (`No cooking bots active — click "+ Bot" to deploy`).
- **Bot Station Cards**:
  - **`IDLE` State**: White card with neutral slate border, calm pulsing standby indicator, custom SVG bot icon in standby pose, and `IDLE — Ready for next order` label.
  - **`COOKING` (`NORMAL` Order)**: White card with `border-brand-gold-accent`, subtle animated CSS steam/cooking-arm SVG motion, `Order #N` + `NORMAL` badge, `tabular-nums` remaining time (`7.4s`), and a smooth high-contrast progress bar (`bg-brand-gold-accent` fill inside `bg-surface-muted border border-border-subtle`).
  - **`COOKING` (`VIP` Order)**: Elevated card with `border-2 border-ink-primary` + top `bg-brand-gold` accent strip, obsidian-and-gold `VIP` crown badge, animated cooking indicator, and `tabular-nums` countdown so VIP priority execution stands out immediately.
- **Companion `PENDING` / `COMPLETE` Columns & Event Log**:
  - `PENDING` and `COMPLETE` cards sit directly alongside/below the Bot Bay so reviewers see order movement in real time.
  - Event Log uses a crisp scrollable `bg-surface-muted` monospace container (`max-h-56 overflow-y-auto`) with `[HH:MM:SS]` timestamps bolded in `text-ink-secondary`.

---

## 6. Screen Layout & Accessibility Bar

- **Auth Screen**: Two-column split card on desktop (`bg-surface-warm` brand panel + `bg-surface-canvas` auth card); single column on mobile. Includes 1-click Demo Login pill strip at the bottom.
- **Customer Screens**: 3-step horizontal progress stepper (`1. Cart -> 2. Checkout -> 3. Payment`) using `bg-brand-gold` + `border-ink-primary` active circles; floating bottom-right Cart pill on Menu. VIP customers reuse identical views with an obsidian-and-gold `VIP PRIORITY` badge and `bg-surface-warm` priority notice.
- **Manager Order Dashboard**: Single wrapping filter toolbar + responsive table (collapsing to stacked cards `<640px`), with `3px` left `border-brand-gold-accent` stripe on VIP rows.
- **Motion**: Crisp `150ms–200ms ease-out` transitions; honor `prefers-reduced-motion` (disable decorative bot SVG animations while keeping functional countdown bars).

### UI/UX Verification Checklist
- [ ] All colors use semantic Tailwind tokens; zero white-on-yellow text and `>= 3:1` contrast on all non-text indicators on white surfaces.
- [ ] Original custom SVG brand emblem and food/bot visuals are used (no trademarked logos, no raw OS emojis).
- [ ] All prices (`RM`), order/bot counts, `HH:MM:SS` timestamps, and `10.0s -> 0.0s` countdowns use `tabular-nums`.
- [ ] VIP Customer reuses identical Customer screens, differing only by VIP badge/banner and queue priority styling.
- [ ] 2D Cooking Bot Bay renders smoothly from `0` to `20` bots across mobile, tablet, and desktop viewports with visible keyboard focus states.
