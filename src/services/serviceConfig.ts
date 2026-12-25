import type { Clock } from '../engine/types';

export interface ServiceConfig {
  clock: Clock;
  authLatencyMs: number;
  paymentLatencyMs: number;
  menuLatencyMs: number;
}

const DEFAULT_CONFIG: ServiceConfig = {
  clock: () => Date.now(),
  authLatencyMs: 0,
  paymentLatencyMs: 0,
  menuLatencyMs: 0,
};

let activeConfig: ServiceConfig = { ...DEFAULT_CONFIG };

export function getServiceConfig(): ServiceConfig {
  return activeConfig;
}

/**
 * Configure service clock and optional UI feedback latencies.
 * Defaults to 0ms everywhere so unit tests stay strictly deterministic.
 */
export function configureServices(overrides: Partial<ServiceConfig>): void {
  activeConfig = { ...activeConfig, ...overrides };
}

export function resetServiceConfig(): void {
  activeConfig = { ...DEFAULT_CONFIG };
}

export function getNow(): number {
  return activeConfig.clock();
}

export async function waitLatency(ms: number): Promise<void> {
  if (ms <= 0) {
    return;
  }
  await new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}
