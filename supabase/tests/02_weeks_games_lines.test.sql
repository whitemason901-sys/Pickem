begin;
\ir helpers.psql
select plan(24);

select pg_temp.mk_user('comm@x.test') as comm \gset
select pg_temp.mk_user('pat@x.test') as pat \gset

select pg_temp.as_user(:'comm');
select public.create_league('Crew') as lg \gset
select pg_temp.as_admin();
select invite_code as code from leagues where id = :'lg' \gset
select pg_temp.as_user(:'pat');
select public.join_league(:'code');

-- ---- commissioner builds a draft week
select pg_temp.as_user(:'comm');
insert into weeks (league_id, season, week_number) values (:'lg', 2026, 15) returning id as wk \gset
insert into games (week_id, home_team, away_team, kickoff_at, featured)
  values (:'wk', 'KC', 'BUF', now() + interval '2 days', true) returning id as g1 \gset
insert into games (week_id, home_team, away_team, kickoff_at)
  values (:'wk', 'PHI', 'DAL', now() + interval '3 days') returning id as g2 \gset

select is((select count(*)::int from public.add_market(:'g1', 'spread', -3.5)), 2, 'spread posts both sides');
select is((select number from lines where game_id = :'g1' and side = 'away'), 3.5::numeric(6,1), 'away gets opposite spread');
select is((select market_key from lines where game_id = :'g1' and side = 'home'), 'spread', 'market_key derived');
select throws_ok(format($$ select public.add_market(%L, 'spread', -3.25) $$, :'g1'), '22023', null, 'quarter-point spread rejected');
select throws_ok(format($$ select public.add_market(%L, 'spread', -4) $$, :'g1'), '23505', null, 'second open spread on same game rejected');
select lives_ok(format($$ select public.add_market(%L, 'player_prop', 275.5, 'Patrick  Mahomes', 'passing_yds', 'Passing yards') $$, :'g1'), 'prop posts');
select is((select market_key from lines where game_id = :'g1' and type = 'player_prop' limit 1),
  'prop:passing_yds:patrick mahomes', 'prop market_key normalizes name');

-- ---- players cannot see drafts or write anything
select pg_temp.as_user(:'pat');
select is((select count(*)::int from weeks where id = :'wk'), 0, 'player cannot see draft week');
select is((select count(*)::int from lines where week_id = :'wk'), 0, 'player cannot see draft lines');
select throws_ok(format($$ insert into games (week_id, home_team, away_team, kickoff_at) values (%L, 'NYG', 'NYJ', now() + interval '1 day') $$, :'wk'),
  '42501', null, 'player cannot add games');
select throws_ok(format($$ select public.publish_week(%L) $$, :'wk'), '42501', null, 'player cannot publish');

-- ---- publish rules
select pg_temp.as_user(:'comm');
select throws_ok(format($$ select public.publish_week(%L) $$, :'wk'), 'P0001', 'Set a tiebreaker game before publishing', 'publish needs tiebreaker');
select throws_ok(format($$ update weeks set tiebreaker_game_id = %L where id = %L $$, gen_random_uuid(), :'wk'),
  'P0001', 'Tiebreaker game must be a game in this week', 'tiebreaker must be a game in this week');
update weeks set tiebreaker_game_id = :'g2' where id = :'wk';
-- a second week with a game but no lines cannot be published
insert into weeks (league_id, season, week_number) values (:'lg', 2026, 16) returning id as wk2 \gset
insert into games (week_id, home_team, away_team, kickoff_at)
  values (:'wk2', 'NYG', 'NYJ', now() + interval '2 days') returning id as g3 \gset
update weeks set tiebreaker_game_id = :'g3' where id = :'wk2';
select throws_ok(format($$ select public.publish_week(%L) $$, :'wk2'), 'P0001', 'Feature a game and post at least one line on it before publishing', 'publish needs a line on a featured game');
select lives_ok(format($$ select public.publish_week(%L) $$, :'wk'), 'publish succeeds');
select is((select status::text from weeks where id = :'wk'), 'published', 'week is published');
select throws_ok(format($$ select public.publish_week(%L) $$, :'wk'), 'P0001', 'Week is already published', 'cannot publish twice');

-- ---- immutability + void
select throws_ok(format($$ update lines set number = -7 where game_id = %L and side = 'home' $$, :'g1'),
  '42501', null, 'cannot update line number (no column grant)');
select pg_temp.as_admin();
select throws_ok(format($$ update lines set number = -7 where game_id = %L and side = 'home' $$, :'g1'),
  'P0001', null, 'immutable even for admin');
select pg_temp.as_user(:'comm');
select throws_ok(format($$ delete from lines where game_id = %L $$, :'g1'), 'P0001', null, 'cannot delete posted lines');
select id as old_home from lines where game_id = :'g1' and type = 'spread' and side = 'home' \gset
select is((select count(*)::int from public.replace_market(:'old_home', -4.5)), 2, 'replace posts new market');
select is((select status::text from lines where id = :'old_home'), 'void', 'old line voided on replace');

-- ---- player sees the published slate (only open + void lines are visible, all of them)
select pg_temp.as_user(:'pat');
select is((select count(*)::int from lines where week_id = :'wk' and status = 'open'), 4, 'player sees published open lines');

-- ---- audit: kickoff change is logged
select pg_temp.as_user(:'comm');
update games set kickoff_at = kickoff_at + interval '1 hour' where id = :'g1';
select is((select count(*)::int from audit_log where league_id = :'lg' and action = 'kickoff_changed'), 1, 'kickoff change audited');

select * from finish();
rollback;
