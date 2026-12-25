import { createInitialWorldState } from '../engine/orderEngine';
import type { UserAccount, UserSession, WorldState } from '../engine/types';
import { SEEDED_ACCOUNTS } from '../mocks/accounts.mock';

export const STORAGE_KEYS = {
  STATE: 'feedme_state_v1',
  ACCOUNTS: 'feedme_accounts_v1',
  SESSION: 'feedme_session_v1',
} as const;

export const BROADCAST_CHANNEL_NAME = 'feedme-order-controller';
export const STATE_LOCK_NAME = 'feedme-state-lock';

type SyncMessage =
  | { type: 'STATE_UPDATED'; version: number; state: WorldState }
  | { type: 'ACCOUNTS_UPDATED' }
  | { type: 'DEMO_RESET'; version: number; state: WorldState };

export type WorldStateListener = (state: WorldState, meta: { isReset: boolean }) => void;
export type ResetListener = () => void;

const stateListeners = new Set<WorldStateListener>();
const resetListeners = new Set<ResetListener>();

let channel: BroadcastChannel | null = null;
let storageListenerAttached = false;
let inMemoryFallbackState: WorldState = createInitialWorldState();
let lastObservedVersion = 0;

function safeLocalStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function safeSessionStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function isBroadcastChannelSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.BroadcastChannel === 'function';
}

function isValidWorldState(value: unknown): value is WorldState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<WorldState>;
  return (
    typeof candidate.version === 'number' &&
    typeof candidate.nextOrderNumber === 'number' &&
    typeof candidate.nextBotId === 'number' &&
    Array.isArray(candidate.orders) &&
    Array.isArray(candidate.bots) &&
    Array.isArray(candidate.eventLog)
  );
}

function isCleanResetState(state: WorldState): boolean {
  return (
    state.orders.length === 0 &&
    state.bots.length === 0 &&
    state.eventLog.length === 0 &&
    state.nextOrderNumber === 1 &&
    state.nextBotId === 1
  );
}

function notifyState(state: WorldState, isReset: boolean): void {
  lastObservedVersion = state.version;
  inMemoryFallbackState = state;
  for (const listener of stateListeners) {
    listener(state, { isReset });
  }
  if (isReset) {
    for (const listener of resetListeners) {
      listener();
    }
  }
}

function postSyncMessage(message: SyncMessage): void {
  if (!isBroadcastChannelSupported()) {
    return;
  }
  try {
    if (channel) {
      channel.postMessage(message);
    } else {
      const tempChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      tempChannel.postMessage(message);
      tempChannel.close();
    }
  } catch {
    // Graceful fallback to window storage event
  }
}

function handleChannelMessage(event: MessageEvent<unknown>): void {
  const data = event.data as Partial<SyncMessage> | null;
  if (!data || typeof data.type !== 'string') {
    return;
  }
  if (data.type === 'DEMO_RESET' && isValidWorldState(data.state)) {
    notifyState(data.state, true);
    return;
  }
  if (data.type === 'STATE_UPDATED' && isValidWorldState(data.state)) {
    if (data.state.version >= lastObservedVersion) {
      notifyState(data.state, false);
    }
  }
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key === STORAGE_KEYS.STATE) {
    const previousVersion = lastObservedVersion;
    const nextState = readWorldState();
    const looksLikeReset =
      nextState.version > previousVersion && isCleanResetState(nextState);
    if (nextState.version !== previousVersion || looksLikeReset) {
      notifyState(nextState, looksLikeReset);
    }
  }
}

function ensureTransportActive(): void {
  if (typeof window === 'undefined') {
    return;
  }
  if (!channel && isBroadcastChannelSupported()) {
    try {
      channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      channel.addEventListener('message', handleChannelMessage);
    } catch {
      channel = null;
    }
  }
  if (!storageListenerAttached) {
    window.addEventListener('storage', handleStorageEvent);
    storageListenerAttached = true;
  }
}

function teardownTransportIfIdle(): void {
  if (stateListeners.size > 0 || resetListeners.size > 0) {
    return;
  }
  if (channel) {
    channel.removeEventListener('message', handleChannelMessage);
    channel.close();
    channel = null;
  }
  if (storageListenerAttached && typeof window !== 'undefined') {
    window.removeEventListener('storage', handleStorageEvent);
    storageListenerAttached = false;
  }
}

/**
 * Fully tears down cross-tab listeners and resets in-memory sync cache (for tests).
 */
export function disposeSyncTransport(): void {
  stateListeners.clear();
  resetListeners.clear();
  teardownTransportIfIdle();
  inMemoryFallbackState = createInitialWorldState();
  lastObservedVersion = 0;
}

/**
 * Serializes cross-tab mutations using Web Locks API when available,
 * gracefully falling back to local execution when unavailable.
 */
export async function withStateLock<T>(operation: () => T | Promise<T>): Promise<T> {
  if (
    typeof navigator !== 'undefined' &&
    'locks' in navigator &&
    navigator.locks &&
    typeof navigator.locks.request === 'function'
  ) {
    return navigator.locks.request(STATE_LOCK_NAME, async () => operation());
  }
  return Promise.resolve(operation());
}

/**
 * Reads canonical WorldState from localStorage sync transport.
 */
export function readWorldState(): WorldState {
  const storage = safeLocalStorage();
  if (!storage) {
    return inMemoryFallbackState;
  }
  const raw = storage.getItem(STORAGE_KEYS.STATE);
  if (!raw) {
    const initial = createInitialWorldState();
    inMemoryFallbackState = initial;
    lastObservedVersion = initial.version;
    return initial;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isValidWorldState(parsed)) {
      inMemoryFallbackState = parsed;
      lastObservedVersion = parsed.version;
      return parsed;
    }
  } catch {
    // Fall back safely if storage payload is corrupted
  }
  const fallback = createInitialWorldState();
  inMemoryFallbackState = fallback;
  lastObservedVersion = fallback.version;
  return fallback;
}

function writeWorldState(state: WorldState, isReset: boolean): void {
  const storage = safeLocalStorage();
  if (storage) {
    try {
      storage.setItem(STORAGE_KEYS.STATE, JSON.stringify(state));
    } catch {
      // Storage quota or restricted privacy mode; keep in-memory state consistent
    }
  }
  notifyState(state, isReset);
  postSyncMessage({
    type: isReset ? 'DEMO_RESET' : 'STATE_UPDATED',
    version: state.version,
    state,
  });
}

/**
 * Atomically reads WorldState under the cross-tab Web Lock, applies a pure transition,
 * persists ONLY if mutated, and broadcasts to sibling tabs.
 */
export async function mutateWorldState<R>(
  updater: (current: WorldState) => { state: WorldState; result: R },
  options?: { isReset?: boolean }
): Promise<R> {
  return withStateLock(() => {
    const current = readWorldState();
    const { state: next, result } = updater(current);
    const isReset = options?.isReset === true;

    if (isReset || next.version !== current.version) {
      writeWorldState(next, isReset);
    }
    return result;
  });
}

/**
 * Subscribes to WorldState updates from this tab and sibling tabs.
 * Automatically cleans up BroadcastChannel and storage listeners when last subscriber unmounts.
 */
export function subscribeWorldState(listener: WorldStateListener): () => void {
  ensureTransportActive();
  stateListeners.add(listener);
  return () => {
    stateListeners.delete(listener);
    teardownTransportIfIdle();
  };
}

/**
 * Subscribes strictly to cross-tab Reset Demo events.
 */
export function subscribeReset(listener: ResetListener): () => void {
  ensureTransportActive();
  resetListeners.add(listener);
  return () => {
    resetListeners.delete(listener);
    teardownTransportIfIdle();
  };
}

/**
 * Reads mock accounts registry from localStorage, always ensuring seeded demo accounts exist.
 */
export function readAccounts(): UserAccount[] {
  const storage = safeLocalStorage();
  if (!storage) {
    return SEEDED_ACCOUNTS.map((a) => ({ ...a }));
  }
  const raw = storage.getItem(STORAGE_KEYS.ACCOUNTS);
  if (!raw) {
    const seeded = SEEDED_ACCOUNTS.map((a) => ({ ...a }));
    writeAccounts(seeded);
    return seeded;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const validAccounts = parsed.filter(
        (item): item is UserAccount =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as UserAccount).id === 'string' &&
          typeof (item as UserAccount).email === 'string' &&
          typeof (item as UserAccount).role === 'string'
      );
      // Merge in any missing seeded demo account
      const existingEmails = new Set(validAccounts.map((a) => a.email.toLowerCase()));
      const merged = [
        ...SEEDED_ACCOUNTS.filter((seed) => !existingEmails.has(seed.email.toLowerCase())).map(
          (a) => ({ ...a })
        ),
        ...validAccounts,
      ];
      return merged;
    }
  } catch {
    // Fall through to reseed
  }
  const seeded = SEEDED_ACCOUNTS.map((a) => ({ ...a }));
  writeAccounts(seeded);
  return seeded;
}

export function writeAccounts(accounts: UserAccount[]): void {
  const storage = safeLocalStorage();
  if (storage) {
    try {
      storage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }
  postSyncMessage({ type: 'ACCOUNTS_UPDATED' });
}

export function resetAccounts(): void {
  writeAccounts(SEEDED_ACCOUNTS.map((a) => ({ ...a })));
}

/**
 * Per-tab session storage so Tab 1 (Customer) and Tab 2 (Manager) run simultaneously.
 */
export function readSession(): UserSession | null {
  const storage = safeSessionStorage();
  if (!storage) {
    return null;
  }
  const raw = storage.getItem(STORAGE_KEYS.SESSION);
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof (parsed as UserSession).id === 'string' &&
      typeof (parsed as UserSession).email === 'string' &&
      typeof (parsed as UserSession).role === 'string'
    ) {
      return parsed as UserSession;
    }
  } catch {
    return null;
  }
  return null;
}

export function writeSession(session: UserSession | null): void {
  const storage = safeSessionStorage();
  if (!storage) {
    return;
  }
  if (session === null) {
    storage.removeItem(STORAGE_KEYS.SESSION);
  } else {
    storage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  }
}
