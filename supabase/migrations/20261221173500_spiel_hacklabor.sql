-- Hacklabor
insert into public.games (key, highscore) values ('hacklabor', 'none');
insert into public.game_groups (game_key, group_id)
select 'hacklabor', id from public.groups where name = 'Welfenstr';
insert into public.game_categories (game_key, category_id)
select 'hacklabor', id from public.categories where name = 'Sachkunde';
