-- Unveränderliche Gutschriften, unabhängig von den Speicherständen der Kinder.
create table public.robi_credits (
  id uuid primary key,
  player_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null check (amount between 1 and 100000),
  granted_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index robi_credits_player_idx on public.robi_credits(player_id);
create index robi_credits_admin_idx on public.robi_credits(granted_by);
alter table public.robi_credits enable row level security;
revoke all on public.robi_credits from public, anon, authenticated;
grant insert (id, player_id, amount), select (player_id, amount) on public.robi_credits to authenticated;

create policy "Admins vergeben Zahnräder" on public.robi_credits
  for insert to authenticated with check (
    (select public.is_admin()) and granted_by = (select auth.uid())
  );
create policy "Eigene Zahnräder lesen" on public.robi_credits
  for select to authenticated using (player_id = (select auth.uid()));

create function public.robi_credit_total() returns bigint
language sql stable security invoker set search_path = ''
as $$
  select coalesce(sum(amount), 0) from public.robi_credits where player_id = (select auth.uid());
$$;
revoke execute on function public.robi_credit_total() from public, anon;
grant execute on function public.robi_credit_total() to authenticated;
