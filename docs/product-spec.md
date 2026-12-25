# Product & Flow Specification

Single source of truth for scope boundaries, canonical TypeScript data models, screen flows, cross-tab synchronization, acceptance scenarios, and README requirement traceability. Repo-wide engineering invariants live in `AGENTS.md`; visual tokens and component styling live in `DESIGN.md`.

---

## 1. Scope: Core (README) vs. Extensions

To honor `README.md`'s guidance ("do not over engineer it") while delivering a polished multi-role prototype, features are explicitly split into **Core** and **Extensions**:

| Tier | Capabilities | Source |
| :--- | :--- | :--- |
| **Core (Mandatory)** | `New Normal Order` & `New VIP Order` creation, unique monotonic order numbers, VIP cut-queue + FIFO ordering, `PENDING` & `COMPLETE` areas, `+ Bot` / `- Bot` (LIFO newest-first destruction + rollback to original queue position), exact 10s processing per order, `IDLE` transitions, live `HH:MM:SS` event log, clean Vite + React 2D UI, Vitest unit suite, public deployment, `SOLUTION.md`. | `README.md`, `scripts/result.txt` |
| **Extensions (Included)** | Shared mock Login/Signup with role-separated views (`Customer`, `VIP Customer`, `Manager`), Customer `Menu -> Cart -> Checkout -> Mock Payment -> My Orders` flow, Manager `Order Dashboard` multi-filter toolbar (Date/Time, Status, Tier), Manager `CANCELLED` order rejection, cross-tab live sync + `Reset Demo`. | Product polish & demo ergonomics |

---

## 2. Assumptions & Glossary

Explicit mapping between `README.md` / `scripts/result.txt` terminology and this frontend application:

| README / `scripts/result.txt` Term | Frontend Canonical Representation | Rationale |
| :--- | :--- | :--- |
| `PENDING` area & `PROCESSING` status | `order.status === 'PENDING'` (derived UI sub-states: **Queued** when `assignedBotId === null`, **Cooking** when `assignedBotId !== null`) | Per `README.md` ("flow into PENDING area… after 10s move to COMPLETE area"), an in-progress order remains in `PENDING` until completion; UI shows a `Cooking` badge and bot assignment for clarity. |
| `COMPLETE` area | `order.status === 'COMPLETE'` | Terminal state recorded with `completedAt`. |
| Bot `ACTIVE` / `PROCESSING` / `IDLE` | `bot.status: 'COOKING' | 'IDLE'` | Concise 2-state model; `COOKING` implies `currentOrderId !== null` and `startedAt !== null`. |
| *(Extension)* Manager Rejection | `order.status === 'CANCELLED'` | Terminal state outside core `README.md`; only allowed from `PENDING`. |
| "No data persistence is needed" | In-memory engine; `localStorage` + `BroadcastChannel` used strictly as cross-tab sync transport | Enables live side-by-side Customer & Manager tabs; `Reset Demo` resets all state on demand. |

---

## 3. Canonical TypeScript Data Model

All modules (`src/engine/`, `src/mocks/`, `src/services/`, `src/store/`, UI views) MUST use these canonical types and constants:

```ts
export const COOK_DURATION_MS = 10_000;
export const MAX_BOTS = 20;

export type CustomerTier = 'NORMAL' | 'VIP';
export type OrderStatus = 'PENDING' | 'COMPLETE' | 'CANCELLED';
export type BotStatus = 'IDLE' | 'COOKING';
export type UserRole = 'CUSTOMER' | 'MANAGER';

export interface OrderItem {
  id: string;
  name: string;
  unitPrice: number; // RM
  quantity: number;
}

export interface Order {
  orderNumber: number; // strictly increasing: 1, 2, 3, ...
  customerId: string;
  customerName: string;
  customerTier: CustomerTier;
  items: OrderItem[];
  totalAmount: number;
  notes?: string;
  status: OrderStatus;
  assignedBotId: number | null; // non-null iff status === 'PENDING' and currently cooking
  createdAt: number; // epoch ms
  completedAt: number | null; // exact bot.startedAt + bot.durationMs when COMPLETE
  cancelledAt: number | null; // epoch ms when CANCELLED
}

export interface Bot {
  id: number; // strictly increasing: 1, 2, 3, ...
  status: BotStatus;
  currentOrderId: number | null; // equals order.orderNumber when COOKING
  startedAt: number | null; // epoch ms when current order pickup began
  durationMs: number; // COOK_DURATION_MS (10_000)
}

export interface EventLogEntry {
  id: string;
  timestamp: number; // formatted as HH:MM:SS in UI
  message: string; // e.g. "Bot #1 picked up VIP Order #2 - Status: COOKING"
}

export interface WorldState {
  version: number; // incremented on every state mutation
  nextOrderNumber: number; // starts at 1
  nextBotId: number; // starts at 1
  orders: Order[];
  bots: Bot[];
  eventLog: EventLogEntry[]; // bounded ring buffer (e.g. latest 100 entries)
}
```

---

## 4. Mock Data & Mock API Service Contract

All frontend screens MUST interact with backend-like capabilities exclusively through a typed **Mock API Service layer (`src/services/`)** backed by centralized mock fixtures (`src/mocks/`):

- **Mock Fixtures (`src/mocks/`)**:
  - `menu.mock.ts`: Fast-food menu categories, items, `RM` prices, descriptions, and custom SVG visual keys.
  - `accounts.mock.ts`: Seeded demo accounts (`Demo Manager`, `Demo Normal`, `Demo VIP`) with roles and tiers.
  - `payments.mock.ts`: Mock payment methods (`Card •••• 5869`, `E-Wallet`, `DuitNow QR`) and quick-order demo presets.
- **Mock API Services (`src/services/`)**:
  - `authApi`: `login(credentials)`, `signup(payload)`, `loginAsDemo(preset)`, `logout()`, `getCurrentSession()`.
  - `menuApi`: `listMenuItems(filters?)`.
  - `orderApi`: `listOrders(filters?)`, `createOrder(payload)`, `createQuickDemoOrder(tier)`, `processMockPayment(orderDraft, method)`, `cancelOrder(orderNumber)`.
  - `botApi`: `addBot()`, `removeBot()`, `setBotCount(count)`, `reconcileBots(now)`.
  - `systemApi`: `getWorldState()`, `subscribeWorldState(listener)`, `resetDemo()`.
- **Determinism & Latency**: Mock API methods return Promises and may apply a brief configurable delay for realistic UI feedback (e.g., mock payment confirmation), but MUST default to `0ms` in unit tests so Vitest fake timers remain strictly deterministic. Mutations to `WorldState` still execute atomically under the Web Locks sync contract (§7).

---

## 5. Roles & UCD Hierarchy

- **Manager**: Manages cooking bot fleet (`+ Bot`, `- Bot`, numeric count `0..20`), monitors the lightweight 2D Cooking Bot Visualization Bay, triggers quick walk-in demo orders (`New Normal Order`, `New VIP Order`), views `PENDING` and `COMPLETE` areas plus the live `HH:MM:SS` event log, inspects all orders with filters, and rejects/cancels `PENDING` orders.
- **Customer (Base Role)**: Browses menu, manages cart, completes checkout + mock payment, and tracks personal orders.
- **VIP Customer (`VIP Customer --EXTEND--> Customer`)**: Inherits all Customer screens, routes, and components. Extends Customer strictly by:
  - Displaying a VIP membership indicator/badge.
  - Tagging placed orders with `customerTier: 'VIP'` so they enter the VIP priority lane.

---

## 6. Screen Specifications

### 6.1 Shared Login / Signup Screen
- Single shared page with a prominent **Role Toggle** (`Customer` | `Manager`).
- Mode switch between **Login** and **Sign Up**.
- When `Customer` role is active, show a **Customer Tier Selector** (`Normal` | `VIP`).
- **Mock Account Registry**: Seeded with demo accounts and synced in `localStorage` (`feedme_accounts_v1`, cleared by `Reset Demo`) so newly signed-up accounts work across tabs and reloads.
- **1-Click Demo Accounts** for fast interview demos:
  - `Demo Manager` (Store Manager)
  - `Demo Normal` (Normal Customer)
  - `Demo VIP` (VIP Customer)
- Active tab session lives in `sessionStorage` so Tab 1 can run as Customer while Tab 2 runs as Manager simultaneously.

### 6.2 Customer Screens (Normal & VIP Shared)
1. **Order Menu**:
   - Fast-food menu items (burgers, breakfast, sides, drinks) with `RM` price, category, search/category filter, and add-to-cart stepper.
   - Header displays logged-in customer name, tier badge (`NORMAL` or `VIP`), cart count, navigation to `My Orders`, and Logout.
2. **Cart**:
   - Line items with quantity controls, removal, subtotal/tax/total, and `Proceed to Checkout`.
3. **Checkout**:
   - Order summary, customer info & tier confirmation (highlighting VIP priority processing for VIP customers), optional notes, and `Pay Now`.
4. **Mock Payment Gateway**:
   - Simulated payment method selector (`Card •••• 5869`, `E-Wallet`, `DuitNow QR`) + `Confirm & Place Order` with brief processing feedback.
   - On confirmation, appends the order in `PENDING` status (next monotonic `orderNumber`), clears the cart, and navigates to `My Orders`.
5. **My Orders**:
   - Lists all orders created by the logged-in customer, newest first.
   - Shows `#orderNumber`, `HH:MM:SS` placed timestamp, items/total, tier badge, and canonical status:
     - `PENDING` (Queued): Shows `"In Queue · Position #X"`.
     - `PENDING` (Cooking): Shows assigned `Bot #Y` + live `10.0s -> 0.0s` countdown + progress bar.
     - `COMPLETE`: Shows `HH:MM:SS` completion timestamp.
     - `CANCELLED`: Shows rejected/cancelled badge.

### 6.3 Manager Workspace
1. **Cooking Bot Dashboard**:
   - **KPI Bar**: Total Bots (`N / 20`), Cooking Bots, Idle Bots, Pending Orders (`VIP` / `Normal` breakdown), Completed Orders.
   - **Control Bar**:
     - Fleet controls: `- Bot` (disabled at `0`), numeric count input (`0..20`, applying sequential `+ Bot` or LIFO `- Bot` transitions), `+ Bot` (disabled at `20`).
     - Quick-Order Demo Triggers: **`New Normal Order`** and **`New VIP Order`** buttons (creates walk-in demo orders directly from the Manager view so all `README.md` controls are verifiable on one screen as well as via Customer checkout).
     - **`Reset Demo`** button (with brief confirmation) to clear synced orders, bots, event log, and non-seeded accounts.
   - **2D Cooking Bot Visualization Bay (Vite + React + Tailwind + SVG/CSS)**:
     - Clean, responsive grid of animated 2D bot station cards (`0` to `20` bots) with an empty-bay prompt when `0` bots exist.
     - Each bot card displays: `Bot #ID`, animated visual state (`IDLE` standby vs. `COOKING` Normal vs. `COOKING` VIP priority highlight), assigned `Order #` + tier badge, and smooth `10.0s -> 0.0s` countdown bar driven by `bot.startedAt + bot.durationMs - now`.
   - **Live `PENDING` & `COMPLETE` Areas**:
     - Side-by-side `PENDING` queue column (ordered strictly by VIP-first, then `orderNumber`, distinguishing `Cooking` vs. `Queued` items) and `COMPLETE` column (with `HH:MM:SS` completion timestamps), directly mirroring `README.md`.
   - **Live Event Log (`HH:MM:SS`)**:
     - Collapsible/scrollable chronological feed formatted like `scripts/result.txt` (e.g. `[14:32:03] Bot #1 picked up VIP Order #2 - Status: COOKING`).
2. **Order Dashboard**:
   - Full table (responsive cards on mobile) of all orders across all customers.
   - **Filters**:
     - **Date / Time**: Presets (`All`, `Last 15m`, `Today`) + custom range + sort toggle.
     - **Status**: `All` | `PENDING` | `COMPLETE` | `CANCELLED`.
     - **Customer Type**: `All` | `VIP` | `NORMAL`.
   - **Actions**: `Reject` button strictly on `PENDING` rows (omitted/disabled on terminal `COMPLETE` and `CANCELLED` rows).

---

## 7. Cross-Tab Synchronization & Timer Contract

- **Session Isolation**: Current tab's logged-in user is stored in `sessionStorage` (`feedme_session_v1`).
- **Atomic Cross-Tab Writes (Web Locks)**: Every state mutation (order creation, bot scaling, rejection, reconciliation, reset) acquires `navigator.locks.request('feedme-state-lock', ...)` before reading `localStorage` (`feedme_state_v1`), applying the pure engine transition, writing back with `version + 1`, and broadcasting via `BroadcastChannel('feedme-order-controller')`. If `navigator.locks` is unavailable, fall back to synchronous local execution. This prevents concurrent tabs from allocating duplicate `orderNumber`s or clobbering writes.
- **Fallback Listener**: Listen to `window` `storage` events in addition to `BroadcastChannel` so tabs always converge.
- **Deterministic Catch-Up Reconciliation**:
  - Active tabs run a lightweight tick loop (100ms) for UI countdown rendering and call `reconcile(Date.now())` whenever any cooking bot has `now >= bot.startedAt + bot.durationMs`.
  - Inside `reconcile(now)`, find the earliest due completion (`min(bot.startedAt + bot.durationMs) <= now`, tie-breaking by ascending `bot.id`), mark that order `COMPLETE` with `completedAt = bot.startedAt + bot.durationMs`, immediately dispatch that bot to the next unassigned `PENDING` order with `startedAt = completedAt` (or set `IDLE`), and repeat until no bot is overdue.
  - When multiple bots are `IDLE` and orders are dispatched, bots claim orders in **ascending `bot.id` order**.

---

## 8. End-to-End Acceptance Scenarios

Verify all scenarios before release sign-off:

1. **Normal Order Flow**: Normal customer submits an order via `Menu -> Cart -> Checkout -> Mock Payment` -> appears as `PENDING` in Customer `My Orders`, Manager `PENDING` area, and Manager `Order Dashboard`.
2. **VIP Queue Cut-In**: With 0 bots, create Normal `#1`, Normal `#2`, VIP `#3`, VIP `#4`. Click `+ Bot` -> `Bot #1` processes strictly in order `#3 -> #4 -> #1 -> #2`, each taking exact 10 seconds to move to `COMPLETE`.
3. **Concurrent Multi-Bot Dispatch & Tie-Break**: With 3 pending orders (`#1`, `#2`, `#3`), set bot count to `2` simultaneously -> `Bot #1` claims `#1` and `Bot #2` claims `#2` atomically with zero overlap while `#3` stays queued. Repeated `dispatch`/`reconcile` calls before `t=10s` are no-ops. At `t=10s`, both finish simultaneously; by ascending `bot.id` tie-break, `Bot #1` claims `#3` (starting at `t=10s`) and `Bot #2` becomes `IDLE`.
4. **Newest Bot Destruction Rollback**:
   - `t=0s`: Create VIP `#1` and Normal `#2`, and add 2 bots -> `Bot #1` cooks VIP `#1` (`startedAt=0s`), `Bot #2` cooks Normal `#2` (`startedAt=0s`).
   - `t=2s`: Create Normal `#3` and VIP `#4` (queued order: `VIP #4, Normal #3`).
   - `t=4s`: Click `- Bot` -> `Bot #2` (newest) is destroyed immediately; `Normal #2` stops cooking (`assignedBotId = null`) and returns to `PENDING` in its original priority position—**behind `VIP #4` and ahead of `Normal #3`** (queue: `VIP #4 -> Normal #2 -> Normal #3`), while `Bot #1` continues cooking `VIP #1` unaffected.
   - `t=10s`: `Bot #1` completes `VIP #1` and picks up `VIP #4` (not `Normal #2`), then `Normal #2` (fresh 10s), then `Normal #3`.
5. **Manager Rejection (Queued & Cooking)**: Cancelling a queued `PENDING` order transitions it to `CANCELLED` and removes it from dispatch. Cancelling an actively cooking `PENDING` order marks it `CANCELLED` and immediately dispatches the freed bot to the next unassigned `PENDING` order (or `IDLE`).
6. **Order Filtering & Reset Demo**: Manager filters by Date/Time, Status (`PENDING`/`COMPLETE`/`CANCELLED`), and Customer Type (`VIP`/`NORMAL`) individually and combined; clicking `Reset Demo` resets orders, bots, and counters cleanly across tabs.

---

## 9. README Requirement Traceability Matrix

| README Requirement | Spec Section | Unit Test Coverage (`src/engine/`) | Acceptance Scenario |
| :--- | :--- | :--- | :--- |
| 1. `New Normal Order` -> `PENDING` area | §3, §4, §6.2, §6.3 | Creates `NORMAL` order in `PENDING` | Scenario 1 |
| 2. `New VIP Order` -> ahead of Normal, behind existing VIP | §3, §4, §6.2, §6.3 | Priority sort `(tier, orderNumber)` | Scenario 2, 4 |
| 3. Unique, increasing order numbers | §3, §7 | Monotonic `nextOrderNumber` + lock serialization | Scenario 1, 2 |
| 4. `+ Bot` -> picks up `PENDING`, 10s -> `COMPLETE`, picks next | §3, §4, §6.3, §7 | Exact `10_000ms` completion, catch-up reconcile, auto-pickup | Scenario 2, 3 |
| 5. Empty `PENDING` -> Bot becomes `IDLE` until new order | §3, §7 | Transitions to `IDLE`, immediate pickup on new order | Scenario 3, 5 |
| 6. `- Bot` -> destroys newest bot, stops work, returns order to original position | §3, §4, §6.3 | LIFO by `bot.id`, clears `assignedBotId`, preserves queue rank | Scenario 4 |
| 7. In-memory prototype (no persistence needed) | §1, §2, §4, §7 | Pure in-memory engine + Mock API; `Reset Demo` wipes sync transport | Scenario 6 |
