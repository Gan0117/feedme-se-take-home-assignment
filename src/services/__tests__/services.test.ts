import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  authApi,
  AuthServiceError,
  botApi,
  menuApi,
  orderApi,
  resetServiceConfig,
  systemApi,
} from '../index';
import { disposeSyncTransport, STORAGE_KEYS } from '../../store/syncStore';

describe('Mock API Service Layer & Cross-Tab Sync Store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-25T10:00:00.000Z'));
    window.localStorage.clear();
    window.sessionStorage.clear();
    disposeSyncTransport();
    resetServiceConfig();
  });

  afterEach(() => {
    disposeSyncTransport();
    vi.useRealTimers();
  });

  it('supports seeded demo logins, signup, validation errors, and role enforcement', async () => {
    const manager = await authApi.loginAsDemo('manager');
    expect(manager.role).toBe('MANAGER');
    expect(manager.isSeeded).toBe(true);
    expect(authApi.getCurrentSession()?.email).toBe('manager@feedme.demo');

    // Role mismatch blocked
    await expect(
      authApi.login({
        email: 'normal@feedme.demo',
        password: 'demo',
        expectedRole: 'MANAGER',
      })
    ).rejects.toBeInstanceOf(AuthServiceError);

    // Signup custom VIP customer
    const customVip = await authApi.signup({
      name: 'Aina VIP',
      email: 'aina@example.com',
      password: 'secret',
      role: 'CUSTOMER',
      tier: 'VIP',
    });
    expect(customVip.tier).toBe('VIP');
    expect(customVip.isSeeded).toBe(false);

    // Duplicate email rejected
    await expect(
      authApi.signup({
        name: 'Aina Again',
        email: 'aina@example.com',
        password: 'secret',
        role: 'CUSTOMER',
        tier: 'NORMAL',
      })
    ).rejects.toThrow(/already exists/i);

    await authApi.logout();
    expect(authApi.getCurrentSession()).toBeNull();
  });

  it('lists and filters menu items via menuApi', async () => {
    const all = await menuApi.listMenuItems();
    expect(all.length).toBeGreaterThanOrEqual(10);

    const burgers = await menuApi.listMenuItems({ category: 'Burgers' });
    expect(burgers.every((item) => item.category === 'Burgers')).toBe(true);

    const fries = await menuApi.listMenuItems({ search: 'crinkle' });
    expect(fries.map((i) => i.id)).toContain('side-fries');
  });

  it('serializes concurrent orders with unique monotonic orderNumbers and runs bot lifecycle', async () => {
    const [o1, o2, o3] = await Promise.all([
      orderApi.createQuickDemoOrder('NORMAL'),
      orderApi.createQuickDemoOrder('VIP'),
      orderApi.processMockPayment(
        {
          customerId: 'demo-vip',
          customerName: 'Demo VIP',
          customerTier: 'VIP',
          items: [{ id: 'burger-classic', name: 'Classic Beef Burger', unitPrice: 12.9, quantity: 1 }],
          totalAmount: 13.67,
        },
        'duitnow'
      ),
    ]);

    const numbers = [o1.orderNumber, o2.orderNumber, o3.order.orderNumber].sort((a, b) => a - b);
    expect(numbers).toEqual([1, 2, 3]);
    expect(o3.transactionRef).toMatch(/^FM-\d{4}-DUITNOW$/);

    await botApi.setBotCount(2);
    const afterStart = systemApi.getWorldState();
    expect(afterStart.bots.length).toBe(2);
    expect(afterStart.bots.every((b) => b.status === 'COOKING')).toBe(true);

    // Cancel one order via API
    const cancelRes = await orderApi.cancelOrder(o1.orderNumber);
    expect(cancelRes.cancelled).toBe(true);

    // Advance clock 10s and reconcile
    vi.advanceTimersByTime(10_000);
    await botApi.reconcileBots();
    const afterDone = systemApi.getWorldState();
    expect(afterDone.orders.filter((o) => o.status === 'COMPLETE').length).toBe(2);
    expect(afterDone.orders.filter((o) => o.status === 'CANCELLED').length).toBe(1);
  });

  it('resetDemo clears orders/bots/logs/non-seeded accounts and notifies reset listeners', async () => {
    await authApi.signup({
      name: 'Temp Customer',
      email: 'temp@example.com',
      password: 'pass',
      role: 'CUSTOMER',
      tier: 'NORMAL',
    });

    await orderApi.createQuickDemoOrder('NORMAL');
    await botApi.addBot();

    const resetSpy = vi.fn();
    const unsubscribe = systemApi.subscribeReset(resetSpy);

    const resetState = await systemApi.resetDemo();
    expect(resetState.orders).toEqual([]);
    expect(resetState.bots).toEqual([]);
    expect(resetState.eventLog).toEqual([]);
    expect(resetState.nextOrderNumber).toBe(1);
    expect(resetSpy).toHaveBeenCalledTimes(1);

    // Non-seeded account removed; seeded demo account still works
    await expect(
      authApi.login({ email: 'temp@example.com', password: 'pass' })
    ).rejects.toBeInstanceOf(AuthServiceError);

    const seeded = await authApi.loginAsDemo('vip');
    expect(seeded.tier).toBe('VIP');

    unsubscribe();
  });

  it('propagates updates via window storage event fallback when sibling tab writes localStorage', () => {
    const stateSpy = vi.fn();
    const unsubscribe = systemApi.subscribeWorldState(stateSpy);

    const externalState = {
      version: 9,
      nextOrderNumber: 2,
      nextBotId: 1,
      orders: [],
      bots: [],
      eventLog: [{ id: 'ext-1', timestamp: Date.now(), message: 'External event' }],
    };

    window.localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(externalState));
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEYS.STATE }));

    expect(stateSpy).toHaveBeenCalledTimes(1);
    expect(stateSpy.mock.calls[0][0].version).toBe(9);

    unsubscribe();
  });
});
