-- Authoritative server-side room storage for poker-online (Capsa Banting MVP & multi-game).
-- RLS is enabled with NO anon/authenticated policies so clients can NEVER peek other players' hands
-- via the Supabase Data API. All reads/writes happen strictly in Next.js Route Handlers using service_role.

create table if not exists public.rooms (
  code text primary key check (code ~ '^[A-Z0-9]{6}$'),
  game_type text not null default 'capsa-banting',
  version integer not null default 1 check (version >= 1),
  state jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists rooms_updated_at_idx on public.rooms (updated_at);

alter table public.rooms enable row level security;
