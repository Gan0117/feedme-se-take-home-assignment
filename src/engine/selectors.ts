import type {
  Bot,
  DashboardKpis,
  Order,
  OrderFilterOptions,
  WorldState,
} from './types';

/**
 * Priority queue comparator:
 * VIP (0) before NORMAL (1), then strictly ascending orderNumber (FIFO within tier).
 */
export function comparePendingPriority(a: Order, b: Order): number {
  const tierRankA = a.customerTier === 'VIP' ? 0 : 1;
  const tierRankB = b.customerTier === 'VIP' ? 0 : 1;
  if (tierRankA !== tierRankB) {
    return tierRankA - tierRankB;
  }
  return a.orderNumber - b.orderNumber;
}

/**
 * Returns all PENDING orders sorted by VIP priority then orderNumber ascending.
 */
export function getPendingOrdersSorted(state: WorldState): Order[] {
  return state.orders
    .filter((order) => order.status === 'PENDING')
    .sort(comparePendingPriority);
}

/**
 * Returns unassigned (queued) PENDING orders sorted in exact dispatch order.
 */
export function getUnassignedPendingOrders(state: WorldState): Order[] {
  return state.orders
    .filter((order) => order.status === 'PENDING' && order.assignedBotId === null)
    .sort(comparePendingPriority);
}

/**
 * Returns the 1-based queue position of an unassigned PENDING order,
 * or null if the order is cooking, terminal, or not found.
 */
export function getQueuePosition(state: WorldState, orderNumber: number): number | null {
  const queued = getUnassignedPendingOrders(state);
  const idx = queued.findIndex((order) => order.orderNumber === orderNumber);
  return idx === -1 ? null : idx + 1;
}

/**
 * Returns COMPLETE orders sorted newest completedAt first.
 */
export function getCompleteOrdersSorted(state: WorldState): Order[] {
  return state.orders
    .filter((order) => order.status === 'COMPLETE')
    .sort((a, b) => {
      const timeA = a.completedAt ?? 0;
      const timeB = b.completedAt ?? 0;
      if (timeA !== timeB) {
        return timeB - timeA;
      }
      return b.orderNumber - a.orderNumber;
    });
}

/**
 * Computes exact remaining cooking ms directly from the clock.
 */
export function getRemainingMs(bot: Bot, now: number): number {
  if (bot.status !== 'COOKING' || bot.startedAt === null) {
    return 0;
  }
  return Math.max(0, bot.startedAt + bot.durationMs - now);
}

/**
 * Computes progress percentage (0..100) for a cooking bot directly from the clock.
 */
export function getProgressPercent(bot: Bot, now: number): number {
  if (bot.status !== 'COOKING' || bot.startedAt === null || bot.durationMs <= 0) {
    return 0;
  }
  const elapsed = now - bot.startedAt;
  return Math.min(100, Math.max(0, (elapsed / bot.durationMs) * 100));
}

/**
 * Returns true if any cooking bot has reached or passed its exact completion time.
 */
export function hasOverdueBot(state: WorldState, now: number): boolean {
  return state.bots.some(
    (bot) =>
      bot.status === 'COOKING' &&
      bot.startedAt !== null &&
      now >= bot.startedAt + bot.durationMs
  );
}

/**
 * Derives Manager KPI strip counts directly from canonical WorldState.
 */
export function getDashboardKpis(state: WorldState): DashboardKpis {
  let cookingBots = 0;
  let idleBots = 0;
  for (const bot of state.bots) {
    if (bot.status === 'COOKING') {
      cookingBots += 1;
    } else {
      idleBots += 1;
    }
  }

  let pendingOrders = 0;
  let pendingVipOrders = 0;
  let pendingNormalOrders = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;

  for (const order of state.orders) {
    if (order.status === 'PENDING') {
      pendingOrders += 1;
      if (order.customerTier === 'VIP') {
        pendingVipOrders += 1;
      } else {
        pendingNormalOrders += 1;
      }
    } else if (order.status === 'COMPLETE') {
      completedOrders += 1;
    } else if (order.status === 'CANCELLED') {
      cancelledOrders += 1;
    }
  }

  return {
    totalBots: state.bots.length,
    cookingBots,
    idleBots,
    pendingOrders,
    pendingVipOrders,
    pendingNormalOrders,
    completedOrders,
    cancelledOrders,
  };
}

/**
 * Filters and sorts orders for the Manager Order Dashboard.
 */
export function filterOrders(
  orders: Order[],
  filters: OrderFilterOptions,
  now: number
): Order[] {
  const {
    datePreset = 'ALL',
    fromTimestamp = null,
    toTimestamp = null,
    status = 'ALL',
    tier = 'ALL',
    sort = 'NEWEST',
  } = filters;

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();
  const last15mMs = now - 15 * 60 * 1000;

  const filtered = orders.filter((order) => {
    if (status !== 'ALL' && order.status !== status) {
      return false;
    }
    if (tier !== 'ALL' && order.customerTier !== tier) {
      return false;
    }
    if (datePreset === 'LAST_15M' && order.createdAt < last15mMs) {
      return false;
    }
    if (datePreset === 'TODAY' && order.createdAt < todayMs) {
      return false;
    }
    if (datePreset === 'CUSTOM') {
      if (fromTimestamp !== null && order.createdAt < fromTimestamp) {
        return false;
      }
      if (toTimestamp !== null && order.createdAt > toTimestamp) {
        return false;
      }
    }
    return true;
  });

  return filtered.sort((a, b) => {
    const delta = a.orderNumber - b.orderNumber;
    return sort === 'NEWEST' ? -delta : delta;
  });
}

/**
 * Pure invariant checker used by unit tests and QA verification to assert:
 * 1. Strictly unique monotonic orderNumbers and bot IDs below nextOrderNumber / nextBotId.
 * 2. Strict 1:1 pairing: bot.currentOrderId === order.orderNumber iff order.assignedBotId === bot.id.
 * 3. COOKING bots always have non-null startedAt and currentOrderId pointing to a PENDING order.
 * 4. IDLE bots always have null startedAt and currentOrderId.
 * 5. Terminal orders (COMPLETE, CANCELLED) always have null assignedBotId.
 */
export function verifyStateInvariants(state: WorldState): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  const orderMap = new Map<number, Order>();
  for (const order of state.orders) {
    if (orderMap.has(order.orderNumber)) {
      errors.push(`Duplicate orderNumber: ${order.orderNumber}`);
    }
    if (order.orderNumber >= state.nextOrderNumber) {
      errors.push(`orderNumber ${order.orderNumber} >= nextOrderNumber ${state.nextOrderNumber}`);
    }
    if (order.status !== 'PENDING' && order.assignedBotId !== null) {
      errors.push(`Terminal order #${order.orderNumber} still assigned to bot #${order.assignedBotId}`);
    }
    orderMap.set(order.orderNumber, order);
  }

  const botMap = new Map<number, Bot>();
  for (const bot of state.bots) {
    if (botMap.has(bot.id)) {
      errors.push(`Duplicate bot id: ${bot.id}`);
    }
    if (bot.id >= state.nextBotId) {
      errors.push(`bot id ${bot.id} >= nextBotId ${state.nextBotId}`);
    }
    if (bot.status === 'IDLE') {
      if (bot.currentOrderId !== null || bot.startedAt !== null) {
        errors.push(`IDLE bot #${bot.id} has non-null currentOrderId or startedAt`);
      }
    } else {
      if (bot.currentOrderId === null || bot.startedAt === null) {
        errors.push(`COOKING bot #${bot.id} missing currentOrderId or startedAt`);
      } else {
        const order = orderMap.get(bot.currentOrderId);
        if (!order) {
          errors.push(`COOKING bot #${bot.id} references missing order #${bot.currentOrderId}`);
        } else {
          if (order.status !== 'PENDING') {
            errors.push(`COOKING bot #${bot.id} references non-PENDING order #${order.orderNumber}`);
          }
          if (order.assignedBotId !== bot.id) {
            errors.push(
              `Pairing mismatch: bot #${bot.id} -> order #${order.orderNumber}, but order.assignedBotId = ${String(order.assignedBotId)}`
            );
          }
        }
      }
    }
    botMap.set(bot.id, bot);
  }

  for (const order of state.orders) {
    if (order.assignedBotId !== null) {
      const bot = botMap.get(order.assignedBotId);
      if (!bot) {
        errors.push(`Order #${order.orderNumber} references missing bot #${order.assignedBotId}`);
      } else if (bot.currentOrderId !== order.orderNumber || bot.status !== 'COOKING') {
        errors.push(
          `Pairing mismatch: order #${order.orderNumber} -> bot #${bot.id}, but bot.currentOrderId = ${String(bot.currentOrderId)}`
        );
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
