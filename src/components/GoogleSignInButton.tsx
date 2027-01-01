'use client';

import { useEffect, useRef, useState } from 'react';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    nonce?: string;
    ux_mode?: 'popup' | 'redirect';
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      logo_alignment?: 'left' | 'center';
      width?: number;
      locale?: string;
    },
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let gsiLoadPromise: Promise<boolean> | null = null;

function loadGsiScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.google?.accounts?.id) return Promise.resolve(true);
  if (gsiLoadPromise) return gsiLoadPromise;

  gsiLoadPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`,
    );
    if (existing) {
      if (window.google?.accounts?.id) {
        resolve(true);
        return;
      }
      existing.addEventListener('load', () => resolve(Boolean(window.google?.accounts?.id)), {
        once: true,
      });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.accounts?.id));
    script.onerror = () => {
      gsiLoadPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}

async function generateNoncePair(): Promise<{ rawNonce: string; hashedNonce: string }> {
  const bytes = new Uint8Array(24);
  window.crypto.getRandomValues(bytes);
  const rawNonce = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const encoded = new TextEncoder().encode(rawNonce);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  const hashedNonce = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
  return { rawNonce, hashedNonce };
}

interface GoogleSignInButtonProps {
  clientId: string;
  disabled?: boolean;
  onIdToken: (idToken: string, rawNonce: string) => void | Promise<void>;
  onFallbackClick?: () => void;
}

/**
 * Renders Google's official Identity Services popup button directly on FeltCrew's origin
 * so the Google consent/account chooser displays FeltCrew instead of supabase.co.
 * Falls back cleanly to standard OAuth redirect if GIS is blocked (e.g. ad-blocker).
 */
export function GoogleSignInButton({
  clientId,
  disabled = false,
  onIdToken,
  onFallbackClick,
}: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const callbackRef = useRef(onIdToken);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    callbackRef.current = onIdToken;
  }, [onIdToken]);

  useEffect(() => {
    let active = true;

    const setup = async () => {
      if (typeof window === 'undefined' || !window.crypto?.subtle) {
        if (active) setFallbackMode(true);
        return;
      }

      const loaded = await loadGsiScript();
      if (!active) return;
      const gsi = window.google?.accounts?.id;
      const container = containerRef.current;
      if (!loaded || !gsi || !container) {
        setFallbackMode(true);
        return;
      }

      try {
        const { rawNonce, hashedNonce } = await generateNoncePair();
        if (!active) return;

        gsi.initialize({
          client_id: clientId,
          nonce: hashedNonce,
          ux_mode: 'popup',
          auto_select: false,
          callback: (resp) => {
            if (resp.credential) {
              void callbackRef.current(resp.credential, rawNonce);
            }
          },
        });

        container.innerHTML = '';
        const targetWidth = Math.min(380, Math.max(240, container.clientWidth || 320));
        gsi.renderButton(container, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: targetWidth,
          locale: 'id',
        });
      } catch {
        if (active) setFallbackMode(true);
      }
    };

    void setup();
    return () => {
      active = false;
    };
  }, [clientId]);

  if (fallbackMode) {
    return (
      <button
        type="button"
        data-testid="auth-google-btn"
        disabled={disabled}
        onClick={onFallbackClick}
        className="w-full py-3.5 px-4 rounded-xl font-extrabold text-sm bg-white text-[#171a1f] hover:bg-white/92 disabled:opacity-50 transition flex items-center justify-center gap-2.5 shadow-lg"
      >
        <span>Lanjutkan dengan Google</span>
      </button>
    );
  }

  return (
    <div
      data-testid="auth-google-gis"
      className={`w-full flex justify-center min-h-[44px] ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      }`}
    >
      <div ref={containerRef} className="w-full flex justify-center" />
    </div>
  );
}
