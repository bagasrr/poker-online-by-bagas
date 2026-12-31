import type { AppMode } from '@/lib/games/capsa-banting/types';

/**
 * Resolves server-side APP_MODE strictly from process.env.
 * Safe default is 'prod' so opponent cards and bots are never accidentally exposed.
 */
export function getAppMode(): AppMode {
  const raw = (process.env.APP_MODE ?? '').trim().toLowerCase();
  if (raw === 'dev' || raw === 'test' || raw === 'prod') {
    return raw;
  }
  return 'prod';
}

export function isDevMode(mode: AppMode = getAppMode()): boolean {
  return mode === 'dev';
}
