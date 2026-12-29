create table public.dart_rounds (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id uuid not null,
  created_at timestamptz not null default now(),
  game jsonb not null check (jsonb_typeof(game) = 'object'),
  primary key (owner_id,id)
);
create index dart_history on public.dart_rounds(owner_id, created_at desc);
alter table public.dart_rounds enable row level security;
revoke all on public.dart_rounds from public, anon, authenticated;
grant select,insert,update on public.dart_rounds to authenticated;
create policy dart_owner on public.dart_rounds for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
