insert into public.games (key, highscore) values ('darts', 'none') on conflict (key) do nothing;
insert into public.game_groups (game_key, group_id)
select 'darts', id from public.groups where name = 'Fisser-Flitzer' on conflict do nothing;
insert into public.game_categories (game_key, category_id)
select 'darts', id from public.categories where name = 'Freizeit' on conflict do nothing;
