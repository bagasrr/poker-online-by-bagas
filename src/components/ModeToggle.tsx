'use client';

import { useEffect, useState } from 'react';
import type { AppMode } from '@/lib/games/capsa-banting/types';

interface ModeToggleProps {
  currentMode?: AppMode;
  onSwitched?: (mode: 'dev' | 'test') => void;
  compact?: boolean;
}

export function ModeToggle({ currentMode, onSwitched, compact = false }: ModeToggleProps) {
  const [canToggle, setCanToggle] = useState(false);
  const [mode, setMode] = useState<AppMode>(currentMode ?? 'prod');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void fetch('/api/mode', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { mode?: AppMode; canToggle?: boolean } | null) => {
        if (!active || !data) return;
        setCanToggle(Boolean(data.canToggle));
        if (data.mode) setMode(data.mode);
      })
      .catch(() => {
        // Hide toggle if endpoint unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (currentMode) setMode(currentMode);
  }, [currentMode]);

  if (!canToggle) return null;

  const switchTo = async (next: 'dev' | 'test') => {
    if (busy || mode === next) return;
    setBusy(true);
    try {
      const res = await fetch('/api/mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: next }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { mode: 'dev' | 'test' };
      setMode(data.mode);
      onSwitched?.(data.mode);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      data-testid="mode-toggle"
      role="group"
      aria-label="Pilih mode aplikasi"
      className={`inline-flex items-center rounded-lg bg-black/40 border border-white/15 p-0.5 shrink-0 ${
        compact ? 'text-[9px] sm:text-[10px]' : 'text-[11px]'
      }`}
    >
      <button
        type="button"
        disabled={busy}
        aria-pressed={mode === 'dev'}
        onClick={() => void switchTo('dev')}
        className={`px-2 py-0.5 rounded-md font-extrabold uppercase tracking-wider transition ${
          mode === 'dev'
            ? 'bg-amber-500 text-[#0c2118]'
            : 'text-[var(--text-muted)] hover:text-white'
        }`}
      >
        Dev
      </button>
      <button
        type="button"
        disabled={busy}
        aria-pressed={mode === 'test'}
        onClick={() => void switchTo('test')}
        className={`px-2 py-0.5 rounded-md font-extrabold uppercase tracking-wider transition ${
          mode === 'test'
            ? 'bg-emerald-500 text-[#072116]'
            : 'text-[var(--text-muted)] hover:text-white'
        }`}
      >
        Test
      </button>
    </div>
  );
}
