-- Phase 7A: User ban moderation fields + partial index for fast banned lookups
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_banned boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS banned_reason text,
  ADD COLUMN IF NOT EXISTS banned_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_profiles_banned
  ON public.profiles (is_banned)
  WHERE is_banned = true;
