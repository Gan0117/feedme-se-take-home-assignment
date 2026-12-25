import { resetWorldState } from '../engine/orderEngine';
import type { WorldState } from '../engine/types';
import {
  isBroadcastChannelSupported,
  mutateWorldState,
  readWorldState,
  resetAccounts,
  subscribeReset,
  subscribeWorldState,
  type ResetListener,
  type WorldStateListener,
} from '../store/syncStore';

export const systemApi = {
  getWorldState(): WorldState {
    return readWorldState();
  },

  subscribeWorldState(listener: WorldStateListener): () => void {
    return subscribeWorldState(listener);
  },

  subscribeReset(listener: ResetListener): () => void {
    return subscribeReset(listener);
  },

  isBroadcastSyncActive(): boolean {
    return isBroadcastChannelSupported();
  },

  async resetDemo(): Promise<WorldState> {
    resetAccounts();
    return mutateWorldState(
      (current) => {
        const fresh = resetWorldState(current.version);
        return { state: fresh, result: fresh };
      },
      { isReset: true }
    );
  },
};
