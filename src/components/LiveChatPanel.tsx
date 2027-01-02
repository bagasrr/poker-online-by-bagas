'use client';

import {
  Crown,
  Lock,
  MessageSquare,
  Send,
  Smile,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { UserProfile } from '@/lib/account/server';
import type { CmsSticker } from '@/lib/cms/types';
import type { RoomChatEvent } from '@/lib/games/capsa-banting/types';
import { MESSAGES } from '@/lib/i18n/messages';
import { EMOTE_LIST } from '@/lib/social/catalog';

interface LiveChatPanelProps {
  messages: RoomChatEvent[];
  stickers: CmsSticker[];
  profile: UserProfile | null;
  isSpectator?: boolean;
  onSendText: (text: string) => Promise<boolean>;
  onSendSticker: (stickerId: string) => Promise<boolean>;
}

export function LiveChatPanel({
  messages,
  stickers,
  profile,
  isSpectator = false,
  onSendText,
  onSendSticker,
}: LiveChatPanelProps) {
  const [open, setOpen] = useState(false);
  const [stickerOpen, setStickerOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [unread, setUnread] = useState(0);
  const lastSeenCountRef = useRef(messages.length);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      lastSeenCountRef.current = messages.length;
      setUnread(0);
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (messages.length > lastSeenCountRef.current) {
      setUnread((prev) => prev + (messages.length - lastSeenCountRef.current));
      lastSeenCountRef.current = messages.length;
    }
  }, [messages.length, open]);

  const stickerList: CmsSticker[] =
    stickers.length > 0
      ? stickers
      : EMOTE_LIST.map((e, idx) => ({
          id: e.id,
          label: e.text,
          emoji: e.emoji,
          imageUrl: null,
          tone: e.tone,
          isPremium: Boolean(e.premiumPackId),
          priceCoins: e.premiumPackId ? 500 : 0,
          priceIdr: e.premiumPackId ? 9000 : 0,
          isActive: true,
          sortOrder: idx * 10,
        }));

  const isStickerUnlocked = (st: CmsSticker): boolean => {
    if (!st.isPremium) return true;
    if (!profile) return false;
    return (
      profile.isVip ||
      profile.inventory.includes('stickers-tengil-pro') ||
      profile.inventory.includes(`sticker:${st.id}`)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || sending) return;
    setSending(true);
    try {
      const ok = await onSendText(clean);
      if (ok) setDraft('');
    } finally {
      setSending(false);
    }
  };

  const handleStickerClick = async (st: CmsSticker) => {
    if (sending) return;
    setSending(true);
    try {
      const ok = await onSendSticker(st.id);
      if (ok) setStickerOpen(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating Live Chat Toggle — LEFT on BOTH Mobile & Desktop (Design System §2.2) */}
      <button
        type="button"
        data-testid="live-chat-toggle"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? MESSAGES.liveChat.closeAria : MESSAGES.liveChat.openAria}
        aria-expanded={open}
        className={`fixed left-2.5 md:left-4 z-40 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold shadow-xl border transition ${
          isSpectator
            ? 'bottom-16 md:bottom-4'
            : 'bottom-[212px] md:bottom-4 [@media(max-height:460px)]:bottom-[124px]'
        } ${
          open
            ? 'bg-(--accent-gold) text-[#0c2118] border-amber-200'
            : 'bg-[#091f17]/92 hover:bg-[#0d2b20] text-(--text-primary) border-(--accent-gold)/45'
        }`}
      >
        <MessageSquare className="w-4 h-4" aria-hidden="true" />
        <span className="hidden sm:inline">{MESSAGES.liveChat.title}</span>
        {!open && unread > 0 && (
          <span
            data-testid="live-chat-unread"
            className="min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-[#052014] text-[10px] font-extrabold flex items-center justify-center"
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {/* Compact Left-Side Live Chat Box (Mobile & Desktop — never collides with right-side Sort/Status controls) */}
      {open && (
        <aside
          data-testid="live-chat-panel"
          aria-label={MESSAGES.liveChat.title}
          className={`fixed left-2.5 md:left-3 z-50 bg-[#071a13]/96 backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden ${
            isSpectator
              ? 'bottom-[74px] w-[264px] max-w-[76vw] h-[290px] max-h-[44dvh] md:bottom-14 md:w-[232px] 2xl:w-[276px] md:h-[220px] md:max-h-[34dvh]'
              : 'bottom-[254px] w-[248px] max-w-[72vw] h-[250px] max-h-[38dvh] [@media(max-height:460px)]:bottom-[164px] [@media(max-height:460px)]:h-[176px] md:bottom-14 md:w-[232px] 2xl:w-[276px] md:h-[220px] md:max-h-[34dvh]'
          }`}
        >
          <header className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <MessageSquare className="w-3.5 h-3.5 text-(--accent-gold) shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-bold text-white truncate">
                  {MESSAGES.liveChat.title}
                </p>
                <p className="text-[9px] sm:text-[10px] text-(--text-muted) truncate">
                  {isSpectator ? MESSAGES.liveChat.subtitleSpectator : MESSAGES.liveChat.subtitlePlayer}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={MESSAGES.liveChat.closeAria}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </header>

          {/* Message Feed */}
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
            {messages.length === 0 ? (
              <p className="text-xs text-(--text-muted) text-center py-8">
                {MESSAGES.liveChat.emptyState}
              </p>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="font-bold text-white inline-flex items-center gap-1">
                      <span>{msg.senderName}</span>
                      {msg.senderIsVip && (
                        <Crown className="w-3 h-3 text-(--accent-gold) fill-current" aria-hidden="true" />
                      )}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${
                        msg.senderRole === 'player'
                          ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30'
                          : 'bg-sky-500/15 text-sky-200 border-sky-400/30'
                      }`}
                    >
                      {msg.senderRole === 'player'
                        ? MESSAGES.liveChat.rolePlayer
                        : MESSAGES.liveChat.roleViewer}
                    </span>
                  </div>

                  {msg.type === 'sticker' ? (
                    <div
                      data-testid="live-chat-sticker-msg"
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border shadow ${
                        msg.stickerTone ?? 'bg-amber-400 text-[#1b0e02] border-amber-200'
                      }`}
                    >
                      {msg.stickerImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={msg.stickerImageUrl}
                          alt={msg.stickerLabel ?? 'Stiker'}
                          className="w-7 h-7 object-contain"
                        />
                      ) : (
                        <span aria-hidden="true">{msg.stickerEmoji ?? '✨'}</span>
                      )}
                      <span>{msg.stickerLabel ?? msg.stickerId}</span>
                    </div>
                  ) : (
                    <p className="inline-block max-w-full rounded-xl rounded-tl-sm bg-white/10 border border-white/10 px-2.5 py-1 text-[11px] sm:text-xs text-(--text-primary) wrap-break-word">
                      {msg.text}
                    </p>
                  )}
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>

          {/* Sticker Picker Drawer */}
          {stickerOpen && (
            <div
              data-testid="live-chat-sticker-picker"
              className="border-t border-white/10 bg-[#061510] p-2.5 max-h-48 overflow-y-auto grid grid-cols-3 gap-1.5 shrink-0"
            >
              {stickerList.map((st) => {
                const unlocked = isStickerUnlocked(st);
                return (
                  <button
                    key={st.id}
                    type="button"
                    data-testid={`chat-sticker-${st.id}`}
                    disabled={sending}
                    onClick={() => void handleStickerClick(st)}
                    title={unlocked ? `Kirim ${st.label}` : 'Stiker berbayar — buka di Toko'}
                    className={`relative flex flex-col items-center justify-center gap-0.5 px-2 py-2 rounded-xl border text-center transition ${
                      unlocked
                        ? 'bg-black/35 hover:bg-white/10 border-white/15'
                        : 'bg-black/25 border-white/10 opacity-65 hover:opacity-90'
                    }`}
                  >
                    {!unlocked && (
                      <Lock
                        className="w-3 h-3 text-(--accent-gold) absolute top-1 right-1"
                        aria-hidden="true"
                      />
                    )}
                    {st.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={st.imageUrl} alt={st.label} className="w-6 h-6 object-contain" />
                    ) : (
                      <span aria-hidden="true" className="text-base leading-none">{st.emoji}</span>
                    )}
                    <span className="text-[10px] font-semibold text-white truncate max-w-full">
                      {st.label}
                    </span>
                    {!unlocked && (
                      <span className="text-[8px] font-bold text-(--accent-gold)">Toko</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="p-2 border-t border-white/10 bg-black/30 flex items-center gap-1.5 shrink-0"
          >
            <button
              type="button"
              data-testid="live-chat-sticker-toggle"
              onClick={() => setStickerOpen((o) => !o)}
              aria-label={MESSAGES.liveChat.stickerAria}
              aria-expanded={stickerOpen}
              className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 transition ${
                stickerOpen
                  ? 'bg-(--accent-gold) text-[#0c2118] border-amber-200'
                  : 'bg-white/5 hover:bg-white/10 text-(--accent-gold) border-white/15'
              }`}
            >
              <Smile className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <input
              type="text"
              data-testid="live-chat-input"
              maxLength={160}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={MESSAGES.liveChat.placeholder}
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/15 focus:border-(--accent-gold) focus:outline-none text-[11px] sm:text-xs text-white placeholder:text-white/40"
            />
            <button
              type="submit"
              data-testid="live-chat-send-btn"
              disabled={sending || !draft.trim()}
              aria-label={MESSAGES.liveChat.sendAria}
              className="w-8 h-8 rounded-xl flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 text-[#052014] disabled:opacity-40 transition shrink-0"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
