# FeedMe Frontend — Agent Rules & Engineering Standards

This repository implements the **Frontend track** of the FeedMe Software Engineer Take-Home Assignment (automated cooking bot order controller; source of truth in `README.md` and `scripts/`).

## Context Pointers

Read the matching reference before editing that area (each topic has one owner; avoid duplicating rules across docs):

- **Product Spec, Data Model & Traceability** (`docs/product-spec.md`) — Canonical TypeScript types, Core vs. Extensions scope, Assumptions & Glossary, screen specs, cross-tab sync contract, acceptance scenarios, and README traceability matrix.
- **UI/UX Design System** (`DESIGN.md`) — Color tokens, typography, component grammar, accessibility contrast rules, and 2D kitchen visualization styling.
- **Multi-Subagent SDLC Protocol** (`docs/sdlc-subagents.md`) — Role ownership, cycle handoffs, and human verification gate.

## Tech Stack & Scope Boundaries

- **Frontend Stack**: React + TypeScript (strict mode) + Vite + Tailwind CSS.
- **Presentation**: Lightweight, responsive 2D React + Tailwind + SVG/CSS UI across all screens—including the Manager's **Cooking Bot Visualization Bay**. Do **not** add Three.js, React Three Fiber, or WebGL dependencies.
- **Testing**: Vitest (with fake timers) for the core order queue and bot scheduler engine.
- **In-Memory State, Mock API & Cross-Tab Sync**: Core state is in-memory per `README.md` ("no data persistence is needed"). Build no real backend server or database; instead, route all UI data/mutations through a typed **Mock API Service layer (`src/services/`)** backed by mock fixtures (`src/mocks/`) and the pure domain engine (`src/engine/`). `localStorage` + `BroadcastChannel` is used strictly as a cross-tab live-sync transport so Customer and Manager tabs operate side-by-side; provide a **Reset Demo** action to wipe synced state cleanly.
- **Track Isolation & CI Note**: Keep `scripts/` and `.github/workflows/backend-verify-result.yaml` untouched. Always refer to the directory as `scripts/`. Note that `backend-verify-result.yaml` triggers on every PR to `main` and validates `scripts/result.txt`—**never delete or empty `scripts/result.txt`**.
- **Deployment**: Default static host is **Vercel** (include `vercel.json` with SPA rewrite to `/index.html`). The human candidate executes the final public deployment and records the live URL in `SOLUTION.md`.

## Architecture & Separation of Concerns

Separate pure domain logic from React views:

- **Domain Engine (`src/engine/`)**: Framework-agnostic TypeScript modules owning the priority queue, bot scheduler, order numbering, event log, and state transitions. Accept an injectable clock (`now: () => number`) so every rule is deterministic under Vitest fake timers.
- **Mock Data (`src/mocks/`)**: Centralized mock fixtures (menu catalog, seeded demo accounts, mock payment methods, quick-order templates). Never scatter inline mock arrays inside UI components.
- **Mock API Service Layer (`src/services/`)**: Typed async API facade (`authApi`, `menuApi`, `orderApi`, `botApi`, `systemApi`) simulating backend endpoints over `src/mocks/` + `src/engine/` + cross-tab sync (`src/store/`). Supports configurable latency (short realistic delay in UI where helpful, `0ms` in tests) so UI views stay decoupled from storage/engine internals and can swap to a real backend later.
- **Store & Cross-Tab Sync (`src/store/`)**: Thin reactive wrapper that serializes cross-tab mutations with Web Locks (`navigator.locks`, with single-tab fallback), syncs snapshots via `localStorage`, and broadcasts updates over `BroadcastChannel` (`storage` event fallback).
- **UI Views (`src/features/` or `src/pages/`)**:
  - Shared **Auth** screen (mock Login/Signup with Role toggle, Customer tier selector, and 1-click demo accounts).
  - Shared **Customer** flow (`Menu -> Cart -> Checkout -> Mock Payment -> My Orders`). VIP Customer extends Customer (`VIP --EXTEND--> Customer`): reuse identical components and vary only tier badge and queue priority—never duplicate Customer pages for VIP.
  - **Manager** workspace (`Cooking Bot Dashboard` with 2D animated Bot Bay, `PENDING`/`COMPLETE` areas, quick-action demo order buttons, and `HH:MM:SS` event log + `Order Dashboard` with filters and order rejection).

## Non-Negotiable Domain Invariants

Canonical types (`Order`, `Bot`, `WorldState`, `MAX_BOTS = 20`, `COOK_DURATION_MS = 10_000`) live in `docs/product-spec.md`. Every UI action, cross-tab event, and unit test MUST preserve:

1. **Monotonic Order IDs**: `orderNumber` is unique and strictly increasing (`1, 2, 3, ...`). Cross-tab writes MUST be serialized so concurrent tabs never allocate duplicate IDs.
2. **Priority Queue (VIP Cut-Queue + FIFO)**:
   - Unassigned `PENDING` orders are ordered by `(customerTier === 'VIP' ? 0 : 1)` ascending, then `orderNumber` ascending.
   - New `VIP` orders cut ahead of all `Normal` orders and queue behind existing `VIP` orders.
3. **One Bot, One Order, Exact 10 Seconds (Exclusive, Deterministic & Idempotent)**:
   - Strict 1:1 pairing: `bot.currentOrderId === order.orderNumber` iff `order.assignedBotId === bot.id`.
   - Multi-bot dispatch executes atomically in one state transition, assigning free bots in **ascending `bot.id` order** (tie-break rule) and marking `order.assignedBotId` before selecting the next order.
   - Each order takes exact `durationMs = 10_000` ms from `bot.startedAt`. Completions record `completedAt = bot.startedAt + bot.durationMs` (not wall-clock `now`), and chained pickups start at that `completedAt`.
   - `reconcile(now)` is **idempotent** and performs **chronological catch-up**: it processes all overdue completions ordered by `(bot.startedAt + bot.durationMs)` ascending (tie-break by ascending `bot.id`) so background-tab timer throttling never causes drift or skipped steps.
   - Compute UI countdowns from the clock (`Math.max(0, bot.startedAt + bot.durationMs - now)`); never write per-tick countdowns to `localStorage`.
4. **Bot Scaling (`+ Bot` / `- Bot` / Set Count, Clamped `0..MAX_BOTS`)**:
   - Increasing bots creates new bot(s) with monotonically increasing `bot.id` (up to `MAX_BOTS = 20`) and immediately dispatches unassigned `PENDING` orders in priority order (excess bots start `IDLE`).
   - Decreasing bots removes the **newest** bot(s) first (LIFO by `bot.id`), floored at `0`.
   - Destroying a busy bot deletes that bot immediately and clears `order.assignedBotId` on its active order so the order returns to `PENDING` in its **exact original priority/orderNumber position**. When another bot later picks it up, cooking starts fresh for 10 seconds.
5. **Manager Order Rejection (`CANCELLED` — Extension)**:
   - Only `PENDING` orders can transition to `CANCELLED`; `COMPLETE` and `CANCELLED` are terminal.
   - Cancelling a queued `PENDING` order removes it from dispatch immediately.
   - Cancelling an actively cooking `PENDING` order aborts that bot's job, marks the order `CANCELLED`, and immediately dispatches that bot to the next unassigned `PENDING` order (or `IDLE`).

## Engineering & Code Standards

- **Clean & Scoped**: Prefer simple, readable modules and explicit TypeScript discriminated unions. Avoid `any` and unnecessary dependencies.
- **Deterministic State**: Derive queue order, bot counts, and countdowns from canonical state rather than duplicating derived counters.
- **Lifecycle Hygiene**: Clear all intervals/timers and `BroadcastChannel` / `storage` listeners on unmount.

## Verification & Completion Bar

Before marking the project complete, verify every item passes with zero errors:

- [ ] **Typecheck & Build**: `tsc --noEmit` and `npm run build` succeed cleanly.
- [ ] **Unit Tests Pass (`vitest`)**: All invariants and traceability cases in `docs/product-spec.md` §9 pass deterministically under fake timers.
- [ ] **Mock API & Data Layer Verified**: All UI features fetch and mutate data through `src/services/` backed by `src/mocks/` (zero inline mock data in views and zero real network dependencies).
- [ ] **Cross-Tab Live Sync Verified**: Placing an order in a Customer tab appears immediately in a Manager tab with zero duplicate IDs; countdowns stay aligned; `COMPLETE` / `CANCELLED` updates reflect live without refresh; `Reset Demo` clears synced state cleanly.
- [ ] **2D Bot Bay & Event Log Verified**: Manager Cooking Bot Dashboard renders live bot states, `PENDING`/`COMPLETE` areas, smooth `10.0s -> 0.0s` countdowns, and `HH:MM:SS` event logs with zero console errors across rapid `+ Bot` / `- Bot` churn.
- [ ] **Candidate Documentation (`SOLUTION.md`) & Human Testing**: `SOLUTION.md` documents the live URL, local setup, demo script, assumptions, AI usage, and completed human manual testing checklist.
- [ ] **SDLC Sign-Off & Public Deployment**: Single-cycle SDLC reports in `docs/cycles/` (`build-handoff.md`, `qa-report.md`, `test-report.md`) reach `RELEASE_APPROVED` with zero open `P0`/`P1` defects, and the production build is deployed to a publicly accessible URL and smoke-tested end-to-end.
