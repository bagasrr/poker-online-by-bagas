-- Suggestion & bug report box for Meja Big Two Online (/about).
-- RLS is enabled with NO anon/authenticated policies and explicit REVOKE;
-- all writes go strictly through server-side POST /api/feedback using service_role.

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  name text not null default 'Anonim' check (char_length(name) <= 60),
  category text not null check (category in ('saran', 'bug', 'fitur', 'lainnya')),
  message text not null check (char_length(message) between 5 and 1000),
  contact text check (contact is null or char_length(contact) <= 120),
  created_at timestamptz not null default now()
);

create index if not exists feedback_created_at_idx on public.feedback (created_at desc);

alter table public.feedback enable row level security;

revoke all on table public.feedback from anon, authenticated;
grant insert, select on table public.feedback to service_role;
grant usage, select on sequence public.feedback_id_seq to service_role;
