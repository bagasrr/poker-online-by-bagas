import { afterEach, describe, expect, it } from 'vitest';
import { canToggleAppMode, getAppMode, setRuntimeAppMode } from '../appMode';

const originalMode = process.env.APP_MODE;
const g = globalThis as typeof globalThis & { __pokerModeOverride?: 'dev' | 'test' };

afterEach(() => {
  if (originalMode === undefined) delete process.env.APP_MODE;
  else process.env.APP_MODE = originalMode;
  delete g.__pokerModeOverride;
});

describe('APP_MODE config & runtime toggle', () => {
  it('defaults to prod and blocks runtime toggle when unset or prod', () => {
    delete process.env.APP_MODE;
    expect(getAppMode()).toBe('prod');
    expect(canToggleAppMode()).toBe(false);
    expect(setRuntimeAppMode('dev')).toBe(false);
    expect(getAppMode()).toBe('prod');

    process.env.APP_MODE = 'prod';
    expect(canToggleAppMode()).toBe(false);
    expect(setRuntimeAppMode('dev')).toBe(false);
    expect(getAppMode()).toBe('prod');
  });

  it('allows toggling between dev and test when base env is dev or test', () => {
    process.env.APP_MODE = 'dev';
    expect(getAppMode()).toBe('dev');
    expect(canToggleAppMode()).toBe(true);
    expect(setRuntimeAppMode('test')).toBe(true);
    expect(getAppMode()).toBe('test');
    expect(setRuntimeAppMode('dev')).toBe(true);
    expect(getAppMode()).toBe('dev');

    delete g.__pokerModeOverride;
    process.env.APP_MODE = 'test';
    expect(getAppMode()).toBe('test');
    expect(canToggleAppMode()).toBe(true);
    expect(setRuntimeAppMode('dev')).toBe(true);
    expect(getAppMode()).toBe('dev');
  });
});
