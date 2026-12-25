import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { hasOverdueBot } from '../engine/selectors';
import type { WorldState } from '../engine/types';
import { botApi, systemApi } from '../services';

interface WorldStateContextValue {
  worldState: WorldState;
  now: number;
  isBroadcastSync: boolean;
  announcement: string;
  announce: (message: string) => void;
}

const WorldStateContext = createContext<WorldStateContextValue | null>(null);

export function WorldStateProvider({ children }: { children: ReactNode }) {
  const [worldState, setWorldState] = useState<WorldState>(() => systemApi.getWorldState());
  const [now, setNow] = useState<number>(() => Date.now());
  const [announcement, setAnnouncement] = useState<string>('');
  const stateRef = useRef<WorldState>(worldState);
  const reconcilingRef = useRef<boolean>(false);

  stateRef.current = worldState;

  const isBroadcastSync = useMemo(() => systemApi.isBroadcastSyncActive(), []);

  const announce = useCallback((message: string) => {
    setAnnouncement(message);
  }, []);

  useEffect(() => {
    // Catch up immediately on mount in case bots completed while tab was closed
    const initialNow = Date.now();
    setNow(initialNow);
    const current = systemApi.getWorldState();
    setWorldState(current);
    stateRef.current = current;

    if (hasOverdueBot(current, initialNow)) {
      void botApi.reconcileBots(initialNow);
    }

    const unsubscribe = systemApi.subscribeWorldState((nextState) => {
      stateRef.current = nextState;
      setWorldState(nextState);
      setNow(Date.now());
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Lightweight 100ms clock tick for smooth countdowns; ONLY active while at least one bot is COOKING.
  // NEVER writes per-tick countdowns to localStorage; calls reconcileBots ONLY when a bot is overdue.
  const hasCookingBots = worldState.bots.some((bot) => bot.status === 'COOKING');

  useEffect(() => {
    if (!hasCookingBots) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const currentNow = Date.now();
      setNow(currentNow);

      if (!reconcilingRef.current && hasOverdueBot(stateRef.current, currentNow)) {
        reconcilingRef.current = true;
        void botApi.reconcileBots(currentNow).finally(() => {
          reconcilingRef.current = false;
        });
      }
    }, 100);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [hasCookingBots]);

  const value = useMemo<WorldStateContextValue>(
    () => ({
      worldState,
      now,
      isBroadcastSync,
      announcement,
      announce,
    }),
    [worldState, now, isBroadcastSync, announcement, announce]
  );

  return (
    <WorldStateContext.Provider value={value}>
      {children}
      {/* Single polite live region for discrete transitions only */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </WorldStateContext.Provider>
  );
}

export function useWorldState(): WorldStateContextValue {
  const ctx = useContext(WorldStateContext);
  if (!ctx) {
    throw new Error('useWorldState must be used within a WorldStateProvider');
  }
  return ctx;
}
