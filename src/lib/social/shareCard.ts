import { RANK_BADGE_LABELS } from './catalog';

export interface ShareResultRow {
  rank: number;
  nickname: string;
  remainingCards: number;
  isMe: boolean;
}

export interface ShareCardPayload {
  gameName: string;
  roomCode: string;
  roundNumber: number;
  headline: string;
  subline: string;
  rows: ShareResultRow[];
}

const RANK_COLORS = ['#e5c453', '#e2e8f0', '#fbbf24', '#fb7185'] as const;

/**
 * Generates a 1080x1350 Instagram Story / WhatsApp shareable PNG Blob using native HTML5 Canvas.
 * Zero third-party image libraries needed.
 */
export async function renderRoundResultCard(payload: ShareCardPayload): Promise<Blob> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak didukung di browser ini.');

  // Emerald casino felt gradient backdrop
  const bg = ctx.createRadialGradient(width / 2, height * 0.35, 80, width / 2, height / 2, 950);
  bg.addColorStop(0, '#165a3f');
  bg.addColorStop(0.55, '#0b3324');
  bg.addColorStop(1, '#061711');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Outer golden double frame
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, width - 84, height - 84);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 58, width - 116, height - 116);

  // Brand pill
  ctx.fillStyle = 'rgba(212, 175, 55, 0.16)';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 190, 96, 380, 62, 31);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#e5c453';
  ctx.font = '800 30px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`♠ FELTCREW • ${payload.gameName.toUpperCase()}`, width / 2, 137);

  // Round subtitle & main headline
  ctx.fillStyle = '#b7c9be';
  ctx.font = '700 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(`RONDE ${payload.roundNumber}  •  MEJA ${payload.roomCode}`, width / 2, 224);

  ctx.fillStyle = '#f6f3e9';
  ctx.font = '900 62px system-ui, -apple-system, sans-serif';
  ctx.fillText(payload.headline.slice(0, 26), width / 2, 312);

  ctx.fillStyle = '#d4af37';
  ctx.font = '600 30px system-ui, -apple-system, sans-serif';
  ctx.fillText(payload.subline.slice(0, 46), width / 2, 370);

  // Ranking rows
  let y = 445;
  for (const row of payload.rows.slice(0, 4)) {
    const isChamp = row.rank === 1;
    ctx.fillStyle = isChamp ? 'rgba(212, 175, 55, 0.22)' : 'rgba(4, 16, 12, 0.62)';
    ctx.beginPath();
    ctx.roundRect(96, y, width - 192, 138, 26);
    ctx.fill();
    ctx.strokeStyle = isChamp ? 'rgba(212, 175, 55, 0.85)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = isChamp ? 3 : 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    const rankIdx = Math.max(0, Math.min(RANK_BADGE_LABELS.length - 1, row.rank - 1));
    ctx.fillStyle = RANK_COLORS[rankIdx] ?? '#fb7185';
    ctx.font = '800 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(RANK_BADGE_LABELS[rankIdx] ?? 'LOSER', 136, y + 54);

    ctx.fillStyle = '#f6f3e9';
    ctx.font = '800 42px system-ui, -apple-system, sans-serif';
    const label = `${row.nickname}${row.isMe ? ' (Kamu)' : ''}`;
    ctx.fillText(label.slice(0, 20), 136, y + 108);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.remainingCards === 0 ? '#34d399' : '#fca5a5';
    ctx.font = '800 34px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      row.remainingCards === 0 ? 'KARTU HABIS!' : `Sisa ${row.remainingCards} kartu`,
      width - 136,
      y + 82,
    );

    y += 162;
  }

  // Footer CTA watermark
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b7c9be';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('Main kartu bareng geng + Voice Chat langsung di browser', width / 2, 1188);

  ctx.fillStyle = '#e5c453';
  ctx.font = '900 42px system-ui, -apple-system, sans-serif';
  ctx.fillText('feltcrew.com', width / 2, 1246);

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
