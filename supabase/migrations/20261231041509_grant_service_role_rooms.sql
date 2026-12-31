-- Ensure server-side Next.js Route Handlers (using service_role) can access public.rooms
-- while anon and authenticated roles remain completely locked out (defense-in-depth with RLS).
revoke all on table public.rooms from anon, authenticated;
grant select, insert, update, delete on table public.rooms to service_role;
