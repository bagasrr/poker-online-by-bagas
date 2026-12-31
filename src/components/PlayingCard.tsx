'use client';

import { type Card, formatRank, isRedSuit, suitSymbol } from '@/lib/games/capsa-banting/types';

interface PlayingCardProps {
  card: Card;
  selected?: boolean;
  recommended?: boolean;
  disabled?: boolean;
  size?: 'xs' | 'sm' | 'hand' | 'table';
  onClick?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PlayingCardProps['size']>, string> = {
  xs: 'w-[30px] h-[44px] text-[10px] rounded-[5px]',
  sm: 'w-[40px] h-[58px] text-xs rounded-md',
  table:
    'w-[48px] h-[70px] sm:w-[62px] sm:h-[90px] [@media(max-height:460px)]:w-[44px] [@media(max-height:460px)]:h-[62px] [@media(max-height:460px)]:text-xs text-sm rounded-lg',
  hand: 'w-[48px] h-[74px] sm:w-[66px] sm:h-[98px] md:w-[78px] md:h-[114px] [@media(max-height:460px)]:w-[48px] [@media(max-height:460px)]:h-[66px] [@media(max-height:460px)]:text-xs text-sm sm:text-base rounded-lg',
};

export function PlayingCard({
  card,
  selected = false,
  recommended = false,
  disabled = false,
  size = 'hand',
  onClick,
  className = '',
}: PlayingCardProps) {
  const red = isRedSuit(card.suit);
  const rank = formatRank(card.rank);
  const suit = suitSymbol(card.suit);
  const colorClass = red ? 'text-[var(--card-red)]' : 'text-[var(--card-black)]';

  const interactive = Boolean(onClick) && !disabled;
  const lifted = selected || recommended;
  const tagClass = `
    relative select-none shrink-0 flex flex-col justify-between
    bg-[var(--card-bg)] border border-[var(--card-border)] shadow-md
    transition-transform duration-150 ease-out
    ${SIZE_CLASSES[size]}
    ${colorClass}
    ${
      recommended
        ? '-translate-y-4 ring-2 ring-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.7)]'
        : selected
          ? '-translate-y-4 ring-2 ring-[var(--accent-gold)] shadow-xl'
          : ''
    }
    ${interactive ? 'cursor-pointer active:scale-95 md:hover:-translate-y-2' : 'cursor-default'}
    ${className}
  `;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={lifted}
        data-recommended={recommended ? 'true' : undefined}
        data-selected={selected ? 'true' : undefined}
        aria-label={`Kartu ${rank}${suit}${recommended ? ' (Saran)' : ''}`}
        className={tagClass}
      >
        <span className="flex flex-col items-start leading-none pl-1 pt-0.5 font-extrabold">
          <span>{rank}</span>
          <span className={size === 'xs' ? 'text-[9px]' : 'text-[11px] sm:text-xs'}>{suit}</span>
        </span>
        {size !== 'xs' && (
          <span
            aria-hidden="true"
            className="self-center pb-1 text-base sm:text-2xl opacity-90 leading-none"
          >
            {suit}
          </span>
        )}
      </button>
    );
  }

  return (
    <div aria-label={`Kartu ${rank}${suit}`} className={tagClass}>
      <span className="flex flex-col items-start leading-none pl-1 pt-0.5 font-extrabold">
        <span>{rank}</span>
        <span className={size === 'xs' ? 'text-[9px]' : 'text-[11px] sm:text-xs'}>{suit}</span>
      </span>
      {size !== 'xs' && (
        <span
          aria-hidden="true"
          className="self-center pb-1 text-base sm:text-2xl opacity-90 leading-none"
        >
          {suit}
        </span>
      )}
    </div>
  );
}
