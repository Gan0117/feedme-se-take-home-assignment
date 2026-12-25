import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addBot,
  cancelOrder,
  COOK_DURATION_MS,
  createInitialWorldState,
  createOrder,
  EVENT_LOG_MAX_ENTRIES,
  filterOrders,
  formatCountdown,
  formatCurrency,
  formatTime,
  getCompleteOrdersSorted,
  getDashboardKpis,
  getPendingOrdersSorted,
  getProgressPercent,
  getQueuePosition,
  getRemainingMs,
  getUnassignedPendingOrders,
  MAX_BOTS,
  reconcile,
  removeBot,
  resetWorldState,
  setBotCount,
  verifyStateInvariants,
  type CustomerTier,
  type WorldState,
} from '../index';

function addSampleOrder(
  state: WorldState,
  tier: CustomerTier,
  now: number,
  name = tier === 'VIP' ? 'VIP Guest' : 'Normal Guest'
) {
  return createOrder(
    state,
    {
      customerId: `cust-${tier.toLowerCase()}`,
      customerName: name,
      customerTier: tier,
      items: [{ id: 'burger-classic', name: 'Classic Beef Burger', unitPrice: 12.9, quantity: 1 }],
      totalAmount: 12.9,
    },
    now
  );
}

function assertInvariants(state: WorldState) {
  const result = verifyStateInvariants(state);
  expect(result.errors).toEqual([]);
  expect(result.valid).toBe(true);
}

describe('orderEngine — Core Domain Invariants', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-25T14:32:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('Scenario 1: creates Normal orders in PENDING with strictly monotonic orderNumbers', () => {
    let state = createInitialWorldState();
    const r1 = addSampleOrder(state, 'NORMAL', Date.now());
    state = r1.state;
    const r2 = addSampleOrder(state, 'NORMAL', Date.now() + 1000);
    state = r2.state;
    const r3 = addSampleOrder(state, 'VIP', Date.now() + 2000);
    state = r3.state;

    expect(r1.order.orderNumber).toBe(1);
    expect(r2.order.orderNumber).toBe(2);
    expect(r3.order.orderNumber).toBe(3);
    expect(state.nextOrderNumber).toBe(4);
    expect(state.orders.every((o) => o.status === 'PENDING')).toBe(true);
    expect(state.orders.every((o) => o.assignedBotId === null)).toBe(true);
    assertInvariants(state);
  });

  it('Scenario 2: VIP orders cut ahead of Normal orders and queue FIFO behind existing VIPs (#3 -> #4 -> #1 -> #2)', () => {
    const t0 = Date.now();
    let state = createInitialWorldState();

    // 0 bots: Normal #1, Normal #2, VIP #3, VIP #4
    state = addSampleOrder(state, 'NORMAL', t0).state;
    state = addSampleOrder(state, 'NORMAL', t0 + 100).state;
    state = addSampleOrder(state, 'VIP', t0 + 200).state;
    state = addSampleOrder(state, 'VIP', t0 + 300).state;

    const initialQueue = getUnassignedPendingOrders(state).map((o) => o.orderNumber);
    expect(initialQueue).toEqual([3, 4, 1, 2]);
    expect(getQueuePosition(state, 3)).toBe(1);
    expect(getQueuePosition(state, 4)).toBe(2);
    expect(getQueuePosition(state, 1)).toBe(3);
    expect(getQueuePosition(state, 2)).toBe(4);

    // Click + Bot -> Bot #1 processes strictly #3 -> #4 -> #1 -> #2, exact 10s each
    state = addBot(state, t0 + 1000);
    expect(state.bots[0].currentOrderId).toBe(3);
    expect(state.bots[0].startedAt).toBe(t0 + 1000);
    assertInvariants(state);

    // Advance exact 10s -> #3 complete, picks up #4
    state = reconcile(state, t0 + 11_000);
    expect(state.orders.find((o) => o.orderNumber === 3)?.status).toBe('COMPLETE');
    expect(state.orders.find((o) => o.orderNumber === 3)?.completedAt).toBe(t0 + 11_000);
    expect(state.bots[0].currentOrderId).toBe(4);
    expect(state.bots[0].startedAt).toBe(t0 + 11_000);
    assertInvariants(state);

    // Advance to t0 + 41_000 -> all 4 complete in order #3 -> #4 -> #1 -> #2
    state = reconcile(state, t0 + 41_000);
    const completionOrder = [...state.orders]
      .sort((a, b) => (a.completedAt ?? 0) - (b.completedAt ?? 0))
      .map((o) => o.orderNumber);
    expect(completionOrder).toEqual([3, 4, 1, 2]);
    expect(state.orders.find((o) => o.orderNumber === 1)?.completedAt).toBe(t0 + 31_000);
    expect(state.orders.find((o) => o.orderNumber === 2)?.completedAt).toBe(t0 + 41_000);
    expect(state.bots[0].status).toBe('IDLE');
    expect(state.bots[0].currentOrderId).toBeNull();
    assertInvariants(state);
  });

  it('Scenario 3: concurrent multi-bot dispatch & ascending bot.id tie-break', () => {
    const t0 = Date.now();
    let state = createInitialWorldState();

    // 3 pending orders (#1, #2, #3)
    state = addSampleOrder(state, 'NORMAL', t0).state;
    state = addSampleOrder(state, 'NORMAL', t0).state;
    state = addSampleOrder(state, 'NORMAL', t0).state;

    // Set bot count to 2 simultaneously
    state = setBotCount(state, 2, t0);
    expect(state.bots.map((b) => [b.id, b.status, b.currentOrderId])).toEqual([
      [1, 'COOKING', 1],
      [2, 'COOKING', 2],
    ]);
    expect(getQueuePosition(state, 3)).toBe(1);
    assertInvariants(state);

    // Repeated reconcile calls before t=10s are strict no-ops
    const versionBefore = state.version;
    const logLenBefore = state.eventLog.length;
    const same1 = reconcile(state, t0 + 5_000);
    const same2 = reconcile(same1, t0 + 9_999);
    expect(same1).toBe(state);
    expect(same2).toBe(state);
    expect(same2.version).toBe(versionBefore);
    expect(same2.eventLog.length).toBe(logLenBefore);

    // At t=10s both finish simultaneously; Bot #1 claims #3 (ascending bot.id), Bot #2 goes IDLE
    state = reconcile(state, t0 + COOK_DURATION_MS);
    expect(state.orders.find((o) => o.orderNumber === 1)?.status).toBe('COMPLETE');
    expect(state.orders.find((o) => o.orderNumber === 2)?.status).toBe('COMPLETE');
    expect(state.bots.map((b) => [b.id, b.status, b.currentOrderId, b.startedAt])).toEqual([
      [1, 'COOKING', 3, t0 + COOK_DURATION_MS],
      [2, 'IDLE', null, null],
    ]);
    assertInvariants(state);

    // Calling reconcile again immediately is a strict no-op
    const idempotent = reconcile(state, t0 + COOK_DURATION_MS);
    expect(idempotent).toBe(state);
  });

  it('Scenario 4: newest bot destruction returns active order behind VIP #4 and ahead of Normal #3', () => {
    const t0 = Date.now();
    let state = createInitialWorldState();

    // t=0s: VIP #1, Normal #2 + 2 bots
    state = addSampleOrder(state, 'VIP', t0).state; // #1
    state = addSampleOrder(state, 'NORMAL', t0).state; // #2
    state = setBotCount(state, 2, t0);
    expect(state.bots.find((b) => b.id === 1)?.currentOrderId).toBe(1);
    expect(state.bots.find((b) => b.id === 2)?.currentOrderId).toBe(2);

    // t=2s: Normal #3, VIP #4
    state = addSampleOrder(state, 'NORMAL', t0 + 2_000).state; // #3
    state = addSampleOrder(state, 'VIP', t0 + 2_000).state; // #4
    expect(getUnassignedPendingOrders(state).map((o) => o.orderNumber)).toEqual([4, 3]);

    // t=4s: - Bot destroys Bot #2 (newest); Normal #2 returns between VIP #4 and Normal #3
    state = removeBot(state, t0 + 4_000);
    expect(state.bots.map((b) => b.id)).toEqual([1]);
    expect(state.bots[0].currentOrderId).toBe(1);
    expect(state.bots[0].startedAt).toBe(t0); // unaffected
    expect(state.orders.find((o) => o.orderNumber === 2)?.assignedBotId).toBeNull();
    expect(getUnassignedPendingOrders(state).map((o) => o.orderNumber)).toEqual([4, 2, 3]);
    assertInvariants(state);

    // t=10s: Bot #1 completes VIP #1 and picks up VIP #4 (NOT Normal #2)
    state = reconcile(state, t0 + 10_000);
    expect(state.orders.find((o) => o.orderNumber === 1)?.status).toBe('COMPLETE');
    expect(state.orders.find((o) => o.orderNumber === 1)?.completedAt).toBe(t0 + 10_000);
    expect(state.bots[0].currentOrderId).toBe(4);
    expect(state.bots[0].startedAt).toBe(t0 + 10_000);

    // t=20s: Bot #1 completes VIP #4 and picks up Normal #2 fresh for 10s
    state = reconcile(state, t0 + 20_000);
    expect(state.orders.find((o) => o.orderNumber === 4)?.status).toBe('COMPLETE');
    expect(state.bots[0].currentOrderId).toBe(2);
    expect(state.bots[0].startedAt).toBe(t0 + 20_000);
    expect(getRemainingMs(state.bots[0], t0 + 24_000)).toBe(6_000);
    expect(getProgressPercent(state.bots[0], t0 + 25_000)).toBe(50);

    // t=30s: Normal #2 completes, picks up Normal #3
    state = reconcile(state, t0 + 30_000);
    expect(state.orders.find((o) => o.orderNumber === 2)?.completedAt).toBe(t0 + 30_000);
    expect(state.bots[0].currentOrderId).toBe(3);

    // t=40s: Normal #3 completes, Bot #1 goes IDLE
    state = reconcile(state, t0 + 40_000);
    expect(state.orders.find((o) => o.orderNumber === 3)?.completedAt).toBe(t0 + 40_000);
    expect(state.bots[0].status).toBe('IDLE');
    assertInvariants(state);
  });

  it('chronological catch-up reconcile jumps forward 35s with exact completedAt log timestamps and idempotency', () => {
    const t0 = Date.now();
    let state = createInitialWorldState();

    // 4 orders, 1 bot at t=0
    state = addSampleOrder(state, 'NORMAL', t0).state; // #1 -> 0..10s
    state = addSampleOrder(state, 'NORMAL', t0).state; // #2 -> 10..20s
    state = addSampleOrder(state, 'VIP', t0).state;    // #3 -> 0..10s (VIP cuts first!)
    state = addSampleOrder(state, 'NORMAL', t0).state; // #4 -> 30..40s
    state = addBot(state, t0);

    // Jump straight to t0 + 35_000 (background tab throttled!)
    state = reconcile(state, t0 + 35_000);

    const o3 = state.orders.find((o) => o.orderNumber === 3)!;
    const o1 = state.orders.find((o) => o.orderNumber === 1)!;
    const o2 = state.orders.find((o) => o.orderNumber === 2)!;
    const o4 = state.orders.find((o) => o.orderNumber === 4)!;

    expect(o3.completedAt).toBe(t0 + 10_000);
    expect(o1.completedAt).toBe(t0 + 20_000);
    expect(o2.completedAt).toBe(t0 + 30_000);
    expect(o4.status).toBe('PENDING');
    expect(o4.assignedBotId).toBe(1);
    expect(state.bots[0].startedAt).toBe(t0 + 30_000);
    expect(getRemainingMs(state.bots[0], t0 + 35_000)).toBe(5_000);

    // Completion log entries MUST carry exact completedAt (NOT t0 + 35_000!)
    const completionLogs = state.eventLog.filter((entry) => entry.message.includes('completed'));
    expect(completionLogs.map((l) => l.timestamp)).toEqual([
      t0 + 10_000,
      t0 + 20_000,
      t0 + 30_000,
    ]);

    // Repeat call is a strict no-op
    const repeated = reconcile(state, t0 + 35_000);
    expect(repeated).toBe(state);
    assertInvariants(state);
  });

  it('clamps bot fleet strictly to 0..MAX_BOTS (20) across addBot, removeBot, setBotCount', () => {
    const t0 = Date.now();
    let state = createInitialWorldState();

    // Floor at 0
    const removedAtZero = removeBot(state, t0);
    expect(removedAtZero).toBe(state);
    expect(state.bots.length).toBe(0);

    // Upper clamp at 20
    state = setBotCount(state, 99, t0);
    expect(state.bots.length).toBe(MAX_BOTS);
    expect(state.nextBotId).toBe(21);

    const addedAtMax = addBot(state, t0);
    expect(addedAtMax).toBe(state);
    expect(addedAtMax.bots.length).toBe(MAX_BOTS);

    // Negative clamp to 0
    state = setBotCount(state, -5, t0);
    expect(state.bots.length).toBe(0);

    // Non-finite target is a safe no-op
    const nanResult = setBotCount(state, Number.NaN, t0);
    expect(nanResult).toBe(state);

    // Monotonic bot IDs continue after removals
    state = addBot(state, t0);
    expect(state.bots[0].id).toBe(21);
    assertInvariants(state);
  });

  it('Scenario 5: Manager CANCELLED rejection handles queued, cooking, and terminal orders', () => {
    const t0 = Date.now();
    let state = createInitialWorldState();

    state = addSampleOrder(state, 'NORMAL', t0).state; // #1
    state = addBot(state, t0);                         // Bot #1 immediately cooks Normal #1
    state = addSampleOrder(state, 'NORMAL', t0 + 100).state; // #2 queued
    state = addSampleOrder(state, 'VIP', t0 + 200).state;    // #3 queued ahead of #2

    // Reject queued #2 -> removed from dispatch immediately
    const qReject = cancelOrder(state, 2, t0 + 1_000);
    expect(qReject.cancelled).toBe(true);
    state = qReject.state;
    expect(state.orders.find((o) => o.orderNumber === 2)?.status).toBe('CANCELLED');
    expect(state.orders.find((o) => o.orderNumber === 2)?.cancelledAt).toBe(t0 + 1_000);
    expect(getUnassignedPendingOrders(state).map((o) => o.orderNumber)).toEqual([3]);

    // Reject cooking #1 -> aborts Bot #1 and immediately dispatches VIP #3
    const cReject = cancelOrder(state, 1, t0 + 2_000);
    expect(cReject.cancelled).toBe(true);
    state = cReject.state;
    expect(state.orders.find((o) => o.orderNumber === 1)?.status).toBe('CANCELLED');
    expect(state.bots[0].status).toBe('COOKING');
    expect(state.bots[0].currentOrderId).toBe(3);
    expect(state.bots[0].startedAt).toBe(t0 + 2_000);
    assertInvariants(state);

    // Reject already CANCELLED #1 -> blocked gracefully
    const dupReject = cancelOrder(state, 1, t0 + 3_000);
    expect(dupReject.cancelled).toBe(false);
    expect(dupReject.state.version).toBe(state.version);

    // Reject cooking #3 when queue is empty -> Bot #1 becomes IDLE
    const lastReject = cancelOrder(state, 3, t0 + 4_000);
    expect(lastReject.cancelled).toBe(true);
    state = lastReject.state;
    expect(state.bots[0].status).toBe('IDLE');
    expect(state.bots[0].currentOrderId).toBeNull();

    // Complete a new order and confirm rejecting COMPLETE is blocked
    state = addSampleOrder(state, 'NORMAL', t0 + 5_000).state; // #4
    state = reconcile(state, t0 + 15_000);
    expect(state.orders.find((o) => o.orderNumber === 4)?.status).toBe('COMPLETE');

    const compReject = cancelOrder(state, 4, t0 + 16_000);
    expect(compReject.cancelled).toBe(false);
    assertInvariants(state);
  });

  it('bounds event log to EVENT_LOG_MAX_ENTRIES (100) and supports clean resetWorldState', () => {
    const t0 = Date.now();
    let state = createInitialWorldState();

    for (let i = 0; i < 125; i += 1) {
      state = addSampleOrder(state, i % 2 === 0 ? 'NORMAL' : 'VIP', t0 + i * 10).state;
    }

    expect(state.eventLog.length).toBe(EVENT_LOG_MAX_ENTRIES);
    expect(state.eventLog[state.eventLog.length - 1].message).toContain('Order #125');
    expect(new Set(state.eventLog.map((e) => e.id)).size).toBe(EVENT_LOG_MAX_ENTRIES);

    const reset = resetWorldState(state.version);
    expect(reset.version).toBe(state.version + 1);
    expect(reset.orders).toEqual([]);
    expect(reset.bots).toEqual([]);
    expect(reset.eventLog).toEqual([]);
    expect(reset.nextOrderNumber).toBe(1);
    expect(reset.nextBotId).toBe(1);
  });

  it('handles bulk LIFO scale-down (4 -> 1) and staggered multi-bot catch-up reconcile', () => {
    const t0 = Date.now();
    let state = createInitialWorldState();

    // 4 orders + 4 bots -> all 4 cooking
    state = addSampleOrder(state, 'NORMAL', t0).state; // #1 on Bot #1
    state = addSampleOrder(state, 'NORMAL', t0).state; // #2 on Bot #2
    state = addSampleOrder(state, 'NORMAL', t0).state; // #3 on Bot #3
    state = addSampleOrder(state, 'NORMAL', t0).state; // #4 on Bot #4
    state = setBotCount(state, 4, t0);
    expect(state.bots.every((b) => b.status === 'COOKING')).toBe(true);

    // Scale down 4 -> 1 at t=3s: Bots #4, #3, #2 destroyed LIFO; orders #2, #3, #4 return to PENDING
    state = setBotCount(state, 1, t0 + 3_000);
    expect(state.bots.map((b) => b.id)).toEqual([1]);
    expect(state.bots[0].currentOrderId).toBe(1);
    expect(getUnassignedPendingOrders(state).map((o) => o.orderNumber)).toEqual([2, 3, 4]);
    assertInvariants(state);

    // Add Bot #5 at t=2s equivalent (t0 + 5_000) so completions are staggered:
    // Bot #1 finishes #1 at t0+10_000, Bot #5 finishes #2 at t0+15_000
    state = addBot(state, t0 + 5_000); // Bot #5 claims #2
    expect(state.bots.find((b) => b.id === 5)?.currentOrderId).toBe(2);

    // Jump straight to t0 + 25_000:
    // t=10s Bot #1 completes #1, picks up #3
    // t=15s Bot #5 completes #2, picks up #4
    // t=20s Bot #1 completes #3, goes IDLE
    // t=25s Bot #5 completes #4, goes IDLE
    state = reconcile(state, t0 + 25_000);
    expect(state.orders.find((o) => o.orderNumber === 1)?.completedAt).toBe(t0 + 10_000);
    expect(state.orders.find((o) => o.orderNumber === 2)?.completedAt).toBe(t0 + 15_000);
    expect(state.orders.find((o) => o.orderNumber === 3)?.completedAt).toBe(t0 + 20_000);
    expect(state.orders.find((o) => o.orderNumber === 4)?.completedAt).toBe(t0 + 25_000);
    expect(state.bots.every((b) => b.status === 'IDLE')).toBe(true);
    assertInvariants(state);
  });

  it('selectors, filters, KPIs, and formatters return exact values', () => {
    const now = new Date('2026-12-25T15:00:00.000Z').getTime();
    let state = createInitialWorldState();

    state = addSampleOrder(state, 'NORMAL', now - 2 * 60 * 60 * 1000).state; // #1 (2h ago)
    state = addSampleOrder(state, 'VIP', now - 5 * 60 * 1000).state;         // #2 (5m ago)
    state = addSampleOrder(state, 'NORMAL', now - 2 * 60 * 1000).state;      // #3 (2m ago)
    state = addBot(state, now - COOK_DURATION_MS);
    state = reconcile(state, now); // #2 completes (VIP first), #1 cooking, #3 queued

    const kpis = getDashboardKpis(state);
    expect(kpis).toEqual({
      totalBots: 1,
      cookingBots: 1,
      idleBots: 0,
      pendingOrders: 2,
      pendingVipOrders: 0,
      pendingNormalOrders: 2,
      completedOrders: 1,
      cancelledOrders: 0,
    });

    expect(getPendingOrdersSorted(state).map((o) => o.orderNumber)).toEqual([1, 3]);
    expect(getCompleteOrdersSorted(state).map((o) => o.orderNumber)).toEqual([2]);

    // Filter combinations
    expect(filterOrders(state.orders, { datePreset: 'LAST_15M' }, now).map((o) => o.orderNumber)).toEqual([3, 2]);
    expect(filterOrders(state.orders, { tier: 'VIP', status: 'COMPLETE' }, now).map((o) => o.orderNumber)).toEqual([2]);
    expect(filterOrders(state.orders, { status: 'PENDING', sort: 'OLDEST' }, now).map((o) => o.orderNumber)).toEqual([1, 3]);
    expect(
      filterOrders(
        state.orders,
        { datePreset: 'CUSTOM', fromTimestamp: now - 3 * 60 * 1000, toTimestamp: now },
        now
      ).map((o) => o.orderNumber)
    ).toEqual([3]);

    // Formatting helpers
    expect(formatCurrency(14.5)).toBe('RM 14.50');
    expect(formatCurrency(0)).toBe('RM 0.00');
    expect(formatCountdown(10_000)).toBe('10.0s');
    expect(formatCountdown(3_420)).toBe('3.4s');
    expect(formatCountdown(-500)).toBe('0.0s');
    expect(formatTime(new Date(2026, 11, 25, 9, 5, 7).getTime())).toBe('09:05:07');
  });
});
