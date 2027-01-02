-- Phase 10B: Persist user favorite emotes/stickers in public.profiles (service_role only via existing RLS)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS favorite_emotes text[] NOT NULL DEFAULT '{}'::text[];

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_favorite_emotes_max_50'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_favorite_emotes_max_50
      CHECK (cardinality(favorite_emotes) <= 50);
  END IF;
END $$;
