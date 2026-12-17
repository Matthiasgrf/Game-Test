-- =====================================================================
-- Spiel klangreise („Klangreise“)
--   highscore: 'high' = mehr Punkte sind besser, 'low' = weniger sind besser,
--              'none' = Spiel ohne Highscores (muss zu src/games/games.json passen)
-- Einspielen: Claude via Supabase-MCP apply_migration (siehe CLAUDE.md)
-- =====================================================================

insert into public.games (key, highscore) values ('klangreise', 'low');

-- Freigabe für Gruppen (weitere später im Tab Admin)
insert into public.game_groups (game_key, group_id)
select 'klangreise', g.id from public.groups g
where g.name in ('Klasse-3c')
on conflict do nothing;


insert into public.categories (name, emoji, sort_order) values ('Musik', '🎵', 55) on conflict (name) do nothing;
-- Kategorie in der Übersicht (ändern im Tab Admin)
insert into public.game_categories (game_key, category_id)
select 'klangreise', c.id from public.categories c
where c.name = 'Musik'
on conflict do nothing;

