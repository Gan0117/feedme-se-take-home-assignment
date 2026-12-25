# E2E Test Report — FeedMe Frontend Order Controller

- **Role**: Tester
- **Cycle**: 1 (Pass A + Pass B Live Browser Verification)
- **Date**: 2026-12-25
- **Target URL**: `http://localhost:4173` (`npm run preview -- --port 4173 --strictPort`)
- **Verdict**: **`RELEASE_APPROVED`** *(0 open `P0`, 0 open `P1`, 0 open `P2`, 1 new `P3` polish observation + 3 deferred QA `P3` notes)*

---

## 1. Execution Context & Host-Verified Facts (`BROWSER_HOST_FACTS`)

Because the Tester subagent context did not expose the built-in `browser` subagent (`ENV-001`), the **Coordinator** started the production preview server (`npm run preview -- --port 4173 --strictPort`) and executed two live browser E2E passes directly via the built-in `browser` subagent (`6e0d8a3e-ae91-4611-9c50-9525638577c2`, `Model: "flash"`). Both passes ran strictly against `http://localhost:4173` with zero blocked origins and zero console errors.

| Run | Subagent ID | `visited_origins` | `blocked_origins` | Host-Verified Screenshot |
| :--- | :--- | :--- | :--- | :--- |
| **Pass A** | `6e0d8a3e-ae91-4611-9c50-9525638577c2` | `http://localhost:4173` | `none` | [final_step_28.png](file:///C:/Users/ganru/.gemini/antigravity/brain/fbb61789-0a40-4fcb-b8ac-6214442ca77d/browser_evidence/6e0d8a3e-ae91-4611-9c50-9525638577c2/final_step_28.png) |
| **Pass B** | `6e0d8a3e-ae91-4611-9c50-9525638577c2` | `http://localhost:4173` | `none` | [final_step_59.png](file:///C:/Users/ganru/.gemini/antigravity/brain/fbb61789-0a40-4fcb-b8ac-6214442ca77d/browser_evidence/6e0d8a3e-ae91-4611-9c50-9525638577c2/final_step_59.png) |

### Tester Independent Visual Inspection of Host-Verified Screenshots
- **`final_step_28.png` (Scenario 4 live state on `/manager/bots`)**: Confirms white top nav (`FeedMe Kitchen` custom red-tile cloche SVG, `Bot Bay` active underline, `Orders`, green `Synced` pill, `Demo Manager`, `Logout`), KPI cards (`PENDING ORDERS: 4` with `2 VIP · 2 Normal`, `COMPLETED: 0`), single-row control bar (`- Bot`, `1`, `Apply`, `+ Bot`, `New Normal Order`, obsidian-gold `New VIP Order`, red-outlined `Reset Demo`), dual-tone gold/crimson `Cooking Bot Bay 1` ribbon, warm-cream bay backdrop, `Bot #1` VIP station card (`Order #1`, `8.7s` `tabular-nums`, amber-gold progress bar, `COOKING · Priority Lane`, custom SVG crown bot with steam wisps), and `PENDING 4` ribbon below. Zero white-on-yellow text, zero broken images, zero raw OS emojis.
- **`final_step_59.png` (`390×844` mobile `/manager/bots`)**: Confirms crisp mobile typography (`Cooking Bot Dashboard`), 2-column KPI grid (`TOTAL BOTS: 1 / 20`, `COOKING: 1`, `IDLE BOTS: 0`, `PENDING ORDERS: 2` / `1 VIP · 1 Normal`, `COMPLETED: 0`), wrapped fleet/order buttons with legible contrast, and zero horizontal overflow. Note: 3 stacked bottom toasts (`Demo state reset`, `Created Normal Order #1`, `Created VIP Order #2`) temporarily overlap the `Reset Demo` button and `Cooking Bot Bay` ribbon until dismissed (logged as `P3` `UI-001`).

---

## 2. Acceptance Scenario Pass/Fail Matrix

| Test Area | Status | Observed Evidence |
| :--- | :--- | :--- |
| **Visual & Asset Sanity** (Auth + Customer + Manager) | **PASS** | `http://localhost:4173` redirected to `/auth` (HTTP 200). Custom `FeedMe Kitchen` cloche SVG inside red rounded square (`svgCount: 7`, `imgCount: 0` on `/auth`; custom food SVGs on `/menu`; custom 2D bot SVGs on `/manager/bots`). Zero trademarked golden arches, zero broken images, zero raw OS emojis. Bright white/warm-cream/gold/red palette, dark charcoal text on gold CTAs (zero white-on-yellow), `tabular-nums` throughout. Confirmed visually in `final_step_28.png` and `final_step_59.png`. |
| **Scenario 1 — Normal Order Flow & VIP Shared UI** | **PASS** | `Demo Normal` -> `/menu` -> added `Classic Beef Burger` (`RM 12.90`) -> `/cart` (`Subtotal RM 12.90`, `SST (6%) RM 0.77`, `Total RM 13.67`) -> `/checkout` -> `/payment` (`Card •••• 5869`) -> `Confirm & Place Order` -> `/orders`: `Order #1`, `NORMAL`, `"In Queue · Position #1"`, `RM 13.67`, `Placed 10:36:13`. Logged out -> `Demo VIP` -> identical `/menu` layout with obsidian-gold `VIP` badge and warm-cream banner `"VIP Priority Active — your orders jump ahead of the Normal queue."` |
| **Scenario 2 — VIP Queue Cut-In** | **PASS** | After `Reset Demo` (`0 / 20` bots): created Normal `#1` (`10:36:49`), Normal `#2` (`10:36:49`), VIP `#3` (`10:36:50`), VIP `#4` (`10:36:50`). `PENDING` queue ordered strictly `#3` (VIP, Pos `#1`) -> `#4` (VIP, Pos `#2`) -> `#1` (NORMAL, Pos `#3`) -> `#2` (NORMAL, Pos `#4`). Clicked `+ Bot` at `10:36:59` -> `Bot #1` claimed `Order #3` (`9.9s`, `COOKING · Priority Lane`). At `10:37:09`, `#3` moved to `COMPLETE` (`10:37:09`, `RM 24.80`, `Placed 10:36:50`), `Bot #1` immediately picked up `Order #4` (`9.9s`, `COOKING · Priority Lane`), `#1` (`Pos #1`) and `#2` (`Pos #2`) remained queued behind. *(Full `#3 -> #4 -> #1 -> #2` completion sequence also verified in Vitest fake-timer suite per `qa-report.md`.)* |
| **Scenario 3 — Concurrent Multi-Bot Dispatch & Tie-Break** | **PASS** | After `Reset Demo`: created Normal `#1`, `#2` (`10:37:20`), `#3` (`10:37:21`). Set numeric input to `2` + `Apply` at `10:37:21` -> `Bot #1` cooked `#1` and `Bot #2` cooked `#2` concurrently while `#3` stayed queued. At `10:37:31`, `#1` and `#2` moved to `COMPLETE` (`10:37:31`, `RM 19.40`, `Placed 10:37:20`), `Bot #1` claimed `#3` (`9.9s`, `COOKING`, ascending `bot.id` tie-break), and `Bot #2` transitioned to `IDLE` (`IDLE — Ready for next order`). |
| **Scenario 4 — Newest Bot Destruction Rollback** | **PASS** | After `Reset Demo`: created `VIP #1` (`10:37:43`) and `Normal #2` (`10:37:43`), added 2 bots (`Bot #1` cooking `#1` at `9.8s`, `Bot #2` cooking `#2` at `9.9s`). Immediately created `Normal #3` (`10:37:44`) and `VIP #4` (`10:37:44`), then clicked `- Bot` (`10:37:44`). Event log: `[10:37:44] Bot #2 destroyed while COOKING (Normal Order #2 returned to PENDING)`. `Bot #1` continued cooking `VIP #1` (`8.7s`, screenshot `final_step_28.png`). Exact `PENDING` order: `#1` (`VIP`, `Cooking · Bot #1`, `8.7s`), `#4` (`VIP`, `In Queue · Position #1`), `#2` (`NORMAL`, `In Queue · Position #2`), `#3` (`NORMAL`, `In Queue · Position #3`). *(Subsequent `VIP #4 -> Normal #2 -> Normal #3` auto-pickup also verified in Vitest fake-timer suite per `qa-report.md`.)* |
| **Scenario 5 — Manager Rejection (Queued & Cooking) + Live `DEF-001` Focus Check** | **PASS** | **Queued**: Normal `#1` (`10:38:57`, `In Queue · Pos #1`, `RM 19.40`) -> `Reject` -> inline popover (`Confirm rejecting Order #1`) -> `Confirm Reject` -> `CANCELLED · 10:38:58`, `—` in Action column (`0` Reject buttons). **Cooking + `DEF-001`**: Reset Demo, created Normal `#1` and `#2` (`10:39:07`), `+ Bot` (`Bot #1` cooking `#1`). Opened `Reject` `alertdialog` (`Reject Cooking Order #1?`) at `9.5s`. Initial `:focus`: `Keep Cooking`. Pressed `Tab` once -> `:focus` moved to `Reject Order` (`8.9s`). Waited `1.2s` (`7.7s` remaining) -> `:focus` remained on `Reject Order` (did **not** snap back across 100ms ticks). Pressed `Enter` -> `#1` became `CANCELLED · 10:39:09` and `Bot #1` immediately picked up `#2` (`Cooking · Bot #1 · 8.9s`). Logs: `[10:39:09] Manager rejected Normal Order #1 (aborted Bot #1) - Status: CANCELLED` and `[10:39:09] Bot #1 picked up Normal Order #2 - Status: COOKING`. |
| **Scenario 6 — Order Filtering & `Reset Demo`** | **PASS** | Tested on 4-order mix: `#1` (`NORMAL`, `CANCELLED`), `#2` (`NORMAL`, `COMPLETE`), `#3` (`VIP`, `PENDING`), `#4` (`NORMAL`, `PENDING`). `0` `Reject` buttons on `COMPLETE`/`CANCELLED`. Filter counts: All `4`; Status `PENDING` `2`, `COMPLETE` `1`, `CANCELLED` `1`, All `4`; Tier `VIP` `1`, `NORMAL` `3`, All `4`; Date/Time `Last 15m` `4`, `Today` `4`, All `4`; Combined `VIP` + `PENDING` = `1`; `Clear Filters` = `4`. `Reset Demo` on `/manager/bots` reset bots `0 / 20`, cooking `0`, idle `0`, pending `0` (`0 VIP · 0 Normal`), completed `0`, event log `0` (`Waiting for kitchen activity...`). |
| **Live Dual-Tab Sync** (Customer + Manager) | **PASS** | `agent-tab-1` (`Demo Manager`, `/manager/bots`, `0` bots) + `agent-tab-2` (`Demo Normal`, `/menu`). Placed `Order #1` (`1x Classic Beef Burger`, `RM 13.67`, `Placed 10:40:08`, `In Queue · Position #1`) in Customer tab -> appeared live without reload in Manager tab (`1` occurrence, zero duplicate IDs). Clicked `+ Bot` in Manager tab -> switched to Customer `/orders` without reload -> live `Cooking · Bot #1` / `Bot #1 is preparing your order 9.9s left` -> `8.7s left` -> auto-transitioned to `COMPLETE · 10:40:18`. Manager `Reset Demo` -> Customer `/orders` updated cleanly without reload to `No orders placed yet` (`0` cards, zero crash). |
| **Rapid Bot Churn & Bounds (`0..20`)** | **PASS** | Rapid `+ Bot` x3 -> `3 / 20`; numeric `20` + `Apply` -> `20 / 20`, `+ Bot` disabled (`true`), `20` 2D bot `<article>` cards (`html` width `1264.8px <= 1280px`). Input `25` + `Apply` clamped to `"20"`, fleet stayed `20 / 20`. Rapid `- Bot` x5 -> `15 / 20`; numeric `0` + `Apply` -> `0 / 20`, `- Bot` disabled (`true`), `No cooking bots active` empty state rendered. |
| **Event Log (`HH:MM:SS`) & Collapsing** | **PASS** | Verified `[HH:MM:SS]` timestamps (`[10:40:33]`, `[10:40:49]`, `[10:40:50]`). `Collapse` toggled `aria-expanded="false"` (`0` list items); re-expanding restored `aria-expanded="true"` (`40` list items). |
| **Responsiveness (`1280×720` & `390×844`)** | **PASS** | Desktop `1280×720`: `/manager/bots` (`1264.8px`), `/manager/orders` (`1280px`, `<table>` inside internal horizontal scroll wrapper, zero page overflow). Mobile `390×844`: `/manager/orders` (`0` visible tables, `2` stacked `<article>` cards, `375.2px <= 390px`); `/manager/bots` (`375.2px <= 390px`, `final_step_59.png`). |
| **Console Errors / Uncaught Exceptions** | **PASS** | `0` console errors across both Pass A and Pass B. |

---

## 3. Defects Table (`P0`–`P3`)

| ID | Severity | Status | Area | Repro / Details |
| :--- | :--- | :--- | :--- | :--- |
| **`ENV-001`** | `P1` (Env) | **RESOLVED** | Browser Subagent Access | Tester subagent lacked `browser` tool permission (`subagent "browser" not found or not allowed to be invoked`). Coordinator executed Pass A and Pass B directly via built-in `browser` subagent (`6e0d8a3e-ae91-4611-9c50-9525638577c2`) and supplied `BROWSER_HOST_FACTS` + verified screenshots. |
| **`UI-001`** | **`P3`** (Polish) | **OPEN (Non-blocking)** | Mobile Toast Stacking (`390×844`) | Rapidly triggering `Reset Demo` + `New Normal Order` + `New VIP Order` on `390×844` mobile stacks 3 bottom-anchored toasts that temporarily overlap the `Reset Demo` button and top edge of the `Cooking Bot Bay` ribbon until dismissed (visible in `final_step_59.png`). Optional post-release polish: cap visible mobile toasts to 1–2 or position compactly at top. |
| `DEF-004` | `P3` | Deferred (from QA) | Layering Hygiene | Re-export `DemoAccountPreset` / `TAX_RATE` via `src/services/` instead of importing from `src/mocks/`. |
| `DEF-005` | `P3` | Deferred (from QA) | Service Clock Determinism | `authApi.signup` uses `Date.now()` directly; `botApi`/`orderApi` read `getNow()` before lock acquisition. |
| `DEF-007` | `P3` | Deferred (from QA) | Cross-Tab Reset Demo Toast Copy | Seeded Customer tabs show `"Demo was reset — cart cleared"` even when cart was empty; secondary Manager tabs omit reset toast. |

*(Prior QA `DEF-001` `P1` dialog focus trap bug was explicitly **re-verified live** in Scenario 5 above and confirmed **FIXED**.)*

---

## 4. Release Sign-Off Gate

- **`P0` Defects**: **0 open**
- **`P1` Defects**: **0 open** (`ENV-001` resolved; QA `DEF-001` live-verified fixed)
- **`P2` Defects**: **0 open**
- **`P3` Notes**: 1 new (`UI-001`) + 3 deferred from QA (`DEF-004`, `DEF-005`, `DEF-007`) — non-blocking
- **Prior Static/Unit QA Gate** ([qa-report.md](file:///c:/Users/ganru/Documents/feedme-se-take-home-assignment/docs/cycles/qa-report.md)): `APPROVED` (`npx tsc --noEmit` exit 0, `npx vitest run` 15/15 passing, `npm run build` exit 0, `scripts/result.txt` intact at 1,304 bytes).
- **Final Verdict**: **`RELEASE_APPROVED`** — Ready for Coordinator `SOLUTION.md` draft and the mandatory **Human Verification & Public Deployment Gate** (`README.md`).
