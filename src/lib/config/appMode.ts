import type { AppMode } from '@/lib/games/capsa-banting/types';

// ponytail: in-memory runtime toggle strictly for local dev/test sessions when env APP_MODE is 'dev' or 'test';
// production (APP_MODE=prod or unset) never reads or accepts overrides.
const globalModeStore = globalThis as typeof globalThis & {
  __pokerModeOverride?: 'dev' | 'test';
};

export function getBaseEnvMode(): AppMode {
  const raw = (process.env.APP_MODE ?? '').trim().toLowerCase();
  if (raw === 'dev' || raw === 'test' || raw === 'prod') {
    return raw;
  }
  return 'prod';
}

export function canToggleAppMode(): boolean {
  const base = getBaseEnvMode();
  return base === 'dev' || base === 'test';
}

export function getAppMode(): AppMode {
  const base = getBaseEnvMode();
  if (base === 'prod') return 'prod';
  return globalModeStore.__pokerModeOverride ?? base;
}

export function setRuntimeAppMode(next: 'dev' | 'test'): boolean {
  if (!canToggleAppMode()) return false;
  globalModeStore.__pokerModeOverride = next;
  return true;
}

export function isDevMode(mode: AppMode = getAppMode()): boolean {
  return mode === 'dev';
}
