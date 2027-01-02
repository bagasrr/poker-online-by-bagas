-- Phase 7B: Daily rewarded ads refill state (WIB dayKey, count, lastClaimAt)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS ad_refills jsonb NOT NULL DEFAULT '{}'::jsonb;
