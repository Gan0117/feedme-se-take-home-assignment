import { comparePendingPriority } from './selectors';
import {
  COOK_DURATION_MS,
  EVENT_LOG_MAX_ENTRIES,
  MAX_BOTS,
  type Bot,
  type CreateOrderInput,
  type EventLogEntry,
  type Order,
  type WorldState,
} from './types';

function tierLabel(order: Order): string {
  return order.customerTier === 'VIP' ? 'VIP' : 'Normal';
}

function appendLog(
  logs: EventLogEntry[],
  timestamp: number,
  message: string,
  version: number,
  seq: number
): EventLogEntry[] {
  const entry: EventLogEntry = {
    id: `v${version}-${timestamp}-${seq}`,
    timestamp,
    message,
  };
  const next = [...logs, entry];
  if (next.length > EVENT_LOG_MAX_ENTRIES) {
    return next.slice(next.length - EVENT_LOG_MAX_ENTRIES);
  }
  return next;
}

function cloneState(state: WorldState): {
  orders: Order[];
  bots: Bot[];
  eventLog: EventLogEntry[];
  nextOrderNumber: number;
  nextBotId: number;
  version: number;
} {
  return {
    orders: state.orders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({ ...item })),
    })),
    bots: state.bots.map((bot) => ({ ...bot })),
    eventLog: [...state.eventLog],
    nextOrderNumber: state.nextOrderNumber,
    nextBotId: state.nextBotId,
    version: state.version,
  };
}

/**
 * Creates a clean initial WorldState with zero orders, zero bots, and counters starting at 1.
 */
export function createInitialWorldState(): WorldState {
  return {
    version: 0,
    nextOrderNumber: 1,
    nextBotId: 1,
    orders: [],
    bots: [],
    eventLog: [],
  };
}

/**
 * Resets WorldState cleanly, incrementing version so cross-tab subscribers converge.
 */
export function resetWorldState(previousVersion = 0): WorldState {
  return {
    version: previousVersion + 1,
    nextOrderNumber: 1,
    nextBotId: 1,
    orders: [],
    bots: [],
    eventLog: [],
  };
}

/**
 * Internal helper operating on mutable cloned arrays to atomically assign
 * free IDLE bots (in ascending bot.id order) to unassigned PENDING orders
 * (in VIP-first, then ascending orderNumber priority order).
 */
function dispatchIdleBotsMutable(
  bots: Bot[],
  orders: Order[],
  eventLog: EventLogEntry[],
  startedAt: number,
  nextVersion: number,
  logCounterRef: { value: number }
): { assignedCount: number; eventLog: EventLogEntry[] } {
  let nextLog = eventLog;
  let assignedCount = 0;

  const idleBots = bots
    .filter((bot) => bot.status === 'IDLE')
    .sort((a, b) => a.id - b.id);

  for (const bot of idleBots) {
    const nextOrder = orders
      .filter((order) => order.status === 'PENDING' && order.assignedBotId === null)
      .sort(comparePendingPriority)[0];

    if (!nextOrder) {
      break;
    }

    bot.status = 'COOKING';
    bot.currentOrderId = nextOrder.orderNumber;
    bot.startedAt = startedAt;
    bot.durationMs = COOK_DURATION_MS;

    nextOrder.assignedBotId = bot.id;
    assignedCount += 1;
    logCounterRef.value += 1;

    nextLog = appendLog(
      nextLog,
      startedAt,
      `Bot #${bot.id} picked up ${tierLabel(nextOrder)} Order #${nextOrder.orderNumber} - Status: COOKING`,
      nextVersion,
      logCounterRef.value
    );
  }

  return { assignedCount, eventLog: nextLog };
}

/**
 * Public immutable dispatch wrapper. Strict no-op when no bot can be paired.
 */
export function dispatchIdleBots(state: WorldState, now: number): WorldState {
  const hasIdle = state.bots.some((bot) => bot.status === 'IDLE');
  const hasQueued = state.orders.some(
    (order) => order.status === 'PENDING' && order.assignedBotId === null
  );
  if (!hasIdle || !hasQueued) {
    return state;
  }

  const draft = cloneState(state);
  const nextVersion = draft.version + 1;
  const logCounter = { value: 0 };
  const result = dispatchIdleBotsMutable(
    draft.bots,
    draft.orders,
    draft.eventLog,
    now,
    nextVersion,
    logCounter
  );

  if (result.assignedCount === 0) {
    return state;
  }

  return {
    ...draft,
    eventLog: result.eventLog,
    version: nextVersion,
  };
}

/**
 * Idempotent chronological catch-up reconciler.
 *
 * Processes all overdue completions ordered by (bot.startedAt + bot.durationMs) ascending,
 * tie-breaking by ascending bot.id. Completions record exact completedAt = startedAt + durationMs
 * (NOT wall-clock now), log entries carry completedAt, and chained pickups start at completedAt.
 *
 * Calling reconcile repeatedly with no overdue bots is a strict no-op (same reference, no version bump).
 */
export function reconcile(state: WorldState, now: number): WorldState {
  const hasAnyDue = state.bots.some(
    (bot) =>
      bot.status === 'COOKING' &&
      bot.startedAt !== null &&
      bot.startedAt + bot.durationMs <= now
  );
  if (!hasAnyDue) {
    return state;
  }

  const draft = cloneState(state);
  const nextVersion = draft.version + 1;
  const logCounter = { value: 0 };
  let mutated = false;

  while (true) {
    let earliestBot: Bot | null = null;
    let earliestDueAt = Infinity;

    for (const bot of draft.bots) {
      if (bot.status !== 'COOKING' || bot.startedAt === null) {
        continue;
      }
      const dueAt = bot.startedAt + bot.durationMs;
      if (dueAt > now) {
        continue;
      }
      if (
        earliestBot === null ||
        dueAt < earliestDueAt ||
        (dueAt === earliestDueAt && bot.id < earliestBot.id)
      ) {
        earliestBot = bot;
        earliestDueAt = dueAt;
      }
    }

    if (earliestBot === null) {
      break;
    }

    mutated = true;
    const completedAt = earliestDueAt;
    const orderId = earliestBot.currentOrderId;
    const order = draft.orders.find((o) => o.orderNumber === orderId);

    if (order && order.status === 'PENDING') {
      order.status = 'COMPLETE';
      order.assignedBotId = null;
      order.completedAt = completedAt;

      logCounter.value += 1;
      const durationSec = Math.round(earliestBot.durationMs / 1000);
      draft.eventLog = appendLog(
        draft.eventLog,
        completedAt,
        `Bot #${earliestBot.id} completed ${tierLabel(order)} Order #${order.orderNumber} - Status: COMPLETE (Processing time: ${durationSec}s)`,
        nextVersion,
        logCounter.value
      );
    }

    // Free this bot before attempting immediate chained pickup
    earliestBot.status = 'IDLE';
    earliestBot.currentOrderId = null;
    earliestBot.startedAt = null;
    earliestBot.durationMs = COOK_DURATION_MS;

    const nextOrder = draft.orders
      .filter((o) => o.status === 'PENDING' && o.assignedBotId === null)
      .sort(comparePendingPriority)[0];

    if (nextOrder) {
      earliestBot.status = 'COOKING';
      earliestBot.currentOrderId = nextOrder.orderNumber;
      earliestBot.startedAt = completedAt;
      earliestBot.durationMs = COOK_DURATION_MS;
      nextOrder.assignedBotId = earliestBot.id;

      logCounter.value += 1;
      draft.eventLog = appendLog(
        draft.eventLog,
        completedAt,
        `Bot #${earliestBot.id} picked up ${tierLabel(nextOrder)} Order #${nextOrder.orderNumber} - Status: COOKING`,
        nextVersion,
        logCounter.value
      );
    } else {
      logCounter.value += 1;
      draft.eventLog = appendLog(
        draft.eventLog,
        completedAt,
        `Bot #${earliestBot.id} is now IDLE - No pending orders`,
        nextVersion,
        logCounter.value
      );
    }
  }

  if (!mutated) {
    return state;
  }

  return {
    ...draft,
    version: nextVersion,
  };
}

/**
 * Creates a new PENDING order with the next strictly monotonic orderNumber,
 * then immediately dispatches any idle bot (ascending bot.id order).
 */
export function createOrder(
  state: WorldState,
  input: CreateOrderInput,
  now: number
): { state: WorldState; order: Order } {
  const base = reconcile(state, now);
  const draft = cloneState(base);
  const nextVersion = draft.version + 1;
  const logCounter = { value: 0 };

  const orderNumber = draft.nextOrderNumber;
  draft.nextOrderNumber += 1;

  const trimmedNotes = input.notes?.trim();
  const order: Order = {
    orderNumber,
    customerId: input.customerId,
    customerName: input.customerName,
    customerTier: input.customerTier,
    items: input.items.map((item) => ({ ...item })),
    totalAmount: Number(input.totalAmount.toFixed(2)),
    ...(trimmedNotes ? { notes: trimmedNotes } : {}),
    status: 'PENDING',
    assignedBotId: null,
    createdAt: now,
    completedAt: null,
    cancelledAt: null,
  };

  draft.orders.push(order);

  logCounter.value += 1;
  draft.eventLog = appendLog(
    draft.eventLog,
    now,
    `Created ${tierLabel(order)} Order #${order.orderNumber} - Status: PENDING`,
    nextVersion,
    logCounter.value
  );

  const dispatched = dispatchIdleBotsMutable(
    draft.bots,
    draft.orders,
    draft.eventLog,
    now,
    nextVersion,
    logCounter
  );

  const finalOrder = draft.orders.find((o) => o.orderNumber === orderNumber) ?? order;

  return {
    state: {
      ...draft,
      eventLog: dispatched.eventLog,
      version: nextVersion,
    },
    order: { ...finalOrder, items: finalOrder.items.map((i) => ({ ...i })) },
  };
}

/**
 * Adds a single bot (if below MAX_BOTS) with the next strictly monotonic bot.id
 * and immediately dispatches the highest-priority unassigned PENDING order.
 */
export function addBot(state: WorldState, now: number): WorldState {
  const base = reconcile(state, now);
  if (base.bots.length >= MAX_BOTS) {
    return base;
  }

  const draft = cloneState(base);
  const nextVersion = draft.version + 1;
  const logCounter = { value: 0 };

  const botId = draft.nextBotId;
  draft.nextBotId += 1;

  const newBot: Bot = {
    id: botId,
    status: 'IDLE',
    currentOrderId: null,
    startedAt: null,
    durationMs: COOK_DURATION_MS,
  };
  draft.bots.push(newBot);

  logCounter.value += 1;
  draft.eventLog = appendLog(
    draft.eventLog,
    now,
    `Bot #${botId} created - Status: IDLE`,
    nextVersion,
    logCounter.value
  );

  const dispatched = dispatchIdleBotsMutable(
    draft.bots,
    draft.orders,
    draft.eventLog,
    now,
    nextVersion,
    logCounter
  );

  return {
    ...draft,
    eventLog: dispatched.eventLog,
    version: nextVersion,
  };
}

/**
 * Removes the newest bot (LIFO by highest bot.id).
 * If that bot was cooking an order, clears order.assignedBotId immediately so the order
 * returns to PENDING in its exact original priority/orderNumber position.
 */
export function removeBot(state: WorldState, now: number): WorldState {
  const base = reconcile(state, now);
  if (base.bots.length === 0) {
    return base;
  }

  const draft = cloneState(base);
  const nextVersion = draft.version + 1;
  const logCounter = { value: 0 };

  // Find newest bot by highest id (LIFO)
  let newestIdx = 0;
  for (let i = 1; i < draft.bots.length; i += 1) {
    if (draft.bots[i].id > draft.bots[newestIdx].id) {
      newestIdx = i;
    }
  }

  const [removedBot] = draft.bots.splice(newestIdx, 1);

  if (removedBot.status === 'COOKING' && removedBot.currentOrderId !== null) {
    const order = draft.orders.find((o) => o.orderNumber === removedBot.currentOrderId);
    if (order && order.status === 'PENDING') {
      order.assignedBotId = null;
      logCounter.value += 1;
      draft.eventLog = appendLog(
        draft.eventLog,
        now,
        `Bot #${removedBot.id} destroyed while COOKING (${tierLabel(order)} Order #${order.orderNumber} returned to PENDING)`,
        nextVersion,
        logCounter.value
      );
    } else {
      logCounter.value += 1;
      draft.eventLog = appendLog(
        draft.eventLog,
        now,
        `Bot #${removedBot.id} destroyed`,
        nextVersion,
        logCounter.value
      );
    }
  } else {
    logCounter.value += 1;
    draft.eventLog = appendLog(
      draft.eventLog,
      now,
      `Bot #${removedBot.id} destroyed while IDLE`,
      nextVersion,
      logCounter.value
    );
  }

  return {
    ...draft,
    version: nextVersion,
  };
}

/**
 * Sets the active bot count (clamped to 0..MAX_BOTS) atomically in one state transition,
 * applying sequential + Bot creation (with ascending bot.id dispatch) or LIFO - Bot removal.
 */
export function setBotCount(state: WorldState, targetCount: number, now: number): WorldState {
  const base = reconcile(state, now);
  const sanitized = Number.isFinite(targetCount) ? Math.floor(targetCount) : base.bots.length;
  const clamped = Math.min(MAX_BOTS, Math.max(0, sanitized));

  if (clamped === base.bots.length) {
    return base;
  }

  const draft = cloneState(base);
  const nextVersion = draft.version + 1;
  const logCounter = { value: 0 };

  if (clamped > draft.bots.length) {
    const toAdd = clamped - draft.bots.length;
    for (let i = 0; i < toAdd; i += 1) {
      const botId = draft.nextBotId;
      draft.nextBotId += 1;
      draft.bots.push({
        id: botId,
        status: 'IDLE',
        currentOrderId: null,
        startedAt: null,
        durationMs: COOK_DURATION_MS,
      });
      logCounter.value += 1;
      draft.eventLog = appendLog(
        draft.eventLog,
        now,
        `Bot #${botId} created - Status: IDLE`,
        nextVersion,
        logCounter.value
      );
    }

    const dispatched = dispatchIdleBotsMutable(
      draft.bots,
      draft.orders,
      draft.eventLog,
      now,
      nextVersion,
      logCounter
    );
    draft.eventLog = dispatched.eventLog;
  } else {
    const toRemove = draft.bots.length - clamped;
    for (let i = 0; i < toRemove; i += 1) {
      let newestIdx = 0;
      for (let j = 1; j < draft.bots.length; j += 1) {
        if (draft.bots[j].id > draft.bots[newestIdx].id) {
          newestIdx = j;
        }
      }
      const [removedBot] = draft.bots.splice(newestIdx, 1);
      if (removedBot.status === 'COOKING' && removedBot.currentOrderId !== null) {
        const order = draft.orders.find((o) => o.orderNumber === removedBot.currentOrderId);
        if (order && order.status === 'PENDING') {
          order.assignedBotId = null;
          logCounter.value += 1;
          draft.eventLog = appendLog(
            draft.eventLog,
            now,
            `Bot #${removedBot.id} destroyed while COOKING (${tierLabel(order)} Order #${order.orderNumber} returned to PENDING)`,
            nextVersion,
            logCounter.value
          );
          continue;
        }
      }
      logCounter.value += 1;
      draft.eventLog = appendLog(
        draft.eventLog,
        now,
        `Bot #${removedBot.id} destroyed while IDLE`,
        nextVersion,
        logCounter.value
      );
    }
  }

  return {
    ...draft,
    version: nextVersion,
  };
}

/**
 * Manager order rejection (Extension):
 * - Only PENDING orders can transition to CANCELLED; COMPLETE and CANCELLED are terminal.
 * - Cancelling a queued PENDING order removes it from dispatch immediately.
 * - Cancelling an actively cooking PENDING order aborts the bot's job, marks the order
 *   CANCELLED, and immediately dispatches that bot to the next unassigned PENDING order (or IDLE).
 */
export function cancelOrder(
  state: WorldState,
  orderNumber: number,
  now: number
): { state: WorldState; cancelled: boolean; reason?: string } {
  const base = reconcile(state, now);
  const target = base.orders.find((o) => o.orderNumber === orderNumber);

  if (!target) {
    return {
      state: base,
      cancelled: false,
      reason: `Order #${orderNumber} not found`,
    };
  }

  if (target.status !== 'PENDING') {
    return {
      state: base,
      cancelled: false,
      reason: `Order #${orderNumber} is already ${target.status}`,
    };
  }

  const draft = cloneState(base);
  const nextVersion = draft.version + 1;
  const logCounter = { value: 0 };
  const order = draft.orders.find((o) => o.orderNumber === orderNumber)!;
  const previousBotId = order.assignedBotId;

  order.status = 'CANCELLED';
  order.assignedBotId = null;
  order.cancelledAt = now;

  if (previousBotId !== null) {
    const bot = draft.bots.find((b) => b.id === previousBotId);
    if (bot) {
      bot.status = 'IDLE';
      bot.currentOrderId = null;
      bot.startedAt = null;
      bot.durationMs = COOK_DURATION_MS;
    }

    logCounter.value += 1;
    draft.eventLog = appendLog(
      draft.eventLog,
      now,
      `Manager rejected ${tierLabel(order)} Order #${order.orderNumber} (aborted Bot #${previousBotId}) - Status: CANCELLED`,
      nextVersion,
      logCounter.value
    );

    const dispatched = dispatchIdleBotsMutable(
      draft.bots,
      draft.orders,
      draft.eventLog,
      now,
      nextVersion,
      logCounter
    );
    draft.eventLog = dispatched.eventLog;

    // If the freed bot stayed IDLE, log it clearly
    if (bot && bot.status === 'IDLE') {
      logCounter.value += 1;
      draft.eventLog = appendLog(
        draft.eventLog,
        now,
        `Bot #${bot.id} is now IDLE - No pending orders`,
        nextVersion,
        logCounter.value
      );
    }
  } else {
    logCounter.value += 1;
    draft.eventLog = appendLog(
      draft.eventLog,
      now,
      `Manager rejected ${tierLabel(order)} Order #${order.orderNumber} - Status: CANCELLED`,
      nextVersion,
      logCounter.value
    );
  }

  return {
    state: {
      ...draft,
      version: nextVersion,
    },
    cancelled: true,
  };
}
