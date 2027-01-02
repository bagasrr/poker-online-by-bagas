import type { PotSettlementSummary } from '@/lib/economy/pot';
import type { RoomRoundHistoryEntry } from '@/lib/games/capsa-banting/types';
import type { TableThemeId, ThemeAssets } from '@/lib/shop/catalog';
import { assignPlayerChartColors, type AvatarId, RANK_BADGE_LABELS } from './catalog';

export interface ShareResultRow {
  rank: number;
  nickname: string;
  remainingCards: number;
  isMe: boolean;
  avatar?: AvatarId;
}

export interface ShareCardPayload {
  gameName: string;
  roomCode: string;
  roundNumber: number;
  headline: string;
  subline: string;
  rows: ShareResultRow[];
  themeId?: TableThemeId;
  themeAssets?: ThemeAssets;
  roundHistory?: RoomRoundHistoryEntry[];
  potSettlement?: PotSettlementSummary | null;
}

interface ThemeCardPalette {
  bgCenter: string;
  bgMid: string;
  bgOuter: string;
  accent: string;
  accentSoft: string;
  rowChampBg: string;
  rowBg: string;
  textMuted: string;
}

const BUILTIN_PALETTES: Record<string, ThemeCardPalette> = {
  'classic-green': {
    bgCenter: '#165a3f',
    bgMid: '#0b3324',
    bgOuter: '#061711',
    accent: '#e5c453',
    accentSoft: 'rgba(212, 175, 55, 0.22)',
    rowChampBg: 'rgba(212, 175, 55, 0.22)',
    rowBg: 'rgba(4, 16, 12, 0.68)',
    textMuted: '#b7c9be',
  },
  'royal-gold': {
    bgCenter: '#6b1d2f',
    bgMid: '#3a0e19',
    bgOuter: '#17050a',
    accent: '#f5cf6b',
    accentSoft: 'rgba(245, 207, 107, 0.2)',
    rowChampBg: 'rgba(245, 207, 107, 0.22)',
    rowBg: 'rgba(18, 5, 9, 0.72)',
    textMuted: '#e2c5cb',
  },
  'neon-cyber': {
    bgCenter: '#2e1a64',
    bgMid: '#180f3c',
    bgOuter: '#090617',
    accent: '#38e8ff',
    accentSoft: 'rgba(56, 232, 255, 0.2)',
    rowChampBg: 'rgba(56, 232, 255, 0.18)',
    rowBg: 'rgba(8, 6, 22, 0.75)',
    textMuted: '#c2bce0',
  },
  'warkop-wood': {
    bgCenter: '#5c3c24',
    bgMid: '#352114',
    bgOuter: '#180e08',
    accent: '#f0b85f',
    accentSoft: 'rgba(240, 184, 95, 0.22)',
    rowChampBg: 'rgba(240, 184, 95, 0.22)',
    rowBg: 'rgba(20, 12, 7, 0.72)',
    textMuted: '#d6c1af',
  },
};

const RANK_COLORS = ['#e5c453', '#e2e8f0', '#fbbf24', '#fb7185'] as const;

function resolvePalette(themeId?: TableThemeId, assets?: ThemeAssets): ThemeCardPalette {
  const base = BUILTIN_PALETTES[themeId ?? 'classic-green'] ?? BUILTIN_PALETTES['classic-green']!;
  const c = assets?.colors;
  return {
    ...base,
    bgCenter: c?.feltCenter ?? base.bgCenter,
    bgMid: c?.feltEdge ?? base.bgMid,
    bgOuter: c?.bgOuter ?? base.bgOuter,
    accent: c?.accent ?? base.accent,
  };
}

function loadCorsImage(url: string, timeoutMs = 4000): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let settled = false;
    const done = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    const timer = window.setTimeout(() => done(null), timeoutMs);
    img.onload = () => {
      window.clearTimeout(timer);
      done(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      done(null);
    };
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
): void {
  const imgRatio = img.width / Math.max(1, img.height);
  const canvasRatio = width / height;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgRatio > canvasRatio) {
    sw = img.height * canvasRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / canvasRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
}

/**
 * Generates a 1080x1350 Instagram Story / WhatsApp shareable PNG Blob using native HTML5 Canvas.
 * Dynamically adapts to the user's equipped theme (custom image slot #8 or theme palette)
 * and renders session round-by-round statistics when multiple rounds were played.
 */
export async function renderRoundResultCard(payload: ShareCardPayload): Promise<Blob> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak didukung di browser ini.');

  const pal = resolvePalette(payload.themeId, payload.themeAssets);

  // Base gradient backdrop
  const bg = ctx.createRadialGradient(width / 2, height * 0.35, 80, width / 2, height / 2, 950);
  bg.addColorStop(0, pal.bgCenter);
  bg.addColorStop(0.55, pal.bgMid);
  bg.addColorStop(1, pal.bgOuter);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Custom theme background image (slot #8 shareCardBgImageUrl -> fallback roomBgImageUrl)
  const bgUrl = payload.themeAssets?.shareCardBgImageUrl ?? payload.themeAssets?.roomBgImageUrl;
  if (bgUrl) {
    const img = await loadCorsImage(bgUrl);
    if (img) {
      drawCoverImage(ctx, img, width, height);
      ctx.fillStyle = 'rgba(4, 10, 8, 0.56)';
      ctx.fillRect(0, 0, width, height);
    }
  }

  // Outer double frame
  ctx.strokeStyle = pal.accent;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, width - 84, height - 84);
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 58, width - 116, height - 116);
  ctx.globalAlpha = 1;

  // Brand pill
  ctx.fillStyle = pal.accentSoft;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 210, 84, 420, 56, 28);
  ctx.fill();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = pal.accent;
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`♠ FELTCREW • ${payload.gameName.toUpperCase()}`, width / 2, 122);

  // Subtitle & headline
  ctx.fillStyle = pal.textMuted;
  ctx.font = '700 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(`RONDE ${payload.roundNumber}  •  MEJA ${payload.roomCode}`, width / 2, 198);

  ctx.fillStyle = '#f6f3e9';
  ctx.font = '900 58px system-ui, -apple-system, sans-serif';
  ctx.fillText(payload.headline.slice(0, 26), width / 2, 274);

  ctx.fillStyle = pal.accent;
  ctx.font = '600 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(payload.subline.slice(0, 48), width / 2, 322);

  const history = payload.roundHistory ?? [];
  const hasHistory = history.length > 0;
  const rowHeight = hasHistory ? 104 : 138;
  const rowGap = hasHistory ? 14 : 24;

  // Ranking rows
  let y = 368;
  for (const row of payload.rows.slice(0, 4)) {
    const isChamp = row.rank === 1;
    ctx.fillStyle = isChamp ? pal.rowChampBg : pal.rowBg;
    ctx.beginPath();
    ctx.roundRect(92, y, width - 184, rowHeight, 22);
    ctx.fill();
    ctx.strokeStyle = isChamp ? pal.accent : 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = isChamp ? 3 : 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    const rankIdx = Math.max(0, Math.min(RANK_BADGE_LABELS.length - 1, row.rank - 1));
    ctx.fillStyle = RANK_COLORS[rankIdx] ?? '#fb7185';
    ctx.font = hasHistory
      ? '800 24px system-ui, -apple-system, sans-serif'
      : '800 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(RANK_BADGE_LABELS[rankIdx] ?? 'LOSER', 128, y + (hasHistory ? 40 : 54));

    ctx.fillStyle = '#f6f3e9';
    ctx.font = hasHistory
      ? '800 34px system-ui, -apple-system, sans-serif'
      : '800 42px system-ui, -apple-system, sans-serif';
    const label = `${row.nickname}${row.isMe ? ' (Kamu)' : ''}`;
    ctx.fillText(label.slice(0, 20), 128, y + (hasHistory ? 80 : 108));

    ctx.textAlign = 'right';
    ctx.fillStyle = row.remainingCards === 0 ? '#34d399' : '#fca5a5';
    ctx.font = hasHistory
      ? '800 26px system-ui, -apple-system, sans-serif'
      : '800 34px system-ui, -apple-system, sans-serif';
    const potRow = payload.potSettlement?.payouts.find(
      (p) => p.nickname === row.nickname,
    );
    const rightText = potRow
      ? `${potRow.netDelta >= 0 ? '+' : ''}${potRow.netDelta} Koin`
      : row.remainingCards === 0
        ? 'KARTU HABIS!'
        : `Sisa ${row.remainingCards} kartu`;
    ctx.fillText(rightText, width - 128, y + (hasHistory ? 62 : 82));

    y += rowHeight + rowGap;
  }

  // Session statistics panel: Line Graph for Round 2+, compact table for Round 1
  if (hasHistory) {
    const shownRounds = history.slice(-10);
    const panelY = y + 18;
    const panelH = 300;
    ctx.fillStyle = 'rgba(4, 10, 8, 0.72)';
    ctx.beginPath();
    ctx.roundRect(92, panelY, width - 184, panelH, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.accent;
    ctx.font = '800 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `STATISTIK SESI (R${history[0]!.roundNumber}–R${history[history.length - 1]!.roundNumber})`,
      122,
      panelY + 42,
    );

    if (shownRounds.length >= 2) {
      const topRows = payload.rows.slice(0, 4);
      const colorMap = assignPlayerChartColors(
        topRows.map((r) => ({ id: r.nickname, avatar: r.avatar })),
      );
      const chartLeft = 205;
      const chartRight = width - 140;
      const chartSpan = Math.max(1, chartRight - chartLeft);
      const yRows = [panelY + 78, panelY + 124, panelY + 170, panelY + 216];
      const yLabels = ['1st', '2nd', '3rd', 'LOSER'];

      // Gridlines + Y-axis labels
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      yRows.forEach((ry, i) => {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.beginPath();
        ctx.moveTo(chartLeft - 8, ry);
        ctx.lineTo(chartRight + 10, ry);
        ctx.stroke();

        ctx.textAlign = 'right';
        ctx.fillStyle = RANK_COLORS[i]!;
        ctx.font = '800 17px system-ui, -apple-system, sans-serif';
        ctx.fillText(yLabels[i]!, chartLeft - 18, ry + 6);
      });
      ctx.setLineDash([]);

      // X-axis labels
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.textMuted;
      ctx.font = '700 16px system-ui, -apple-system, sans-serif';
      shownRounds.forEach((r, idx) => {
        const px = chartLeft + (idx / Math.max(1, shownRounds.length - 1)) * chartSpan;
        ctx.fillText(`R${r.roundNumber}`, px, panelY + 248);
      });

      // Avatar-colored Bezier lines + nodes
      for (const row of topRows) {
        const lineColor = colorMap[row.nickname] ?? '#f59e0b';
        const pts: { x: number; y: number }[] = [];
        shownRounds.forEach((r, idx) => {
          const st = r.standings.find((s) => s.nickname === row.nickname);
          if (!st) return;
          const px = chartLeft + (idx / Math.max(1, shownRounds.length - 1)) * chartSpan;
          const py = yRows[Math.max(0, Math.min(3, st.rank - 1))]!;
          pts.push({ x: px, y: py });
        });
        if (pts.length === 0) continue;

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0]!.x, pts[0]!.y);
        for (let i = 1; i < pts.length; i += 1) {
          const prev = pts[i - 1]!;
          const curr = pts[i]!;
          const midX = (prev.x + curr.x) / 2;
          ctx.bezierCurveTo(midX, prev.y, midX, curr.y, curr.x, curr.y);
        }
        ctx.stroke();

        pts.forEach((pt, idx) => {
          const isLast = idx === pts.length - 1;
          ctx.fillStyle = lineColor;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, isLast ? 8 : 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#071913';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        });
      }

      // Compact legend row
      const legendY = panelY + 280;
      const colW = (width - 244) / Math.max(1, topRows.length);
      topRows.forEach((row, idx) => {
        const lx = 122 + idx * colW;
        const lineColor = colorMap[row.nickname] ?? '#f59e0b';
        let wins = 0;
        for (const h of history) {
          if (h.standings.find((s) => s.nickname === row.nickname)?.rank === 1) wins += 1;
        }
        ctx.fillStyle = lineColor;
        ctx.beginPath();
        ctx.arc(lx + 8, legendY - 5, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#f6f3e9';
        ctx.font = '700 17px system-ui, -apple-system, sans-serif';
        ctx.fillText(`${row.nickname.slice(0, 10)} (${wins}×)`, lx + 22, legendY);
      });
    } else {
      // Round 1 compact table
      const colStartX = 480;
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.textMuted;
      ctx.font = '700 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(`R${shownRounds[0]!.roundNumber}`, colStartX, panelY + 80);
      ctx.textAlign = 'right';
      ctx.fillStyle = pal.accent;
      ctx.fillText('1st', width - 122, panelY + 80);

      let sy = panelY + 116;
      const names = payload.rows.slice(0, 4).map((r) => r.nickname);
      for (const nick of names) {
        const st = shownRounds[0]!.standings.find((s) => s.nickname === nick);
        const rank = st?.rank ?? 0;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#f6f3e9';
        ctx.font = '700 22px system-ui, -apple-system, sans-serif';
        ctx.fillText(nick.slice(0, 16), 122, sy + 8);

        ctx.fillStyle =
          rank === 1
            ? 'rgba(229, 196, 83, 0.25)'
            : rank === 4
              ? 'rgba(251, 113, 133, 0.2)'
              : 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.roundRect(colStartX - 28, sy - 18, 56, 34, 8);
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.fillStyle = rank === 0 ? pal.textMuted : RANK_COLORS[Math.min(3, rank - 1)]!;
        ctx.font = '800 18px system-ui, -apple-system, sans-serif';
        const tag = rank === 1 ? '1st' : rank === 2 ? '2nd' : rank === 3 ? '3rd' : rank >= 4 ? 'L' : '-';
        ctx.fillText(tag, colStartX, sy + 6);

        ctx.textAlign = 'right';
        ctx.fillStyle = pal.accent;
        ctx.font = '800 22px system-ui, -apple-system, sans-serif';
        ctx.fillText(`${rank === 1 ? 1 : 0}×`, width - 122, sy + 8);
        sy += 48;
      }
    }
  }

  // Footer CTA watermark
  ctx.textAlign = 'center';
  ctx.fillStyle = pal.textMuted;
  ctx.font = '600 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('Main kartu bareng geng + Voice Chat langsung di browser', width / 2, 1200);

  ctx.fillStyle = pal.accent;
  ctx.font = '900 42px system-ui, -apple-system, sans-serif';
  ctx.fillText('feltcrew.com', width / 2, 1256);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Gagal membuat gambar hasil ronde.'));
    }, 'image/png');
  });
}

export async function shareOrDownloadResultCard(
  payload: ShareCardPayload,
): Promise<'shared' | 'downloaded'> {
  const blob = await renderRoundResultCard(payload);
  const filename = `feltcrew-ronde-${payload.roundNumber}-${payload.roomCode}.png`;
  const file = new File([blob], filename, { type: 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      title: `FeltCrew — ${payload.headline}`,
      text: `${payload.headline}! Ayo tanding ulang di FeltCrew.`,
      files: [file],
    });
    return 'shared';
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
