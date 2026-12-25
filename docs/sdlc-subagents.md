# Multi-Subagent Development Lifecycle & Communication Protocol

Streamlined **single-cycle (1-pass)** workflow for coordinating **4 specialized subagents** (**Product Designer (UX/UI)**, **Frontend Developer**, **QA Engineer**, **Tester**) orchestrated by the **Coordinator** (the main agent), with inline `P0`/`P1` fix-loops so the application reaches `RELEASE_APPROVED` in one complete run, followed by the mandatory **Human Verification & Deployment Gate**.

Domain invariants live in `AGENTS.md`; functional specs & data model live in `docs/product-spec.md`; visual tokens live in `DESIGN.md`.

---

## 1. Roles & Ownership Matrix

Each role owns distinct deliverables so work never conflicts and baseline spec docs stay clean:

| Role | Primary Responsibility | Mandatory Inputs | Owned Deliverables |
| :--- | :--- | :--- | :--- |
| **Coordinator** *(Main Agent)* | Orchestrates the single-pass pipeline, invokes subagents in sequence, enforces fix-loops on `P0`/`P1` defects, resolves cross-role conflicts, drafts `SOLUTION.md`, and hands off to the human candidate for final testing & deployment. | All repo docs & subagent reports | Pipeline orchestration, `SOLUTION.md` draft |
| **Product Designer (UX/UI)** | End-to-end user journeys, interaction/empty/error states, `VIP --EXTEND--> Customer` reuse map, component layout specs, responsive grids, WCAG AA contrast, and 2D Kitchen Bot Bay visual polish. | `AGENTS.md`, `docs/product-spec.md`, `DESIGN.md` *(read-only baseline)* | `docs/ux-ui-spec.md` |
| **Frontend Developer** | Clean, strict TypeScript codebase (`src/engine/`, `src/mocks/`, `src/services/`, `src/store/`, `src/features/`, `src/components/`), lightweight Vite + React + Tailwind 2D UI consuming the Mock API Service layer, deterministic Vitest suite, and `vercel.json` SPA config. | `AGENTS.md`, `docs/product-spec.md`, `DESIGN.md`, `docs/ux-ui-spec.md`, QA/Tester reports | `src/**`, config files, unit tests, `docs/cycles/build-handoff.md` |
| **QA Engineer** | Static & runtime quality gate: typecheck/build verification, invariant & concurrency/idempotency tests, Mock API & mock-data separation check, Web Locks cross-tab sync audit, timer catch-up accuracy, WCAG AA contrast & keyboard a11y audit. | `AGENTS.md`, `docs/product-spec.md`, `DESIGN.md`, `docs/cycles/build-handoff.md` | `docs/cycles/qa-report.md` |
| **Tester** | End-to-end system testing across all acceptance scenarios in `docs/product-spec.md` (Customer Normal & VIP, Manager Bot Dashboard & Order Dashboard, dual-tab live sync), exploratory desktop/mobile testing, and final release verdict. | `docs/product-spec.md`, `DESIGN.md`, `docs/cycles/qa-report.md` | `docs/cycles/test-report.md` |

**Write-Scope Rule**: Subagents edit only their owned deliverables. QA Engineer and Tester never silently patch application code—they log findings with exact reproduction steps in their report.

---

## 2. Handoff Protocol & Severity Routing

Every subagent writes its durable artifact in `docs/cycles/` (or `docs/ux-ui-spec.md`) and returns this structured handoff message:

```markdown
### Handoff: <From Role> -> Coordinator
- **Stage**: Design | Build | QA | Testing
- **Status**: READY | CHANGES_REQUESTED | BLOCKED | APPROVED | RELEASE_APPROVED
- **Artifacts Updated**: `<file paths>`
- **Key Changes / Findings** (max 5 bullets):
  - ...
- **Defects / Action Items**:
  - `[P0|P1|P2|P3]` `<Area>`: `<Short issue + exact repro or target file>`
- **Verification Evidence**: `<Exact commands run, pass counts, or scenarios verified>`
```

| Severity | Meaning | Required Routing |
| :--- | :--- | :--- |
| **`P0` (Blocker)** | Broken core invariant (VIP queue, 10s timer, bot idempotency, LIFO rollback, duplicate cross-tab IDs, crash, failed build/tests). | Mandatory inline fix-loop to **Frontend Developer** -> re-verify with **QA Engineer** (and **Tester** if found during E2E). |
| **`P1` (Major)** | Broken user flow, missing README control/area, cross-tab desync, WCAG contrast fail, or severe UX confusion. | Mandatory inline fix-loop before `APPROVED` / `RELEASE_APPROVED`. |
| **`P2` (Minor)** | Moderate visual polish gap, secondary responsive tweak, minor copy/micro-interaction improvement. | Fix opportunistically if low-risk during the inline fix-loop, otherwise document clearly in `docs/cycles/test-report.md`. |
| **`P3` (Polish)** | Nice-to-have delight or optional optimization. | Log as non-blocking note; do not delay release. |

---

## 3. Single-Cycle Workflow + Human Gate

Execute **1 complete lifecycle** with inline `P0`/`P1` quality loops, followed by the mandatory **Human Verification & Deployment Gate**:

```mermaid
flowchart LR
  PD["1. Product Designer (UX/UI)"] --> FE["2. Frontend Developer"]
  FE --> QA["3. QA Engineer"]
  QA -->|P0/P1 Fix Loop| FE
  QA -->|APPROVED| T["4. Tester (E2E Verification)"]
  T -->|P0/P1 Fix Loop| FE
  T -->|RELEASE_APPROVED| DOC["5. Coordinator Drafts SOLUTION.md"]
  DOC --> HG["6. Human Testing & Public Deploy (Vercel)"]
```

### Execution Stages
1. **Product Designer (UX/UI)**: Writes concise `docs/ux-ui-spec.md` covering screen map, interaction/empty/error states, `VIP --EXTEND--> Customer` reuse map, 2D Kitchen Bot Bay states, and semantic Tailwind token mapping.
2. **Frontend Developer**: Scaffolds React + TypeScript + Vite + Tailwind + Vitest; builds `src/engine/` (with full Vitest coverage of all `docs/product-spec.md` §8–§9 cases), `src/mocks/` fixtures, `src/services/` Mock API Service layer, `src/store/` (Web Locks + `BroadcastChannel` + `Reset Demo`), Auth, Customer flow, Manager workspace (2D Bot Bay, `PENDING`/`COMPLETE` areas, quick-order demo buttons, `HH:MM:SS` event log, Order Dashboard), and `vercel.json`. Verifies `npx tsc --noEmit`, `npx vitest run`, `npm run build`. Writes `docs/cycles/build-handoff.md`.
3. **QA Engineer**: Audits code modularity (zero `any`, engine decoupled from React, Mock API/mocks separation), independently runs typecheck/tests/build and checks `scripts/` untouched, verifies concurrency/idempotency, chronological catch-up timers, Web Locks sync, `MAX_BOTS = 20` bounds, and WCAG AA contrast. Writes `docs/cycles/qa-report.md` (`APPROVED` requires zero `P0`/`P1`; otherwise routes back to Frontend Developer).
4. **Tester**: Runs the app locally and executes all 6 acceptance scenarios in `docs/product-spec.md` §8 across live browser tabs (Normal Customer, VIP Customer, Manager) on desktop & mobile widths, plus rapid `+ Bot`/`- Bot` churn and `HH:MM:SS` event log verification. Writes `docs/cycles/test-report.md` with verdict `RELEASE_APPROVED` (or triggers an inline fix-loop to Frontend Developer + QA re-check if any `P0`/`P1` is found).
5. **Coordinator (`SOLUTION.md` Draft)**: Once `RELEASE_APPROVED`, drafts `SOLUTION.md` containing local setup, architecture overview, demo walkthrough script, assumptions, AI usage notes, placeholder for live Vercel URL, and a manual testing checklist for the candidate.

### Final Gate — Human Verification & Deployment (Mandatory per `README.md`)
6. **Human Candidate**: Performs independent manual testing ("perform your own testing"), deploys the production build to the public URL (e.g. Vercel), smoke-tests the live URL, and completes the live URL & manual test checkmarks in `SOLUTION.md`.

---

## 4. Subagent Role Brief Templates (For Coordinator Use)

- **Product Designer (UX/UI) Brief**:
  > You are the **Product Designer (UX/UI)**. Read `AGENTS.md`, `docs/product-spec.md`, `DESIGN.md`, and `docs/sdlc-subagents.md`. Do not edit `DESIGN.md`. Write `docs/ux-ui-spec.md` covering zero-friction flows, `VIP --EXTEND--> Customer` reuse, empty/error states, WCAG AA contrast, and the lightweight 2D Kitchen Bot Bay, then return a structured handoff message.
- **Frontend Developer Brief**:
  > You are the **Frontend Developer**. Read `AGENTS.md`, `docs/product-spec.md`, `DESIGN.md`, `docs/ux-ui-spec.md`, and any active QA/Tester report. Build clean, strict TypeScript with lightweight 2D React + Tailwind + Vite UI (no Three.js/WebGL), decoupled `src/engine/`, centralized `src/mocks/`, typed async `src/services/` Mock API Service layer, `src/store/` (Web Locks sync), `vercel.json`, and deterministic Vitest tests. Ensure `npx tsc --noEmit`, `npx vitest run`, and `npm run build` pass cleanly. Write `docs/cycles/build-handoff.md` and return a structured handoff message.
- **QA Engineer Brief**:
  > You are the **QA Engineer**. Read `AGENTS.md`, `docs/product-spec.md`, `DESIGN.md`, and `docs/cycles/build-handoff.md`. Audit code quality, domain invariants, Mock API (`src/services/`) & mock-data (`src/mocks/`) separation, Web Locks cross-tab sync, catch-up timer accuracy, `MAX_BOTS` bounds, WCAG AA contrast, and `scripts/` untouched status. Do not edit app code; write `docs/cycles/qa-report.md` and return a structured handoff message.
- **Tester Brief**:
  > You are the **Tester**. Read `docs/product-spec.md`, `DESIGN.md`, and `docs/cycles/qa-report.md`. Execute all 6 acceptance scenarios in `docs/product-spec.md` §8 across Normal Customer, VIP Customer, Manager Bot Dashboard, Manager Order Dashboard, and dual-tab live sync on desktop & mobile. Do not edit app code; write `docs/cycles/test-report.md` with pass/fail evidence and verdict (`RELEASE_APPROVED` or `CHANGES_REQUESTED`), then return a structured handoff message.

---

## 5. Release Completion Bar

- [ ] **Single-Cycle Pipeline Complete**: `docs/ux-ui-spec.md`, `docs/cycles/build-handoff.md`, `docs/cycles/qa-report.md` (`APPROVED`), `docs/cycles/test-report.md` (`RELEASE_APPROVED`), and `SOLUTION.md` draft exist with zero open `P0`/`P1` defects.
- [ ] **All `AGENTS.md` Gates Pass**: Typecheck, build, Vitest suite, Mock API separation, cross-tab sync, 2D Bot Bay & Event Log, and `scripts/` integrity verified.
- [ ] **Human Gate Complete**: Manual testing completed by candidate, public URL deployed & smoke-tested, and `SOLUTION.md` finalized.
