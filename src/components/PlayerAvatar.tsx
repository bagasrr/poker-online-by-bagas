'use client';

import {
  AVATAR_LIST,
  type AvatarId,
  sanitizeAvatarId,
} from '@/lib/social/catalog';

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
};

function AvatarSvg({ id }: { id: AvatarId }) {
  switch (id) {
    case 'cat-orange':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#f59e0b" />
          {/* Ears */}
          <polygon points="15,26 20,10 30,20" fill="#fbbf24" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="49,26 44,10 34,20" fill="#fbbf24" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="18,24 21,14 27,20" fill="#fda4af" />
          <polygon points="46,24 43,14 37,20" fill="#fda4af" />
          {/* Head */}
          <ellipse cx="32" cy="37" rx="19" ry="16" fill="#fcd34d" stroke="#92400e" strokeWidth="2" />
          {/* Forehead stripes */}
          <path d="M28 22 v6 M32 21 v7 M36 22 v6" stroke="#b45309" strokeWidth="2.2" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="25" cy="36" r="2.7" fill="#1e293b" />
          <circle cx="39" cy="36" r="2.7" fill="#1e293b" />
          <circle cx="26" cy="35" r="0.9" fill="#ffffff" />
          <circle cx="40" cy="35" r="0.9" fill="#ffffff" />
          {/* Nose & smile */}
          <polygon points="32,40 29.5,38 34.5,38" fill="#fb7185" />
          <path d="M28 43 Q32 46 36 43" fill="none" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
          {/* Whiskers */}
          <path d="M12 37 h7 M12 41 h7 M45 37 h7 M45 41 h7" stroke="#92400e" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'cat-tuxedo':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#334155" />
          <polygon points="15,26 20,10 30,20" fill="#1e293b" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="49,26 44,10 34,20" fill="#1e293b" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="18,24 21,14 27,20" fill="#f472b6" />
          <polygon points="46,24 43,14 37,20" fill="#f472b6" />
          <ellipse cx="32" cy="37" rx="19" ry="16" fill="#0f172a" />
          {/* White tuxedo muzzle */}
          <path d="M22 39 Q32 32 42 39 Q43 52 32 53 Q21 52 22 39 Z" fill="#f8fafc" />
          <circle cx="25" cy="35" r="2.8" fill="#fde047" />
          <circle cx="39" cy="35" r="2.8" fill="#fde047" />
          <circle cx="25" cy="35" r="1.4" fill="#0f172a" />
          <circle cx="39" cy="35" r="1.4" fill="#0f172a" />
          <polygon points="32,41 29.5,39 34.5,39" fill="#fb7185" />
          <path d="M28 45 Q32 48 36 45" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'cat-cool':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#7c3aed" />
          <polygon points="15,26 20,10 30,20" fill="#f8fafc" stroke="#4c1d95" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="49,26 44,10 34,20" fill="#f8fafc" stroke="#4c1d95" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="32" cy="37" rx="19" ry="16" fill="#f8fafc" stroke="#4c1d95" strokeWidth="2" />
          {/* Sunglasses */}
          <rect x="17" y="30" width="13" height="9" rx="3" fill="#0f172a" />
          <rect x="34" y="30" width="13" height="9" rx="3" fill="#0f172a" />
          <line x1="30" y1="34" x2="34" y2="34" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="20" y1="33" x2="25" y2="33" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="37" y1="33" x2="42" y2="33" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
          {/* Smirk */}
          <path d="M27 44 Q33 47 38 43" fill="none" stroke="#4c1d95" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'shiba':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#ea580c" />
          <polygon points="14,28 19,11 29,21" fill="#fb923c" stroke="#7c2d12" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="50,28 45,11 35,21" fill="#fb923c" stroke="#7c2d12" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="32" cy="37" rx="20" ry="16" fill="#fb923c" />
          <ellipse cx="32" cy="43" rx="14" ry="10" fill="#fff7ed" />
          {/* Shiba eyebrows */}
          <ellipse cx="25" cy="31" rx="2.5" ry="1.4" fill="#fff7ed" />
          <ellipse cx="39" cy="31" rx="2.5" ry="1.4" fill="#fff7ed" />
          <circle cx="25" cy="36" r="2.5" fill="#1c1917" />
          <circle cx="39" cy="36" r="2.5" fill="#1c1917" />
          <ellipse cx="32" cy="40" rx="3.2" ry="2.2" fill="#1c1917" />
          <path d="M27 45 Q32 49 37 45" fill="none" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'panda':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#0f766e" />
          <circle cx="18" cy="20" r="7" fill="#0f172a" />
          <circle cx="46" cy="20" r="7" fill="#0f172a" />
          <ellipse cx="32" cy="37" rx="19" ry="16" fill="#f8fafc" />
          <ellipse cx="24" cy="36" rx="5.5" ry="6.5" transform="rotate(-14 24 36)" fill="#0f172a" />
          <ellipse cx="40" cy="36" rx="5.5" ry="6.5" transform="rotate(14 40 36)" fill="#0f172a" />
          <circle cx="25" cy="35" r="2" fill="#ffffff" />
          <circle cx="39" cy="35" r="2" fill="#ffffff" />
          <ellipse cx="32" cy="41" rx="3" ry="2" fill="#0f172a" />
          <path d="M28 45 Q32 48 36 45" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'fox':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#dc2626" />
          <polygon points="14,27 18,9 30,21" fill="#f97316" stroke="#7f1d1d" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="50,27 46,9 34,21" fill="#f97316" stroke="#7f1d1d" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="14,34 32,53 50,34 45,22 19,22" fill="#f97316" />
          <polygon points="15,35 32,53 26,38" fill="#fff7ed" />
          <polygon points="49,35 32,53 38,38" fill="#fff7ed" />
          <circle cx="25" cy="33" r="2.4" fill="#1c1917" />
          <circle cx="39" cy="33" r="2.4" fill="#1c1917" />
          <circle cx="32" cy="46" r="3" fill="#1c1917" />
        </svg>
      );

    case 'owl':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#4f46e5" />
          <ellipse cx="32" cy="38" rx="19" ry="17" fill="#92400e" />
          <polygon points="17,24 14,14 25,21" fill="#78350f" />
          <polygon points="47,24 50,14 39,21" fill="#78350f" />
          <circle cx="24" cy="35" r="7.5" fill="#fef3c7" />
          <circle cx="40" cy="35" r="7.5" fill="#fef3c7" />
          <circle cx="24" cy="35" r="3.6" fill="#0f172a" />
          <circle cx="40" cy="35" r="3.6" fill="#0f172a" />
          <circle cx="25.2" cy="33.8" r="1.2" fill="#ffffff" />
          <circle cx="41.2" cy="33.8" r="1.2" fill="#ffffff" />
          <polygon points="32,46 28,39 36,39" fill="#f59e0b" />
        </svg>
      );

    case 'robot':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="#0284c7" />
          <line x1="32" y1="12" x2="32" y2="21" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="11" r="3.5" fill="#fde047" />
          <rect x="16" y="21" width="32" height="28" rx="7" fill="#e2e8f0" stroke="#0369a1" strokeWidth="2.2" />
          <rect x="20" y="27" width="24" height="10" rx="4" fill="#0f172a" />
          <circle cx="26" cy="32" r="2.8" fill="#38bdf8" />
          <circle cx="38" cy="32" r="2.8" fill="#38bdf8" />
          <rect x="25" y="41" width="14" height="3.5" rx="1.75" fill="#0369a1" />
        </svg>
      );
  }
}

interface PlayerAvatarProps {
  avatar?: AvatarId;
  avatarUrl?: string | null;
  alt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export function PlayerAvatar({
  avatar,
  avatarUrl,
  alt = 'Avatar pemain',
  size = 'md',
  className = '',
}: PlayerAvatarProps) {
  const safeId = sanitizeAvatarId(avatar);

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 ring-2 ring-white/25 bg-black/30 select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={alt}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <AvatarSvg id={safeId} />
      )}
    </div>
  );
}

interface AvatarPickerProps {
  value: AvatarId;
  onChange: (next: AvatarId) => void;
}

export function AvatarPicker({ value, onChange }: AvatarPickerProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-[var(--text-muted)]">Pilih Avatar</p>
      <div
        role="radiogroup"
        aria-label="Pilih avatar pemain"
        className="flex flex-wrap items-center gap-2"
      >
        {AVATAR_LIST.map((item) => {
          const selected = value === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={item.label}
              title={item.label}
              data-testid={`avatar-opt-${item.id}`}
              onClick={() => onChange(item.id)}
              className={`p-0.5 rounded-full transition ${
                selected
                  ? 'ring-2 ring-[var(--accent-gold)] scale-110 shadow-[0_0_12px_rgba(212,175,55,0.65)]'
                  : 'opacity-75 hover:opacity-100 hover:scale-105'
              }`}
            >
              <PlayerAvatar avatar={item.id} size="sm" className="ring-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
