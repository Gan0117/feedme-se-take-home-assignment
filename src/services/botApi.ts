import {
  addBot as engineAddBot,
  reconcile as engineReconcile,
  removeBot as engineRemoveBot,
  setBotCount as engineSetBotCount,
} from '../engine/orderEngine';
import type { WorldState } from '../engine/types';
import { mutateWorldState } from '../store/syncStore';
import { getNow } from './serviceConfig';

export const botApi = {
  async addBot(): Promise<WorldState> {
    const now = getNow();
    return mutateWorldState((current) => {
      const next = engineAddBot(current, now);
      return { state: next, result: next };
    });
  },

  async removeBot(): Promise<WorldState> {
    const now = getNow();
    return mutateWorldState((current) => {
      const next = engineRemoveBot(current, now);
      return { state: next, result: next };
    });
  },

  async setBotCount(count: number): Promise<WorldState> {
    const now = getNow();
    return mutateWorldState((current) => {
      const next = engineSetBotCount(current, count, now);
      return { state: next, result: next };
    });
  },

  async reconcileBots(now?: number): Promise<WorldState> {
    const timestamp = now ?? getNow();
    return mutateWorldState((current) => {
      const next = engineReconcile(current, timestamp);
      return { state: next, result: next };
    });
  },
};
