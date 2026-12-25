# FeedMe Order Controller — Frontend Solution

Automated cooking bot order controller built with **React + TypeScript (strict mode) + Vite + Tailwind CSS v4 + Vitest** for the FeedMe Software Engineer Take-Home Assignment (Frontend track).

- **Live URL**: https://feedme-se-take-home-assignment-xi.vercel.app/auth
- **SPA Hosting Config**: `vercel.json` includes the catch-all rewrite to `/index.html`.
- **Track Isolation**: `scripts/` (including `scripts/result.txt`) and `.github/workflows/backend-verify-result.yaml` are untouched.

---

## 1. Local Setup & Verification

```bash
# Install dependencies
npm install

# Start local dev server (http://localhost:5173)
npm run dev

# Typecheck
npx tsc --noEmit

# Run deterministic unit test suite (Vitest + fake timers)
npx vitest run

# Build production bundle (dist/)
npm run build

# Preview production build locally (http://localhost:4173)
npm run preview
```

---

## 2. Architecture Summary

Pure domain logic, mock data, async service facade, cross-tab sync, and 2D React views are cleanly separated with zero Three.js/WebGL dependencies and zero real backend calls:

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Domain Engine** | `src/engine/` | Pure, framework-agnostic TypeScript (`COOK_DURATION_MS = 10_000`, `MAX_BOTS = 20`) with injectable clock. Owns monotonic `orderNumber`/`bot.id`, VIP-first FIFO priority queue, strict 1:1 bot-order pairing, atomic ascending-`bot.id` dispatch, idempotent chronological catch-up `reconcile(state, now)` stamping `completedAt`, LIFO newest-bot rollback, `0..20` fleet bounds, Manager `CANCELLED` rejection, 100-entry event log ring buffer, and `verifyStateInvariants()`. |
| **Unit Tests** | `src/engine/__tests__/`, `src/services/__tests__/` | Deterministic Vitest tests under fake timers verifying every domain invariant, all 6 acceptance scenarios, multi-step catch-up reconciliation, ring-buffer uniqueness, and Mock API behavior (`0ms` default test latency). |
| **Mock Fixtures** | `src/mocks/` | Centralized `menu.mock.ts`, `accounts.mock.ts`, and `payments.mock.ts` (zero inline mock arrays in UI components). |
| **Mock API Facade** | `src/services/` | Typed async API surface (`authApi`, `menuApi`, `orderApi`, `botApi`, `systemApi`) decoupled from UI views so a real backend can be swapped in later. |
| **Cross-Tab Sync Store** | `src/store/` | Serializes mutations with `navigator.locks.request('feedme-state-lock', ...)` (graceful sync fallback), persists sync snapshot in `localStorage` (`feedme_state_v1`, `feedme_accounts_v1`), keeps auth per-tab in `sessionStorage` (`feedme_session_v1`), broadcasts over `BroadcastChannel('feedme-order-controller')` (`storage` fallback), and performs cross-tab safe `Reset Demo`. Per-tick countdowns are computed from clock delta—never written to `localStorage`. |
| **Shared UI & Assets** | `src/components/`, `src/context/`, `src/routes/` | Semantic Tailwind tokens mapped from `DESIGN.md`, `ConfirmDialog`, `ToastContext`, `CartContext`, `AppRouter`, and 100% original inline SVGs (brand emblem, VIP crown, payment marks, 3 bot station poses, 13 menu illustrations, 4 empty-state SVGs). |
| **Role Features** | `src/features/auth/`, `src/features/customer/`, `src/features/manager/` | Shared Auth (`/auth`, `/login` alias), single shared Customer flow (`VIP --EXTEND--> Customer` across `/menu`, `/cart`, `/checkout`, `/payment`, `/orders`), and Manager workspace (`/manager/bots` 2D Bot Bay + `PENDING`/`COMPLETE` + Event Log; `/manager/orders` multi-filter table & mobile cards). |

---

## 3. Step-by-Step Interviewer Demo Script

1. **Dual-Tab Live Sync Setup**:
   - Open two side-by-side browser tabs to the deployed URL (or `http://localhost:5173`).
   - Tab 1: Click **`Demo Manager`** -> lands on `/manager/bots`. Click **`Reset Demo`** -> **`Reset Everything`** to start clean (`0 / 20` bots).
   - Tab 2: Click **`Demo Normal`** -> lands on `/menu`.
2. **Customer Normal Order Flow (Scenario 1)**:
   - In Tab 2, add `Classic Beef Burger`, open **Cart** -> **Proceed to Checkout** -> **Pay Now** -> choose **`Card •••• 5869`** -> **Confirm & Place Order**.
   - Tab 2 navigates to `/orders` showing `Order #1` (`In Queue · Position #1`). Without reloading, switch to Tab 1 to see `Order #1` appear live with zero duplicate IDs.
   - Click **`+ Bot`** in Tab 1 -> watch `Bot #1` and Tab 2 `My Orders` count down `10.0s -> 0.0s` in sync and transition to `COMPLETE` with an `HH:MM:SS` timestamp.
   - Optional: Log out of Tab 2 and click **`Demo VIP`** to show `VIP --EXTEND--> Customer` reusing identical screens with the VIP badge and priority banner.
3. **VIP Queue Cut-In (Scenario 2)**:
   - In Tab 1 (`Reset Demo` first), at `0` bots click **`New Normal Order`** (`#1`), **`New Normal Order`** (`#2`), **`New VIP Order`** (`#3`), **`New VIP Order`** (`#4`).
   - Point out the `PENDING` queue order: **`#3 -> #4 -> #1 -> #2`**.
   - Click **`+ Bot`** -> `Bot #1` processes `#3` -> `#4` -> `#1` -> `#2`, each taking exact `10.0s`.
4. **Concurrent Multi-Bot Dispatch & Tie-Break (Scenario 3)**:
   - `Reset Demo`, add 3 Normal orders (`#1`, `#2`, `#3`) at `0` bots, set numeric bot count to **`2`** and click **`Apply`**.
   - Observe `Bot #1` cooking `#1` and `Bot #2` cooking `#2` concurrently while `#3` stays queued. At `10.0s`, both complete and **`Bot #1`** claims `#3` (ascending `bot.id` tie-break) while **`Bot #2`** becomes `IDLE`.
5. **Newest Bot Destruction Rollback (Scenario 4)**:
   - `Reset Demo`, create **`VIP #1`** and **`Normal #2`**, add **`2`** bots (`Bot #1` cooks `VIP #1`, `Bot #2` cooks `Normal #2`).
   - Immediately create **`Normal #3`** and **`VIP #4`**, then click **`- Bot`**.
   - Show that `Bot #2` (newest) is destroyed, `Bot #1` keeps cooking `VIP #1`, and **`Normal #2`** returns to `PENDING` **behind `VIP #4` and ahead of `Normal #3`** (`VIP #4 -> Normal #2 -> Normal #3`). When picked up later, cooking starts fresh for `10.0s`.
6. **Manager Order Rejection & Filters (Scenarios 5 & 6)**:
   - Navigate to **`Orders`** (`/manager/orders`). Demonstrate **Status**, **Customer Type**, and **Date/Time** filters (plus **Clear Filters**).
   - Reject a queued `PENDING` order via the inline popover; reject an actively cooking `PENDING` order via the confirmation dialog and show `Bot #1` immediately dispatching the next queued order. Note that `COMPLETE` and `CANCELLED` rows have no `Reject` button.
7. **Fleet Bounds & `Reset Demo`**:
   - On `/manager/bots`, scale up to `20` (confirm `+ Bot` disables and `25` clamps to `20`) and inspect the live monospace `[HH:MM:SS]` **Event Log** (collapse/expand).
   - Click **`Reset Demo`** -> confirm both Manager and Customer tabs reset cleanly without crashing.

---

## 4. Key Assumptions & README Traceability

- **Terminology Mapping**: `PENDING` covers both queued and in-progress orders per `README.md`, with derived UI sub-states (**Queued** when `assignedBotId === null`, **Cooking** when `assignedBotId !== null`). `COMPLETE` and `CANCELLED` (extension) are terminal.
- **In-Memory Prototype**: Core state runs in-memory inside `src/engine/`. `localStorage` + `BroadcastChannel` + Web Locks act strictly as cross-tab sync transport for dual-tab demos; `Reset Demo` clears everything.
- **Extensions Included**: Shared mock Auth (`/auth`), full Customer checkout flow, Manager `Order Dashboard` multi-filter toolbar, Manager `CANCELLED` rejection, cross-tab live sync, and `Reset Demo`.

| README Requirement | Implemented & Verified |
| :--- | :--- |
| `New Normal Order` -> `PENDING` area | Customer checkout + Manager quick trigger; Scenario 1 & unit tests |
| `New VIP Order` -> ahead of Normal, behind existing VIP | Priority sort `(tier, orderNumber)`; Scenarios 2 & 4 + unit tests |
| Unique, increasing order numbers | Monotonic `nextOrderNumber` under Web Locks; cross-tab & unit tests |
| `+ Bot` -> 10s processing -> `COMPLETE` -> next order | Exact `10_000ms` duration, chronological catch-up `reconcile`; Scenarios 2 & 3 |
| Empty `PENDING` -> bot becomes `IDLE` | Verified in Scenario 3 (`Bot #2` goes `IDLE`) & unit tests |
| `- Bot` -> destroy newest bot, return order to original position | LIFO by `bot.id`, preserves queue rank, fresh 10s; Scenario 4 & unit tests |
| In-memory prototype (no DB required) | Pure engine + Mock API facade + `Reset Demo`; Scenario 6 |

---

## 5. AI Usage & SDLC Notes

Built using a single-cycle multi-subagent workflow documented in `docs/sdlc-subagents.md`:

- **Product Designer (UX/UI)**: [docs/ux-ui-spec.md](docs/ux-ui-spec.md)
- **Frontend Developer**: [docs/cycles/build-handoff.md](docs/cycles/build-handoff.md)
- **QA Engineer**: [docs/cycles/qa-report.md](docs/cycles/qa-report.md) (`APPROVED` after fixing `DEF-001` `P1` dialog focus trap and `DEF-002` `P2` event-log auto-scroll, plus low-risk `P3` hygiene items)
- **Tester**: [docs/cycles/test-report.md](docs/cycles/test-report.md) (`RELEASE_APPROVED` across all 6 acceptance scenarios, live dual-tab sync, `DEF-001` keyboard focus check, `0..20` bot churn, desktop/mobile responsiveness, and `0` console errors)

Non-blocking `P3` follow-ups logged in QA/Test reports (no release blockers):
- `DEF-004`: Re-export `DemoAccountPreset` / `TAX_RATE` through `src/services/` instead of direct `src/mocks/` type/constant imports.
- `DEF-005`: Minor clock-read timing hygiene in `authApi.ts` / `botApi.ts` / `orderApi.ts`.
- `DEF-007`: Cross-tab reset toast copy polish in `src/routes/AppRouter.tsx`.
- `UI-001`: On narrow mobile viewports (`390×844`), rapidly stacking 3 bottom toasts briefly overlaps the `Reset Demo` button until auto-dismiss.

---

## 6. Candidate Manual Testing & Deployment Checklist

Complete these human verification steps before final submission:

- [ ] Run `npm install`, `npx tsc --noEmit`, `npx vitest run`, and `npm run build` locally on your machine.
- [ ] Perform your own interactive manual walkthrough (Scenarios 1–6 above) in your desktop browser and mobile viewport.
- [ ] Test live dual-tab sync (Customer tab + Manager tab) including order creation, live `10.0s` countdowns, completion, and `Reset Demo`.
- [ ] Verify keyboard navigation (`Tab`, `Enter`, `Escape`) on dialogs, buttons, filters, and forms.
- [x] Deploy the repository to **Vercel** (auto-detected Vite build; `vercel.json` handles SPA routing) and paste the live URL at the top of this file.
- [ ] Smoke-test the live public URL end-to-end (including direct deep-link refresh on `/manager/bots` and `/manager/orders`).
- [ ] Confirm `scripts/result.txt` and `.github/workflows/backend-verify-result.yaml` remain untouched before opening/updating the PR.
