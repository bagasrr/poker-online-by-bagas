'use client';

import { useMemo, useState } from 'react';
import type { RoomRoundHistoryEntry, SanitizedPlayer } from '@/lib/games/capsa-banting/types';
import { assignPlayerChartColors } from '@/lib/social/catalog';
import { PlayerAvatar } from './PlayerAvatar';

interface SessionRankChartProps {
  players: readonly SanitizedPlayer[];
  myPlayerId: string;
  roundHistory: readonly RoomRoundHistoryEntry[];
}

const RANK_ROWS = [
  { rank: 1, label: '1st', y: 26, color: '#e5c453' },
  { rank: 2, label: '2nd', y: 68, color: '#e2e8f0' },
  { rank: 3, label: '3rd', y: 110, color: '#fbbf24' },
  { rank: 4, label: 'LOSER', y: 152, color: '#fb7185' },
] as const;

function yForRank(rank: number): number {
  const clamped = Math.max(1, Math.min(4, rank));
  return RANK_ROWS[clamped - 1]!.y;
}

function buildSmoothPath(points: readonly { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0]!.x} ${points[0]!.y}`;
  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]!;
    const curr = points[i]!;
    const midX = (prev.x + curr.x) / 2;
    d += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export function SessionRankChart({
  players,
  myPlayerId,
  roundHistory,
}: SessionRankChartProps) {
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const colors = useMemo(() => assignPlayerChartColors(players), [players]);

  const roundCount = roundHistory.length;
  const padLeft = 66;
  const padRight = 32;
  const stepX = roundCount <= 5 ? 86 : 64;
  const svgWidth = Math.max(320, padLeft + Math.max(1, roundCount - 1) * stepX + padRight);
  const svgHeight = 188;

  const series = useMemo(
    () =>
      players.map((player) => {
        const points: { x: number; y: number; rank: number; roundNumber: number }[] = [];
        let wins = 0;
        roundHistory.forEach((entry, idx) => {
          const standing = entry.standings.find((s) => s.playerId === player.id);
          if (!standing) return;
          if (standing.rank === 1) wins += 1;
          points.push({
            x: padLeft + idx * stepX,
            y: yForRank(standing.rank),
            rank: standing.rank,
            roundNumber: entry.roundNumber,
          });
        });
        const last = points[points.length - 1];
        const prev = points.length >= 2 ? points[points.length - 2] : undefined;
        // Positive delta means climbing UP toward 1st (e.g. 4 -> 1 = +3)
        const delta = last && prev ? prev.rank - last.rank : 0;
        return {
          player,
          color: colors[player.id] ?? '#f59e0b',
          points,
          path: buildSmoothPath(points),
          wins,
          delta,
        };
      }),
    [colors, players, roundHistory, stepX],
  );

  return (
    <section
      data-testid="session-rank-chart"
      className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-3"
    >
      <div className="overflow-x-auto pb-1">
        <svg
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="block mx-auto min-w-full"
          role="img"
          aria-label="Grafik perkembangan peringkat tiap ronde"
        >
          {/* Rank horizontal gridlines & Y-axis labels */}
          {RANK_ROWS.map((row) => (
            <g key={row.rank}>
              <line
                x1={padLeft - 8}
                y1={row.y}
                x2={svgWidth - 14}
                y2={row.y}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={padLeft - 14}
                y={row.y + 4}
                textAnchor="end"
                fill={row.color}
                fontSize="10"
                fontWeight="800"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {row.label}
              </text>
            </g>
          ))}

          {/* X-axis round labels */}
          {roundHistory.map((entry, idx) => (
            <text
              key={entry.roundNumber}
              x={padLeft + idx * stepX}
              y={178}
              textAnchor="middle"
              fill="#b7c9be"
              fontSize="10"
              fontWeight="700"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              R{entry.roundNumber}
            </text>
          ))}

          {/* Animated player rank lines */}
          {series.map((s, sIdx) => {
            if (!s.path) return null;
            const isDimmed = focusedId !== null && focusedId !== s.player.id;
            const isFocused = focusedId === s.player.id;
            return (
              <g
                key={s.player.id}
                style={{
                  opacity: isDimmed ? 0.22 : 1,
                  transition: 'opacity 180ms ease',
                }}
              >
                <path
                  d={s.path}
                  fill="none"
                  pathLength={1}
                  stroke={s.color}
                  strokeWidth={isFocused ? 4.5 : 3.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  data-testid={`chart-line-${s.player.id}`}
                  className="anim-chart-line"
                  style={{
                    animationDelay: `${sIdx * 120}ms`,
                    filter: isFocused ? `drop-shadow(0 0 8px ${s.color})` : undefined,
                  }}
                />
                {s.points.map((pt, pIdx) => {
                  const isLatest = pIdx === s.points.length - 1;
                  return (
                    <g
                      key={`${s.player.id}-${pt.roundNumber}`}
                      className="anim-chart-dot"
                      style={{
                        animationDelay: `${220 + sIdx * 120 + pIdx * 90}ms`,
                      }}
                    >
                      {isLatest && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={9}
                          fill={s.color}
                          fillOpacity={0.24}
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isLatest ? 5.5 : 4.2}
                        fill={s.color}
                        stroke="#071913"
                        strokeWidth={2}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Avatar + Name Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {series.map((s) => {
          const isFocused = focusedId === s.player.id;
          return (
            <button
              key={s.player.id}
              type="button"
              data-testid={`chart-legend-${s.player.id}`}
              onMouseEnter={() => setFocusedId(s.player.id)}
              onMouseLeave={() => setFocusedId(null)}
              onClick={() => setFocusedId((cur) => (cur === s.player.id ? null : s.player.id))}
              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-left transition ${
                isFocused
                  ? 'bg-white/12 border-white/35'
                  : 'bg-black/25 border-white/10 hover:bg-white/8'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <PlayerAvatar
                  avatar={s.player.avatar}
                  avatarUrl={s.player.avatarUrl}
                  alt={s.player.nickname}
                  size="xs"
                  className="shrink-0"
                />
                <span
                  aria-hidden="true"
                  className="w-3.5 h-1 rounded-full shrink-0"
                  style={{ backgroundColor: s.color }}
                />
                <span className="text-xs font-bold text-white truncate">
                  {s.player.nickname}
                  {s.player.id === myPlayerId ? ' (Kamu)' : ''}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-extrabold">
                {s.delta > 0 ? (
                  <span className="text-emerald-300">▲ +{s.delta}</span>
                ) : s.delta < 0 ? (
                  <span className="text-rose-300">▼ {s.delta}</span>
                ) : (
                  <span className="text-(--text-muted)">—</span>
                )}
                <span className="text-(--accent-gold)">{s.wins}×</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
