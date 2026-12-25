# Build Handoff — FeedMe Frontend Order Controller

## Summary

Implemented the complete FeedMe Frontend take-home assignment as a pure 2D **React + TypeScript (strict mode, zero `any`) + Vite + Tailwind CSS v4 + Vitest** application with clean architectural separation between the pure domain engine, centralized mock fixtures, typed async Mock API service layer, Web Locks cross-tab sync transport, and role-based UI views.

---

## Architecture & File Map

| Layer | Directory / Files | Responsibility |
| :--- | :--- | :--- |
| **Config & Deploy** | `package.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.config.ts`, `vercel.json`, `index.html`, `src/index.css`, `.gitignore` | Strict TypeScript, Tailwind v4 semantic `@theme` tokens (`Plus Jakarta Sans` + `monospace`), `prefers-reduced-motion` animation guards, SPA rewrite (`/(.*) -> /index.html`). |
| **Domain Engine** | `src/engine/types.ts`, `src/engine/format.ts`, `src/engine/selectors.ts`, `src/engine/orderEngine.ts`, `src/engine/index.ts` | Framework-agnostic pure logic with canonical types (`COOK_DURATION_MS = 10_000`, `MAX_BOTS = 20`, `EVENT_LOG_MAX_ENTRIES = 100`), monotonic IDs, VIP-first FIFO priority comparator, strict 1:1 bot/order pairing, ascending `bot.id` dispatch tie-break, idempotent chronological catch-up `reconcile(state, now)` stamping `completedAt` on logs and chained pickups, LIFO bot removal rollback preserving original priority/orderNumber rank, `0..20` clamping, `CANCELLED` rejection handling, `RM XX.XX` / `HH:MM:SS` / `10.0s` formatters, and `verifyStateInvariants()`. |
| **Mock Fixtures** | `src/mocks/menu.mock.ts`, `src/mocks/accounts.mock.ts`, `src/mocks/payments.mock.ts`, `src/mocks/index.ts` | Centralized fast-food catalog (13 items across 4 categories keyed to custom SVGs), seeded demo accounts (`Demo Manager`, `Demo Normal`, `Demo VIP`), mock payment methods (`Card •••• 5869`, `E-Wallet`, `DuitNow QR`), and quick-order demo presets. Zero inline mock arrays in UI views. |
| **Cross-Tab Sync Store** | `src/store/syncStore.ts`, `src/store/index.ts` | Serializes mutations with `navigator.locks.request('feedme-state-lock', ...)` (graceful single-tab fallback), syncs `feedme_state_v1` and `feedme_accounts_v1` in `localStorage`, isolates per-tab sessions in `sessionStorage` (`feedme_session_v1`), broadcasts via `BroadcastChannel('feedme-order-controller')` with `window.storage` event fallback, supports cross-tab safe `Reset Demo`, never writes per-tick countdowns to `localStorage`, and cleans up all listeners on unmount. |
| **Mock API Services** | `src/services/serviceConfig.ts`, `src/services/authApi.ts`, `src/services/menuApi.ts`, `src/services/orderApi.ts`, `src/services/botApi.ts`, `src/services/systemApi.ts`, `src/services/index.ts` | Typed async API facade (`0ms` default latency for tests and operational controls; brief UI feedback delay configured in `src/main.tsx` only for Auth `220ms` and Mock Payment `650ms`). Zero real network calls. |
| **React Contexts** | `src/context/WorldStateContext.tsx`, `src/context/AuthContext.tsx`, `src/context/CartContext.tsx`, `src/context/ToastContext.tsx`, `src/context/index.ts` | Reactive wrappers with a lightweight `100ms` tick active only when a bot is `COOKING` (calling `reconcileBots` strictly when overdue), polite `aria-live` region for discrete transitions only, cart clearing & non-seeded account sign-out on cross-tab `Reset Demo`. |
| **Custom SVG Assets** | `src/components/icons/BrandIcons.tsx`, `BotIcons.tsx`, `FoodIllustration.tsx`, `EmptyStateSvgs.tsx`, `index.ts` | 100% original geometric SVGs (`FeedMeBrandMark`, `VipCrownIcon`, `CardIcon`, `EWalletIcon`, `QrCodeIcon`, `BotIdleSvg`, `BotCookingSvg`, `BotCookingVipSvg`, 13 food illustrations, 4 empty-state SVGs). Zero trademarked logos, golden arches, or raw OS emojis. |
| **Shared UI Components** | `src/components/Button.tsx`, `Badge.tsx`, `DualToneRibbon.tsx`, `ProgressBar.tsx`, `ConfirmDialog.tsx`, `EmptyState.tsx`, `ToastContainer.tsx`, `TopNav.tsx`, `index.ts` | Semantic Tailwind token styling (zero hardcoded hex in runtime `.tsx`), WCAG AA contrast (`text-ink-primary` on `bg-brand-gold`, `brand-gold-accent` / `ink-primary` for non-text UI on white), `focus-visible:ring-2 focus-visible:ring-brand-red`, accessible `alertdialog` focus trap & Escape handling, `tabular-nums`. |
| **Auth Feature** | `src/features/auth/AuthPage.tsx`, `RoleToggle.tsx`, `TierSelector.tsx` | Split-card desktop layout (`/auth`, `/login` alias), Role Toggle (`Customer | Manager`), `Login | Sign Up` tabs, Customer Tier selector, inline validation, 1-click Demo strip, Reset Demo notice banner. |
| **Customer Flow (Shared)** | `src/features/customer/MenuPage.tsx`, `CartPage.tsx`, `CheckoutPage.tsx`, `PaymentPage.tsx`, `MyOrdersPage.tsx`, `CheckoutStepper.tsx`, `VipPriorityBanner.tsx`, `ProductCard.tsx`, `FloatingCartPill.tsx`, `OrderStatusCard.tsx` | Single shared component tree for `NORMAL` and `VIP` (`VIP --EXTEND--> Customer`), varying only by tier badge, priority banner, VIP left stripe, and `customerTier` order payload. |
| **Manager Workspace** | `src/features/manager/BotDashboardPage.tsx`, `KpiStrip.tsx`, `FleetControlBar.tsx`, `BotBay.tsx`, `BotStationCard.tsx`, `PendingCompleteColumns.tsx`, `EventLogPanel.tsx`, `OrderDashboardPage.tsx`, `OrderFilterToolbar.tsx`, `OrderTable.tsx`, `RejectOrderPopover.tsx` | KPI strip, `- Bot` / `0..20` numeric input + `Apply` / `+ Bot` / `New Normal Order` / `New VIP Order` / `Reset Demo`, pure 2D responsive Bot Bay (`1/2/4` cols, `0..20` bots), side-by-side `PENDING`/`COMPLETE`, collapsible monospace `HH:MM:SS` Event Log, Order Dashboard with Date/Status/Tier filters, `<640px` stacked cards, inline confirm popover for queued reject, and `alertdialog` for cooking reject. |
| **Routing & Entry** | `src/routes/AppRouter.tsx`, `src/App.tsx`, `src/main.tsx` | `BrowserRouter` with auth, role, and non-empty cart step guards plus cross-tab `Reset Demo` navigation observer. |

---

## Automated Verification & Test Coverage

### Unit & Service Tests (`npx vitest run`)
- **`src/engine/__tests__/orderEngine.test.ts` (9 tests — PASS)**:
  - Scenario 1: Normal order creation in `PENDING` with strictly monotonic `orderNumber`s.
  - Scenario 2: VIP cut-queue ahead of Normal, FIFO behind existing VIP (`#3 -> #4 -> #1 -> #2`), exact 10s completion.
  - Scenario 3: Concurrent multi-bot dispatch (`setBotCount(2)`), no-op `reconcile` before `t=10s`, ascending `bot.id` tie-break (`Bot #1` claims `#3`, `Bot #2` goes `IDLE`).
  - Scenario 4: Newest-bot (`Bot #2`) destruction rollback returning `Normal #2` behind `VIP #4` and ahead of `Normal #3`, unaffected `Bot #1`, fresh 10s cook when later picked up.
  - Chronological catch-up `reconcile` jumping forward 35s with exact `completedAt` timestamps on orders and completion logs, plus strict idempotency on repeat calls.
  - `0..MAX_BOTS` (`20`) clamping across `addBot`, `removeBot`, `setBotCount`, and non-finite input safety.
  - Scenario 5: Manager `CANCELLED` rejection on queued `PENDING`, actively cooking `PENDING` (immediate re-dispatch / `IDLE`), and guards on terminal `COMPLETE`/`CANCELLED`.
  - Bounded `100`-entry event log ring buffer and clean `resetWorldState`.
  - Selectors, KPIs, multi-filter combinations (`ALL`, `LAST_15M`, `TODAY`, `CUSTOM`, `Status`, `Tier`, `Sort`), and `RM XX.XX` / `HH:MM:SS` / `10.0s` formatters.
  - `verifyStateInvariants()` asserted after every complex transition.
- **`src/services/__tests__/services.test.ts` (5 tests — PASS)**:
  - Demo logins, signup, role mismatch error, duplicate email error, logout.
  - `menuApi` listing and category/search filters.
  - Concurrent `Promise.all` order placement producing strictly unique monotonic `orderNumber`s, mock payment ref generation, bot lifecycle, cancellation, and timed reconciliation.
  - `resetDemo` clearing orders, bots, logs, counters, and non-seeded accounts while retaining seeded demo accounts and firing reset listeners.
  - `window.storage` event fallback propagation across sibling tabs (fixed a pre-handoff bug where `readWorldState()` updated `lastObservedVersion` prior to comparing against the previous version inside `handleStorageEvent`).

### Command Outputs
- `npx tsc --noEmit` — **Exit 0 (0 errors)**
- `npx vitest run` — **Exit 0 (2 test files passed, 14/14 tests passed)**
- `npm run build` (`tsc -b && vite build`) — **Exit 0 (`dist/index.html` 0.77 kB, `dist/assets/index-iQ_Z6m9E.css` 42.52 kB, `dist/assets/index-DasO8XIv.js` 306.59 kB)**
- Static scans:
  - Zero `any` type annotations in `src/`.
  - Zero hardcoded hex color values in runtime `.tsx` components (only 1 hex string in a JSDoc comment in `src/components/ProgressBar.tsx` and 1 non-color order label test assertion).
  - Zero Three.js / React Three Fiber / WebGL dependencies.
  - `scripts/` and `.github/workflows/backend-verify-result.yaml` untouched.

---

## Known Notes / Deferred Items for QA & Testing

- Live dual-tab browser E2E testing across Customer (`NORMAL` & `VIP`) and Manager views at desktop/mobile viewports should be performed in QA/Testing stages.
- `npm install` surfaced a standard npm warning regarding `esbuild` install scripts and indirect dev dependencies; build and tests executed cleanly.

---

## QA Fix Loop 1 (Resolving `docs/cycles/qa-report.md` `CHANGES_REQUESTED`)

### Fixed Defects
- **`[P1]` `DEF-001` (Keyboard A11y / Dialog Focus Management)**:
  - `src/components/ConfirmDialog.tsx`: Stored `onCancel` in `onCancelRef` and changed the focus/keydown `useEffect` dependency array from `[open, onCancel]` to `[open]` so `100ms` bot-cooking ticks no longer steal focus back to `Cancel` / `Keep Cooking` or overwrite `previousFocusRef`.
  - `src/features/manager/RejectOrderPopover.tsx`: Stored `onCancel` in `onCancelRef` and changed the focus/keydown `useEffect` dependency array from `[onCancel]` to `[]`.
  - `src/features/manager/BotDashboardPage.tsx` & `src/features/manager/OrderDashboardPage.tsx`: Stabilized `onCancel` handlers with `useCallback`.
- **`[P2]` `DEF-002` (Event Log Auto-Scroll)**:
  - `src/features/manager/EventLogPanel.tsx`: Changed the auto-scroll `useEffect` dependency from `[entries.length, expanded]` to `[latestEntryId, expanded]` (`entries[entries.length - 1]?.id`) so auto-scroll keeps working after the 100-entry ring buffer saturates.
- **`[P3]` Low-Risk Hygiene**:
  - `DEF-003` (`src/engine/orderEngine.ts`): Changed `appendLog` entry IDs to `v${version}-${timestamp}-${seq}` with per-mutation `logCounter` starting at `0`, guaranteeing uniqueness across large catch-up batches.
  - `DEF-006` (`src/features/customer/PaymentPage.tsx`): Called `navigate('/orders', { replace: true })` before `clearCart()`.
  - `DEF-008` (`src/features/auth/AuthPage.tsx`, `src/features/customer/PaymentPage.tsx`): Switched `<Loader2>` spinners to `motion-safe:animate-spin`.
  - `DEF-009` (`src/engine/__tests__/orderEngine.test.ts`): Added test verifying ring-buffer log ID uniqueness across 125 events and a new test covering bulk LIFO scale-down (`4 -> 1`) + staggered multi-bot catch-up `reconcile` (`Bot #1` at `10s`/`20s`, `Bot #5` at `15s`/`25s`).

### Remaining Deferred `P3` Notes
- `DEF-004` (type/constant re-export layering), `DEF-005` (`getNow()` inside Web Lock / signup), and `DEF-007` (secondary Manager/empty-cart Reset Demo toast copy) left untouched to keep diff minimal.

### Updated Verification Outputs
- `npx tsc --noEmit` — **Exit 0 (0 errors)**
- `npx vitest run` — **Exit 0 (`2 passed (2)`, `15 passed (15)` — `orderEngine.test.ts` 10/10, `services.test.ts` 5/5)**
- `npm run build` (`tsc -b && vite build`) — **Exit 0 (`dist/index.html` 0.77 kB, `dist/assets/index-BrCzxoZb.css` 42.58 kB, `dist/assets/index-B6KAUmvm.js` 306.79 kB)**
