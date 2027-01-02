import type { EntryStakeOption } from '@/lib/economy/pot';
import type { GameType, TurnTimerOption } from '@/lib/games/capsa-banting/types';
import type { AvatarId } from '@/lib/social/catalog';

const PENDING_ACTION_KEY = 'feltcrew_pending_action_v1';
const PENDING_TTL_MS = 10 * 60 * 1000;

export type PendingRoomAction =
  | {
      type: 'create';
      nickname: string;
      avatar: AvatarId;
      gameType: GameType;
      turnTimerSeconds: TurnTimerOption;
      isPublic: boolean;
      entryStake?: EntryStakeOption;
      savedAt: number;
    }
  | {
      type: 'join';
      code: string;
      nickname: string;
      avatar: AvatarId;
      savedAt: number;
    }
  | {
      type: 'spectate';
      code: string;
      savedAt: number;
    };

export function savePendingRoomAction(
  action:
    | Omit<Extract<PendingRoomAction, { type: 'create' }>, 'savedAt'>
    | Omit<Extract<PendingRoomAction, { type: 'join' }>, 'savedAt'>
    | Omit<Extract<PendingRoomAction, { type: 'spectate' }>, 'savedAt'>,
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PendingRoomAction = { ...action, savedAt: Date.now() };
    window.sessionStorage.setItem(PENDING_ACTION_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage restriction
  }
}

export function peekPendingRoomAction(): PendingRoomAction | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_ACTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingRoomAction>;
    if (!parsed || typeof parsed.savedAt !== 'number') return null;
    if (Date.now() - parsed.savedAt > PENDING_TTL_MS) {
      window.sessionStorage.removeItem(PENDING_ACTION_KEY);
      return null;
    }
    if (parsed.type === 'create' || parsed.type === 'join' || parsed.type === 'spectate') {
      return parsed as PendingRoomAction;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearPendingRoomAction(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(PENDING_ACTION_KEY);
  } catch {
    // Ignore
  }
}
