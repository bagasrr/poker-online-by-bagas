'use client';

import { useEffect, useState } from 'react';

interface TitleSlide {
  prefix: string;
  title: string;
}

const SLIDES: TitleSlide[] = [
  { prefix: 'POKER', title: 'BIG TWO' },
  { prefix: 'POKER', title: 'TEXAS HOLDEM' },
  { prefix: '', title: 'DOMINO GAPLE' },
];

export function KineticGameTitle() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  const current = SLIDES[index]!;
  const chars = Array.from(current.title);

  return (
    <span
      data-testid="kinetic-game-title"
      aria-label={`${current.prefix ? `${current.prefix} ` : ''}${current.title}`}
      className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 min-h-[2.75rem] sm:min-h-[3.5rem]"
    >
      <span
        aria-hidden="true"
        className={`inline-flex items-center font-black tracking-[0.14em] text-xl sm:text-3xl md:text-4xl text-[var(--text-primary)] transition-all duration-300 overflow-hidden ${
          current.prefix
            ? 'max-w-[160px] opacity-100 translate-y-0'
            : 'max-w-0 opacity-0 -translate-y-2 -mr-2.5'
        }`}
      >
        POKER
      </span>

      <span
        key={index}
        aria-hidden="true"
        className="inline-flex flex-wrap items-center justify-center gap-[3px] sm:gap-[4px]"
      >
        {chars.map((char, charIdx) => {
          if (char === ' ') {
            return <span key={`sp-${charIdx}`} className="w-2 sm:w-3 shrink-0" />;
          }
          return (
            <span
              key={`${index}-${charIdx}-${char}`}
              style={{ animationDelay: `${charIdx * 38}ms` }}
              className="anim-flap-roll inline-flex items-center justify-center w-[20px] h-[30px] sm:w-[30px] sm:h-[42px] md:w-[34px] md:h-[46px] rounded-[5px] sm:rounded-md bg-gradient-to-b from-[#173d2d] via-[#0e291e] to-[#081a13] border border-[var(--accent-gold)]/55 text-[var(--accent-gold)] text-sm sm:text-2xl md:text-[26px] font-black shadow-[0_3px_10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] relative select-none"
            >
              <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/45" />
              <span className="relative z-10 leading-none">{char}</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
