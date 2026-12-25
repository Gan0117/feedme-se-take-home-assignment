# FeedMe Frontend — UX/UI & Interaction Specification

Implementation-ready UX/UI blueprint translating `docs/product-spec.md` and `DESIGN.md` into routes, shared component reuse, UI states, responsive layouts, semantic Tailwind tokens, and original custom SVG assets.

> **Source of Truth Boundaries**
> - Domain invariants & canonical types: `AGENTS.md`, `docs/product-spec.md`
> - Visual tokens & contrast baseline: `DESIGN.md` *(read-only)*
> - This doc owns: route/screen maps, `VIP --EXTEND--> Customer` reuse contract, UI states/bounds/confirmations, 2D Bot Bay layout, semantic Tailwind token mapping, SVG asset inventory, and component structure.

---

## 1. Complete Route & Screen Map

### 1.1 Route Table

| Route | Screen | Allowed Roles | Top Nav Variant (`DESIGN.md` §4.1) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Entry Redirect | Any | — | Redirects to `/menu` (Customer), `/manager/bots` (Manager), or `/auth` (unauthenticated). |
| `/auth` *(alias: `/login` -> redirect `/auth`)* | Shared Login / Sign Up | Unauthenticated | None (split-card layout) | Role toggle (`Customer \| Manager`), mode switch (`Login \| Sign Up`), Customer Tier selector (`Normal \| VIP`), 1-click demo accounts. |
| `/menu` | Customer Order Menu | `CUSTOMER` (Normal & VIP) | **Gold Bar** (`bg-brand-gold`, `3px` `bg-brand-red` active underline) | Category/search filter, custom SVG menu tiles, floating bottom-right Cart pill. |
| `/cart` | Customer Cart | `CUSTOMER` (Normal & VIP) | White Bar (`3px` `bg-brand-gold-accent` active underline) | Step 1 of 3 (`Cart -> Checkout -> Payment`). |
| `/checkout` | Customer Checkout | `CUSTOMER` (Normal & VIP) | White Bar (`3px` `bg-brand-gold-accent` active underline) | Step 2 of 3. Shows VIP priority notice when `tier === 'VIP'`. |
| `/payment` | Mock Payment Gateway | `CUSTOMER` (Normal & VIP) | White Bar (`3px` `bg-brand-gold-accent` active underline) | Step 3 of 3. Mock method picker (`Card •••• 5869`, `E-Wallet`, `DuitNow QR`). |
| `/orders` | My Orders | `CUSTOMER` (Normal & VIP) | White Bar (`3px` `bg-brand-gold-accent` active underline) | Personal order history, newest first, live queue position & `10.0s -> 0.0s` countdowns. |
| `/manager` | Manager Entry Redirect | `MANAGER` | — | Redirects to `/manager/bots`. |
| `/manager/bots` | Cooking Bot Dashboard | `MANAGER` | White Bar (`3px` `bg-brand-gold-accent` active underline) | KPI strip, fleet & quick-order controls, 2D Bot Bay, side-by-side `PENDING`/`COMPLETE`, `HH:MM:SS` Event Log. |
| `/manager/orders` | Order Dashboard | `MANAGER` | White Bar (`3px` `bg-brand-gold-accent` active underline) | Filter toolbar, responsive order table/cards, `Reject` action on `PENDING` rows. |
| `*` | Fallback Redirect | Any | — | Redirects to role default or `/auth`. |

### 1.2 Shared Auth Screen (`/auth`)
- **Desktop Layout (`>= 1024px`)**: Two-column centered split card (`max-w-5xl rounded-2xl overflow-hidden border border-border-subtle`):
  - Left panel (`bg-surface-warm`): Original `FeedMeBrandMark` emblem, editorial headline (`Automated Kitchen Dispatch`), 3 concise value bullets (instant VIP priority lane, 10s precision bots, live cross-tab sync), and a subtle decorative SVG bot illustration.
  - Right panel (`bg-surface-canvas`): Clean auth form.
- **Mobile Layout (`< 1024px`)**: Single column; brand panel collapses into a compact `bg-surface-warm` header band above the auth card.
- **Controls (top-to-bottom)**:
  1. **Role Toggle** (segmented pill): `Customer` | `Manager` (`aria-pressed` / `role="radiogroup"`).
  2. **Mode Switch** (tabs): `Login` | `Sign Up` (`3px` `bg-brand-gold-accent` active underline).
  3. **Form Fields**: Display Name *(Sign Up only)*, Email, Password.
  4. **Customer Tier Selector** *(visible when `Role === Customer`)*: `Normal` | `VIP` cards (VIP card highlights with `border-brand-gold-accent` + `VipCrownIcon` and caption `"Cuts ahead of Normal orders"`). Note: on Login mode, tier selection applies as a demo convenience note only if matching account tier; seeded/existing accounts retain their stored tier.
  5. **Primary Submit CTA**: Full-width pill `bg-brand-gold text-ink-primary` (`Log In` / `Create Account`).
  6. **1-Click Demo Strip** (bottom divider `Or try a demo account`): 3 pills — `Demo Manager`, `Demo Normal`, `Demo VIP` (VIP pill styled in `bg-ink-primary text-brand-gold`).

### 1.3 Route Guards & Default Redirects
- **Unauthenticated guard**: Any access to `/menu`, `/cart`, `/checkout`, `/payment`, `/orders`, or `/manager/*` redirects cleanly to `/auth` (preserving no broken state).
- **Role guard**:
  - `CUSTOMER` visiting `/manager/*` redirects to `/menu`.
  - `MANAGER` visiting `/menu`, `/cart`, `/checkout`, `/payment`, or `/orders` redirects to `/manager/bots`.
- **Step guard**:
  - Visiting `/checkout` or `/payment` with an empty cart redirects to `/cart` (or `/menu` after order submission navigates directly to `/orders`).
- **Session Isolation**: Current tab session lives in `sessionStorage` (`feedme_session_v1`), allowing Tab 1 (`Customer`) and Tab 2 (`Manager`) to run simultaneously.

### 1.4 Cross-Tab Safe `Reset Demo` Behavior
When a Manager confirms **Reset Demo**:
1. Synced `WorldState` resets (`orders: []`, `bots: []`, `eventLog: []`, `nextOrderNumber: 1`, `nextBotId: 1`, `version + 1`) and `feedme_accounts_v1` restores to seeded demo accounts only.
2. Broadcast event notifies all open tabs (`BroadcastChannel` + `storage` fallback).
3. **Open Manager tabs**: Immediately re-render empty KPIs (`0 / 20`), empty 2D Bot Bay, empty `PENDING`/`COMPLETE`, empty Event Log, with a subtle toast: `"Demo state reset"`.
4. **Open Customer tabs**:
   - **Cart** clears in-memory immediately (preventing stale checkout totals).
   - If logged in as a **seeded demo account** (`Demo Normal` or `Demo VIP`): stay logged in on the current route; `My Orders` updates cleanly to its empty state without crashing; if mid-`/checkout` or `/payment`, redirect to `/menu` with toast `"Demo was reset — cart cleared"`.
   - If logged in as a **custom signed-up (non-seeded) account**: clear `sessionStorage` and redirect to `/auth` with an inline info banner: `"Demo was reset — please sign in again"`.

---

## 2. `VIP --EXTEND--> Customer` Shared Component Reuse Map

VIP Customers **never** get separate routes, pages, or duplicated JSX trees. Every Customer screen renders the exact same component with tier-driven props derived from the authenticated session (`user.tier: 'NORMAL' | 'VIP'`).

| Route | Shared Component | Extension Props | `NORMAL` Behavior | `VIP` Delta (`VIP --EXTEND--> Customer`) |
| :--- | :--- | :--- | :--- | :--- |
| `/auth` | `AuthPage` -> `TierSelector` | `selectedTier`, `onTierChange` | `Normal` card selected; standard caption. | `VIP` card selected with `VipCrownIcon` and priority lane caption. |
| Customer Shell | `TopNav` (`variant="customer"`) | `user.tier` | `NORMAL` pill badge (`bg-tier-normal-bg text-tier-normal-ink`). | Obsidian-gold `VIP` pill badge (`bg-ink-primary text-brand-gold` + `VipCrownIcon`). |
| `/menu` | `MenuPage` + `VipPriorityBanner` + `ProductCard` | `customerTier` | No banner; standard `bg-brand-gold` `+ Add` pill. | Renders compact `VipPriorityBanner` (`bg-surface-warm border-brand-gold-accent/40`: `"VIP Priority Active — your orders jump ahead of Normal queue"`). Product tiles & cart logic are 100% identical. |
| `/cart` | `CartPage` + `CheckoutStepper` | `customerTier` | Standard order summary card. | Appends concise inline line: `Queue Lane: VIP Priority` with `VipCrownIcon`. Identical qty/subtotal/tax/total logic. |
| `/checkout` | `CheckoutPage` + `VipPriorityBanner` | `customerTier` | Standard customer details confirmation. | Displays `VipPriorityBanner` confirming order will be tagged `customerTier: 'VIP'`. |
| `/payment` | `PaymentPage` | `customerTier` | Submits `orderApi.processMockPayment(draft, method)` with `customerTier: 'NORMAL'`. | Identical payment flow; submits `customerTier: 'VIP'`, displays `VIP Priority` tag in summary & confirmation toast. |
| `/orders` | `MyOrdersPage` + `OrderStatusCard` | `order.customerTier` | Standard `border-border-subtle` card with `NORMAL` badge. | Same card with `border-l-[3px] border-l-brand-gold-accent` left stripe and obsidian-gold `VIP` badge. |

---

## 3. Complete UI States Matrix

### 3.1 Interaction, Loading & Error States

| Area / Action | Default | Loading / Submitting | Validation / Error State |
| :--- | :--- | :--- | :--- |
| **Auth Login / Sign Up** | Empty inputs (or filled), active pill CTA. | Button disabled, inline spinner SVG + `"Signing in..."` / `"Creating account..."` (brief mock API delay). | Inline field errors (`aria-invalid="true"`, `role="alert"`): invalid email format, password `< 4` chars, missing name on Sign Up, duplicate email on Sign Up, wrong credentials on Login. |
| **Menu Search & Filter** | Category chips (`All`, `Burgers`, `Breakfast`, `Sides`, `Drinks`) + search input. | Brief skeleton cards (`bg-surface-muted animate-pulse`) only on initial `menuApi.listMenuItems()` load. | Empty filter results state with `"Clear search"` CTA. |
| **Cart & Checkout** | Item list with `- [qty] +` steppers and remove action. | `Proceed to Checkout` / `Pay Now` instant navigation after local validation. | Notes max `160` chars counter; empty cart blocks checkout and shows empty-cart view. |
| **Mock Payment** | Payment method radio cards + `Confirm & Place Order` pill CTA. | Button disabled, spinner + `"Processing payment..."` (brief realistic delay via `orderApi.processMockPayment`), radio cards locked to prevent double-submit. | If mock service throws, show inline red alert card (`bg-status-cancelled-bg border-brand-red text-status-cancelled-ink`) with `Retry Payment` button; cart stays intact. |
| **Manager Quick Triggers** | `New Normal Order` & `New VIP Order` enabled. | Brief subtle disabled/pending flash (`aria-busy="true"`) while Web Lock mutation commits, preventing accidental duplicate click storms. | Toast error fallback if mutation fails. |
| **Manager Fleet Controls** | `- Bot`, numeric `0..20` input + `Apply`, `+ Bot`. | Disabled briefly during lock commit (`aria-busy="true"`). | Non-numeric or out-of-range input (`< 0` or `> 20`) clamps on submit/apply to `0..20` with inline helper text (`"Allowed range: 0–20 bots"`). |
| **Cross-Tab Sync Badge** | Small live emerald dot + `"Synced"` label in Manager TopNav utility cluster. | — | If `BroadcastChannel` is unavailable, gracefully degrade to `storage` event sync (`"Synced (fallback)"` tooltip) with zero console errors. |

### 3.2 Empty States

| Screen / Panel | Custom SVG Asset | Headline | Copy & Action |
| :--- | :--- | :--- | :--- |
| **Menu Search Empty** | `EmptySearchSvg` | `No menu items match` | `"Try a different keyword or reset filters."` + `Clear Filters` pill. |
| **Customer Cart (`/cart`)** | `EmptyCartSvg` | `Your cart is empty` | `"Add burgers, sides, or drinks to start an order."` + `Browse Menu` primary gold pill (`-> /menu`). |
| **Customer `My Orders` (`/orders`)** | `EmptyOrdersSvg` | `No orders placed yet` | `"Orders you place will appear here with live kitchen status."` + `Start Ordering` primary gold pill (`-> /menu`). |
| **Bot Bay (`0` bots)** | `EmptyBotBaySvg` | `No cooking bots active` | `"Click \"+ Bot\" or set a fleet count to deploy cooking stations."` + quick `+ Bot` gold pill button. |
| **Manager `PENDING` Column** | Subtle checkmark icon | `Queue is clear` | `"New Normal and VIP orders will appear here in priority order."` |
| **Manager `COMPLETE` Column** | Subtle tray/clock icon | `No completed orders yet` | `"Orders move here automatically after 10.0s of bot cooking."` |
| **Manager Event Log** | — | `Waiting for kitchen activity...` | Monospace muted prompt; populates on first order, bot scale, or rejection event. |
| **Order Dashboard Filtered Empty** | `EmptySearchSvg` | `No orders match these filters` | `"Adjust date range, status, or customer tier."` + `Clear Filters` secondary pill. |

### 3.3 Order Lifecycle Visual States

| Canonical State | Derived Sub-State | Badge Tokens (Bg / Text / Border) | Required Card / Row Metadata |
| :--- | :--- | :--- | :--- |
| `PENDING` | **Queued** (`assignedBotId === null`) | `bg-status-queued-bg` / `text-status-queued-ink` / `border-status-queued-border` | Label: **`In Queue · Position #X`** *(1-based index among unassigned `PENDING` orders in priority order)*, `HH:MM:SS` placed timestamp, tier badge. |
| `PENDING` | **Cooking** (`assignedBotId !== null`) | `bg-status-cooking-bg` / `text-status-cooking-ink` / `border-status-cooking-border` (+ `motion-safe:animate-pulse` dot) | Assigned **`Bot #Y`**, live **`10.0s -> 0.0s`** `tabular-nums` countdown, progress bar (`bg-brand-gold-accent` fill in `bg-surface-muted border border-border-subtle`, width `0% -> 100%`). |
| `COMPLETE` | Terminal | `bg-status-complete-bg` / `text-status-complete-ink` / `border-status-complete-border` | Exact **`HH:MM:SS`** completion timestamp (`completedAt`), tier badge, items & total. |
| `CANCELLED` | Terminal | `bg-status-cancelled-bg` / `text-status-cancelled-ink` / `border-status-cancelled-border` | **`CANCELLED`** (rejected) badge, `HH:MM:SS` `cancelledAt` timestamp. |

### 3.4 Fleet Scaling Bounds (`0..MAX_BOTS`)
- **`bots.length === 0`**: `- Bot` button is `disabled` (`bg-brand-gold-soft text-ink-primary/40 cursor-not-allowed`); tooltip/sr-only text `"Minimum 0 bots reached"`.
- **`bots.length === 20` (`MAX_BOTS`)**: `+ Bot` button is `disabled` (`bg-brand-gold-soft text-ink-primary/40 cursor-not-allowed`); inline helper caption `"Fleet at max capacity (20 bots)"`.
- **Numeric Input (`0..20`)**: `type="number" min={0} max={20} step={1}` paired with an `Apply` button (and `Enter` key submit). Non-integer values truncate/round safely with inline guidance; out-of-range values clamp strictly to `0` or `20` with inline message `"Clamped to valid range (0–20)"`. Applying `targetCount` executes sequential `+ Bot` or LIFO `- Bot` transitions atomically inside the pure engine/service.

### 3.5 Confirmation Dialogs

| Trigger | Pattern | Exact Copy & Controls | Accessibility |
| :--- | :--- | :--- | :--- |
| **`Reset Demo`** (Manager Control Bar) | Modal Dialog (`role="alertdialog"`) | Title: **`Reset Demo Environment?`**<br>Body: *"This will permanently clear all synced orders, active cooking bots, the event log, and non-seeded customer accounts across all open tabs. Seeded demo accounts (`Demo Manager`, `Demo Normal`, `Demo VIP`) will remain available."*<br>Actions: `Cancel` (secondary outline pill) + **`Reset Everything`** (`bg-brand-red text-white`). | Focus moves to `Cancel` on open, traps focus, `Escape` closes without resetting, returns focus to `Reset Demo` button. |
| **`Reject` on Cooking `PENDING` Order** | Modal Dialog (`role="alertdialog"`) | Title: **`Reject Cooking Order #N?`**<br>Body: *"Bot #Y is currently cooking this order. Rejecting it will abort cooking immediately, mark Order #N as CANCELLED, and assign Bot #Y to the next queued order (or set it IDLE)."*<br>Actions: `Keep Cooking` (secondary) + **`Reject Order`** (`bg-brand-red text-white`). | Focus moves to `Keep Cooking` on open; `Escape` cancels. |
| **`Reject` on Queued `PENDING` Order** | Compact inline confirm popover *(or same lightweight dialog on `<640px` mobile)* | Prompt: *"Remove Order #N from queue?"*<br>Actions: `Cancel` + `Confirm Reject` (`bg-brand-red text-white`). | Prevents accidental single-click cancellation while staying fast for triage. |

---

## 4. Manager Cooking Bot Dashboard Layout Spec (`/manager/bots`)

Tightened operational density using the exact same `DESIGN.md` tokens, crisp hairline borders, and warm butter-cream kitchen backdrop.

### 4.1 Desktop Wireframe (`>= 1024px`, `max-w-7xl mx-auto px-4 sm:px-6`)

```text
+------------------------------------------------------------------------------+
| TopNav (White, 72px): [BrandMark FeedMe Kitchen]  Bots | Orders  [Sync][Out] |
+------------------------------------------------------------------------------+
| KPI Strip (5 cards, grid-cols-2 sm:grid-cols-3 lg:grid-cols-5)               |
| [Total Bots: 4/20] [Cooking: 2] [Idle: 2] [Pending: 5 (2 VIP·3 Nrm)] [Done:8]|
+------------------------------------------------------------------------------+
| Control Bar (single wrapping surface card)                                   |
| [ - Bot ] [ 4 ] [Apply] [ + Bot ]   |  [New Normal Order] [New VIP Order]    |
|                                                         [Reset Demo]         |
+------------------------------------------------------------------------------+
| Dual-Tone Ribbon: [Cooking Bot Bay | \]   Live 2D Fleet (0..20 stations)     |
| bg-surface-warm container: grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4   |
|  [Bot #1 COOKING VIP] [Bot #2 COOKING NRM] [Bot #3 IDLE] [Bot #4 IDLE]       |
+------------------------------------------------------------------------------+
| Side-by-Side Queues (grid-cols-1 lg:grid-cols-2 gap-6)                       |
| [Ribbon: PENDING (5)]                  | [Ribbon: COMPLETE (8)]              |
|  VIP-first, then orderNumber asc       |  Newest completed first, HH:MM:SS   |
|  • Cooking (Bot #Y, live countdown)    |  • #orderNumber, tier, RM total     |
|  • Queued (In Queue · Position #X)     |                                     |
+------------------------------------------------------------------------------+
| [Ribbon: Event Log]  [Collapse v]                                            |
| bg-surface-muted monospace max-h-56 overflow-y-auto                          |
|  [14:32:03] Bot #1 picked up VIP Order #2 - Status: COOKING                  |
+------------------------------------------------------------------------------+
```

### 4.2 Section Specifications

1. **KPI Strip** (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4`):
   - **Total Bots**: `N / 20` (`tabular-nums`).
   - **Cooking Bots**: Count of `bot.status === 'COOKING'`. Accent dot `bg-status-cooking-border`.
   - **Idle Bots**: Count of `bot.status === 'IDLE'`.
   - **Pending Orders**: Total `PENDING` count + sub-label breakdown (`X VIP · Y Normal`, `tabular-nums`).
   - **Completed Orders**: Total `COMPLETE` count (`tabular-nums`).
   - Card typography: KPI numeral `text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-ink-primary`; label `text-xs font-semibold uppercase tracking-wide text-ink-secondary`.

2. **Control Bar** (`bg-surface-canvas border border-border-subtle rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3`):
   - **Left Group — Fleet Controls**: `- Bot` pill button (`bg-surface-canvas border border-border-strong` or red-outlined on hover), compact numeric input (`w-16 text-center tabular-nums border-border-strong rounded-full`), `Apply` pill (`bg-surface-canvas border border-border-strong`), `+ Bot` primary gold pill (`bg-brand-gold`). Show inline capacity/clamp hint beneath if triggered.
   - **Middle Group — Quick-Action Demo Triggers**: `New Normal Order` (`rounded-full bg-surface-canvas border border-border-strong hover:bg-surface-warm`) and `New VIP Order` (`rounded-full bg-ink-primary text-brand-gold hover:bg-ink-primary/90` + `VipCrownIcon`).
   - **Right Group — Utility**: `Reset Demo` (`rounded-full border border-brand-red text-brand-red hover:bg-status-cancelled-bg`).

3. **Lightweight 2D Animated Bot Bay** (`rounded-2xl bg-surface-warm border border-border-subtle p-4 sm:p-5`):
   - **Strictly pure React + Tailwind + SVG/CSS** — **zero** Three.js, React Three Fiber, or WebGL.
   - Responsive grid: **`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`** (`1` col `<640px`, `2` cols `640–1023px`, `4` cols `>=1024px`).
   - Scales cleanly from `0` (empty state card) to `20` stations (5 clean rows of 4 on desktop).
   - **Station Card Variants**:
     - **`IDLE`**: `bg-surface-canvas border border-border-subtle rounded-2xl p-4`. Renders `BotIdleSvg`, `Bot #ID` (`tabular-nums`), calm slate standby dot (`motion-safe:animate-pulse`), and label `"IDLE — Ready for next order"`.
     - **`COOKING` (`NORMAL`)**: `bg-surface-canvas border border-brand-gold-accent rounded-2xl p-4 shadow-sm`. Renders `BotCookingSvg` (with `motion-safe` rising steam & arm oscillation), `Bot #ID`, `Order #N` + `NORMAL` badge, `tabular-nums` remaining time (e.g. `7.4s`), and functional progress bar (`bg-brand-gold-accent` inside `bg-surface-muted border border-border-subtle`).
     - **`COOKING` (`VIP`)**: `bg-surface-canvas border-2 border-ink-primary rounded-2xl overflow-hidden shadow-sm` featuring a `4px` top `bg-brand-gold` accent strip, `BotCookingVipSvg`, `Bot #ID`, `Order #N` + obsidian-gold `VIP` badge (`VipCrownIcon`), `tabular-nums` remaining time, and high-contrast `bg-brand-gold-accent` progress bar.
   - **`prefers-reduced-motion` Contract**:
     - Wrap ALL decorative SVG motion (steam wisps, cooking-arm bob, standby pulse dot, skeleton shimmer) in Tailwind `motion-safe:*` utilities (and CSS `@media (prefers-reduced-motion: reduce)` guards).
     - Keep functional state updates—countdown numerals (`10.0s -> 0.0s`) and horizontal progress bar width (`style={{ width }}` without bounce/easing jitter)—active and crisp regardless of motion preference.

4. **Side-by-Side `PENDING` & `COMPLETE` Areas** (`grid-cols-1 lg:grid-cols-2 gap-6`):
   - Each column starts with a **Dual-Tone Angled Section Ribbon** (`bg-brand-gold` + slanted `bg-brand-red` cap) and a `tabular-nums` count badge.
   - **`PENDING` Column**: Sorted strictly by `(customerTier === 'VIP' ? 0 : 1)` asc, then `orderNumber` asc.
     - Cooking items appear visually distinct with orange-accented `Cooking · Bot #Y` pill, live `tabular-nums` countdown, and compact progress bar.
     - Queued items show amber `In Queue · Position #X` pill (1-based rank among unassigned `PENDING` orders).
     - VIP items receive `border-l-[3px] border-l-brand-gold-accent`.
   - **`COMPLETE` Column**: Sorted newest `completedAt` first (`max-h-[420px] overflow-y-auto` to prevent unbounded page stretch during long demos). Each card displays `#orderNumber`, tier badge, item count, `RM XX.XX`, and exact `HH:MM:SS` completion timestamp.

5. **Live Scrollable Event Log**:
   - Collapsible panel (`aria-expanded` header button inside/beside Dual-Tone Ribbon; default expanded on desktop, collapsible on mobile).
   - Container: `bg-surface-muted border border-border-subtle rounded-2xl p-3 font-mono text-xs sm:text-sm max-h-56 overflow-y-auto`.
   - Line format matching `scripts/result.txt`:
     `[14:32:03] Bot #1 picked up VIP Order #2 - Status: COOKING`
     where `[HH:MM:SS]` uses `font-bold text-ink-secondary tabular-nums`.
   - Auto-scrolls to newest entry at the bottom when the user is already scrolled near the bottom; pauses auto-scroll if the user scrolls up to inspect history.

6. **Screen-Reader Noise Hygiene**:
   - Do **not** place `aria-live` on `100ms` countdown digits or progress bars.
   - Place a single polite `aria-live="polite"` region for discrete state transitions (order placed, bot count changed, order completed/cancelled).

---

## 5. Manager Order Dashboard Spec (`/manager/orders`)

### 5.1 Single Wrapping Filter Toolbar
Contained in one `bg-surface-canvas border border-border-subtle rounded-2xl p-4` bar with `flex flex-wrap items-center gap-3`:

1. **Date / Time Group**:
   - Preset pills: `All` | `Last 15m` | `Today` | `Custom`
   - When `Custom` is selected, compact `From` and `To` `datetime-local` inputs appear inline within the same wrapping bar.
   - Sort toggle button: `Newest First` / `Oldest First` (toggles by `createdAt` / `orderNumber`).
2. **Status Group**: `All` | `PENDING` | `COMPLETE` | `CANCELLED` (segmented pill track `bg-surface-muted`, active pill `bg-surface-canvas border border-border-strong font-bold`).
3. **Customer Type Group**: `All` | `VIP` | `NORMAL`.
4. **Right Utility Cluster**:
   - Live count readout: `Showing X of Y orders` (`tabular-nums text-xs font-semibold text-ink-secondary`).
   - `Clear Filters` button (shown/enabled whenever any filter differs from default `All`).

### 5.2 Responsive Table (`>= 640px`) / Stacked Cards (`< 640px`)

| Column | Content & Formatting | Alignment |
| :--- | :--- | :--- |
| **Order `#`** | `#12` (`font-bold tabular-nums`) | Left |
| **Placed** | `HH:MM:SS` (`tabular-nums text-ink-secondary`, tooltip shows full date) | Left |
| **Customer & Tier** | Customer name + `NORMAL` or obsidian-gold `VIP` badge (`VipCrownIcon`) | Left |
| **Items & Total** | Compact item summary (`2 items · Classic Burger...`) + **`RM XX.XX`** (`tabular-nums font-bold`) | Left / Right |
| **Status / Progress** | Exact lifecycle badge: `In Queue · Pos #X`, `Cooking · Bot #Y · 7.4s`, `COMPLETE · HH:MM:SS`, or `CANCELLED · HH:MM:SS` | Left |
| **Action** | **`Reject`** button (`rounded-full border border-brand-red text-brand-red hover:bg-status-cancelled-bg text-xs font-bold px-3 py-1.5`) **strictly on `PENDING` rows**. Terminal `COMPLETE` and `CANCELLED` rows omit the button (render muted `—` for visual alignment). | Right |

- **VIP Row Stripe**: Every row with `customerTier === 'VIP'` displays a **`3px` left border (`border-l-[3px] border-l-brand-gold-accent`)** on both desktop table rows and mobile stacked cards.
- **Mobile Stacked Cards (`< 640px`)**: Each order renders as a `rounded-2xl bg-surface-canvas border border-border-subtle p-4` card containing header (`#N` + tier badge + status badge), customer/placed timestamp, items + `RM` total, and full-width `Reject` pill if `PENDING`.
- **Reject Confirmation**:
  - Actively cooking `PENDING` order -> opens confirmation modal (§3.5).
  - Queued `PENDING` order -> opens compact inline confirm popover (`Cancel` | `Confirm Reject`) so managers can clear queues quickly without accidental taps.

---

## 6. Semantic Tailwind Token Mapping & Visual Asset Inventory

### 6.1 CSS Custom Properties & Tailwind Theme Tokens
Define all tokens once in `src/index.css` (`@theme` for Tailwind v4 or `tailwind.config.ts` theme extension for Tailwind v3). **Zero hardcoded hex values inside `.tsx` components.**

| `DESIGN.md` Role | CSS Custom Property | Tailwind Utility Token | Hex Value |
| :--- | :--- | :--- | :--- |
| Brand Gold (Primary) | `--brand-gold` | `brand-gold` | `#FFBC0D` |
| Brand Gold Hover | `--brand-gold-hover` | `brand-gold-hover` | `#E5A800` |
| Brand Gold Accent | `--brand-gold-accent` | `brand-gold-accent` | `#B45309` |
| Brand Gold Soft | `--brand-gold-soft` | `brand-gold-soft` | `#FCE08B` |
| Brand Red (Accent) | `--brand-red` | `brand-red` | `#DB0007` |
| Brand Red Hover | `--brand-red-hover` | `brand-red-hover` | `#B80006` |
| Canvas White | `--surface-canvas` | `surface-canvas` | `#FFFFFF` |
| Warm Cream Band | `--surface-warm` | `surface-warm` | `#FFF8E1` |
| Muted Surface | `--surface-muted` | `surface-muted` | `#F8F8F8` |
| Hairline Border | `--border-subtle` | `border-subtle` | `#E5E7EB` |
| Strong Border | `--border-strong` | `border-strong` | `#292929` |
| Primary Ink | `--ink-primary` | `ink-primary` | `#292929` |
| Secondary Ink | `--ink-secondary` | `ink-secondary` | `#595959` |
| Status: Queued | `--status-queued-bg` / `-ink` / `-border` | `status-queued-{bg,ink,border}` | `#FFF8E1` / `#92400E` / `#B45309` |
| Status: Cooking | `--status-cooking-bg` / `-ink` / `-border` | `status-cooking-{bg,ink,border}` | `#FFF3E0` / `#C2410C` / `#EA580C` |
| Status: Complete | `--status-complete-bg` / `-ink` / `-border` | `status-complete-{bg,ink,border}` | `#ECFDF5` / `#047857` / `#059669` |
| Status: Cancelled | `--status-cancelled-bg` / `-ink` / `-border` | `status-cancelled-{bg,ink,border}` | `#FEF2F2` / `#B91C1C` / `#DB0007` |
| Tier: Normal | `--tier-normal-bg` / `-ink` / `-border` | `tier-normal-{bg,ink,border}` | `#F3F4F6` / `#374151` / `#9CA3AF` |
| Tier: VIP | *(reuses `ink-primary` + `brand-gold`)* | `bg-ink-primary text-brand-gold border-brand-gold` | `#292929` / `#FFBC0D` |

### 6.2 WCAG AA Contrast & Formatting Guardrails
- **Zero white-on-yellow text**: Every `bg-brand-gold` (`#FFBC0D`) surface MUST use `text-ink-primary` (`#292929`, ~9.6:1 contrast). Never `text-white`.
- **Non-text UI indicators on white (`>= 3:1`)**: Never use raw `#FFBC0D` (`~1.6:1` on white) alone for active tab underlines, progress tracks/fills, borders, or icons on white. Always use **`brand-gold-accent` (`#B45309`, ~5.0:1)**, **`ink-primary` (`#292929`, ~14.7:1)**, or **`brand-red` (`#DB0007`, ~5.4:1)**.
- **Focus rings**: Every interactive element (buttons, links, inputs, tabs, radio cards, toggles) uses `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2`.
- **Typography**: `Plus Jakarta Sans` (`500, 600, 700, 800`) primary UI font; `ui-monospace, SFMono-Regular, monospace` for the Event Log.
- **`tabular-nums` mandatory on**:
  - Prices: `RM XX.XX`
  - Order IDs: `#1`, `#12`
  - Bot IDs & fleet counts: `Bot #1`, `4 / 20`
  - Queue positions & KPI counts: `Position #2`, `5`
  - Timestamps: `HH:MM:SS`
  - Live countdowns: `10.0s -> 0.0s`

### 6.3 Original Custom SVG Asset Inventory
> **Strict Rule**: **Zero** trademarked logos, **zero** golden arches, **zero** raw OS emojis in icons or UI labels. Every visual below is an original inline geometric SVG component.

| Asset / Component | Category | Usage & Notes |
| :--- | :--- | :--- |
| `FeedMeBrandMark` | Brand | `44×44px` `rounded-lg bg-brand-red` tile housing an original geometric kiosk/bot-cloche silhouette (no arches). |
| `FoodBurgerSvg`, `FoodChickenBurgerSvg`, `FoodDoubleMeltSvg` | Menu (`Burgers`) | Crisp flat geometric illustrations keyed from `menu.mock.ts` `visualKey`. |
| `FoodBreakfastMuffinSvg`, `FoodHashBrownSvg`, `FoodPancakeStackSvg` | Menu (`Breakfast`) | Warm gold/cream geometric breakfast illustrations. |
| `FoodFriesSvg`, `FoodNuggetsSvg`, `FoodCornCupSvg` | Menu (`Sides`) | Original side-dish SVG illustrations (plain geometric carton — no branded M). |
| `FoodIcedTeaSvg`, `FoodCoffeeSvg`, `FoodColaCupSvg`, `FoodOrangeJuiceSvg` | Menu (`Drinks`) | Original cup/glass geometric illustrations. |
| `BotIdleSvg` | Bot Bay (`IDLE`) | Calm geometric kitchen bot silhouette with folded arms & neutral visor. |
| `BotCookingSvg` | Bot Bay (`COOKING` Normal) | Bot with spatula/pan & rising steam paths wrapped in `motion-safe` animation classes. |
| `BotCookingVipSvg` | Bot Bay (`COOKING` VIP) | Bot variant accented with gold apron band & crown antenna mark (`motion-safe` steam). |
| `VipCrownIcon` | Tier Badge | Crisp `14–16px` geometric 3-point crown/star vector (`stroke="currentColor"` / `fill="currentColor"`). |
| `CardIcon`, `EWalletIcon`, `QrCodeIcon` | Payment | Clean `24×24px` monochrome icons for Mock Payment methods. |
| `EmptyBotBaySvg`, `EmptyCartSvg`, `EmptyOrdersSvg`, `EmptySearchSvg` | Empty States | Lightweight two-tone warm-cream & charcoal line illustrations (`<= 120px`). |
| Utility UI Icons | Controls | Small inline SVGs (or `lucide-react` outline icons if installed) for `+`, `-`, search, calendar, filter, close, chevron, alert, check, logout, clock. |

---

## 7. Recommended Component Architecture Pointer

Aligned with `AGENTS.md` separation of concerns (all data/mutations routed via `src/services/` Mock API backed by `src/mocks/` & `src/engine/`):

```text
src/
├── components/
│   ├── icons/                  # All original custom SVGs from §6.3
│   ├── TopNav.tsx              # Shared 72px header (gold variant on /menu, white elsewhere)
│   ├── DualToneRibbon.tsx      # Signature gold bar + slanted crimson tail
│   ├── Button.tsx              # Primary pill, secondary outline, destructive, circular stepper
│   ├── Badge.tsx               # TierBadge (NORMAL/VIP) + OrderStatusBadge (4 states)
│   ├── ProgressBar.tsx         # High-contrast brand-gold-accent functional progress bar
│   ├── ConfirmDialog.tsx       # Accessible alertdialog (Reset Demo, Reject Cooking Order)
│   ├── EmptyState.tsx          # Shared SVG + headline + copy + optional CTA
│   └── Toast.tsx               # Transient polite status notifications
├── features/
│   ├── auth/
│   │   ├── AuthPage.tsx        # Split-card Login/Sign Up + Demo strip
│   │   ├── RoleToggle.tsx      # Customer | Manager segmented control
│   │   └── TierSelector.tsx    # Normal | VIP selector (reused on Auth)
│   ├── customer/               # Single shared tree for NORMAL & VIP
│   │   ├── MenuPage.tsx        # Categories, search, ProductCard grid, FloatingCartPill
│   │   ├── CartPage.tsx        # Step 1/3
│   │   ├── CheckoutPage.tsx    # Step 2/3
│   │   ├── PaymentPage.tsx     # Step 3/3 (mock payment processing feedback)
│   │   ├── MyOrdersPage.tsx    # Customer order tracking (live queue pos & countdown)
│   │   ├── CheckoutStepper.tsx # 1. Cart -> 2. Checkout -> 3. Payment
│   │   ├── VipPriorityBanner.tsx
│   │   ├── ProductCard.tsx     # Custom SVG tile + morphing + Add / stepper
│   │   ├── FloatingCartPill.tsx
│   │   └── OrderStatusCard.tsx # Shared by MyOrders & VIP variant
│   └── manager/
│       ├── BotDashboardPage.tsx
│       ├── KpiStrip.tsx
│       ├── FleetControlBar.tsx # - Bot, 0..20 input + Apply, + Bot, quick triggers, Reset Demo
│       ├── BotBay.tsx          # 1/2/4-col responsive 2D grid + empty state
│       ├── BotStationCard.tsx  # IDLE / COOKING (NORMAL) / COOKING (VIP)
│       ├── PendingCompleteColumns.tsx
│       ├── EventLogPanel.tsx   # Collapsible HH:MM:SS monospace log
│       ├── OrderDashboardPage.tsx
│       ├── OrderFilterToolbar.tsx
│       ├── OrderTable.tsx      # Table >=640px, stacked cards <640px
│       └── RejectOrderPopover.tsx
└── routes/
    ├── AppRouter.tsx           # Route table & SPA fallback redirects
    └── RouteGuards.tsx         # Auth, role, empty-cart step, and Reset Demo redirect handling
```

> **Note for Frontend Developer**: Keep zero domain calculations inside React components (derive queue positions and countdowns using `src/engine/` selectors + clock `now` prop). Never write per-tick countdowns to `localStorage`.
