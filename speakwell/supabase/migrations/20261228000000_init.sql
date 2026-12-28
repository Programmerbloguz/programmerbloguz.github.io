-- Speakwell: one row per user and section, readable and writable only by its owner.
create table public.app_state (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  key text not null check (key in ('done','ans','srs','err','talk','wr','gen','set','lab')),
  value jsonb not null check (pg_column_size(value) < 2000000),
  stamp bigint not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
create table public.push_subs (
  endpoint text primary key check (endpoint like 'https://%'),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  p256dh text not null, auth text not null,
  tz text not null default 'Asia/Tashkent',
  times text[] not null check (cardinality(times) between 1 and 12),
  last_sent text
);
create index push_subs_user on public.push_subs (user_id);
alter table public.app_state enable row level security;
alter table public.push_subs enable row level security;
create policy "own state" on public.app_state for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own devices" on public.push_subs for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.app_state, public.push_subs from anon;
grant select, insert, update, delete on public.app_state, public.push_subs to authenticated;
grant select, insert, update, delete on public.app_state, public.push_subs to service_role;
-- Server keys. No policy: only the service role reaches them.
create table public.server_keys (name text primary key, value text not null);
alter table public.server_keys enable row level security;
revoke all on public.server_keys from anon, authenticated;
grant select, insert on public.server_keys to service_role;
