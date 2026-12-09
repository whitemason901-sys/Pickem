begin;
\ir helpers.psql
select plan(42);

select pg_temp.mk_user('comm@x.test') as comm \gset
select pg_temp.mk_user('pat@x.test') as pat \gset
select pg_temp.mk_user('sam@x.test') as sam \gset
select pg_temp.mk_user('out@x.test') as outsider \gset

select pg_temp.as_user(:'comm');
select public.create_league('Crew') as lg \gset
select pg_temp.as_admin();
select invite_code as code from leagues where id = :'lg' \gset
select pg_temp.as_user(:'pat');  select public.join_league(:'code');
select pg_temp.as_user(:'sam');  select public.join_league(:'code');

-- Two featured games (picked) + one lock-only game. KC game will "kick off" during the test.
select pg_temp.as_user(:'comm');
insert into weeks (league_id, season, week_number) values (:'lg', 2026, 15) returning id as wk \gset
insert into games (week_id, home_team, away_team, kickoff_at, featured)
  values (:'wk', 'KC', 'BUF', now() + interval '1 day', true) returning id as g1 \gset
insert into games (week_id, home_team, away_team, kickoff_at, featured)
  values (:'wk', 'PHI', 'DAL', now() + interval '2 days', true) returning id as g2 \gset
insert into games (week_id, home_team, away_team, kickoff_at)
  values (:'wk', 'WAS', 'NYG', now() + interval '3 days') returning id as g3 \gset
select public.add_market(:'g1', 'spread', -3.5);
select public.add_market(:'g1', 'player_prop', 275.5, 'Patrick Mahomes', 'passing_yds', 'Passing yards');
select public.add_market(:'g2', 'spread', -6.5);
select public.add_market(:'g3', 'spread', -1.5);
select id as kc_home  from lines where game_id = :'g1' and type = 'spread' and side = 'home' \gset
select id as kc_away  from lines where game_id = :'g1' and type = 'spread' and side = 'away' \gset
select id as pm_over  from lines where game_id = :'g1' and type = 'player_prop' and side = 'over' \gset
select id as phi_home from lines where game_id = :'g2' and side = 'home' \gset
select id as phi_away from lines where game_id = :'g2' and side = 'away' \gset
select id as was_home from lines where game_id = :'g3' and side = 'home' \gset

-- ---- lock-only games take spreads only
select throws_ok(format($$ select public.add_market(%L, 'total', 44.5) $$, :'g3'),
  'P0001', null, 'non-featured game cannot take a total');

-- ---- no picks on a draft week
select pg_temp.as_user(:'pat');
select throws_ok(format($$ select public.save_picks(%L, array[%L]::uuid[]) $$, :'wk', :'kc_home'),
  'P0001', null, 'cannot pick on a draft week');

select pg_temp.as_user(:'comm');
update weeks set tiebreaker_game_id = :'g2' where id = :'wk';
select public.publish_week(:'wk');

-- ---- happy path before kickoff
select pg_temp.as_user(:'pat');
select lives_ok(format($$ select public.save_picks(%L, array[%L,%L,%L]::uuid[], %L, 44) $$,
  :'wk', :'kc_home', :'pm_over', :'phi_away', :'kc_home'), 'save full card with lock + tiebreaker');
select is((select count(*)::int from picks where user_id = :'pat'), 3, '3 picks saved');
select is((select line_id from locks where user_id = :'pat'), :'kc_home'::uuid, 'lock saved');
select is((select guessed_total from tiebreaker_guesses where user_id = :'pat'), 44, 'tiebreaker saved');
select is((select game_id from tiebreaker_guesses where user_id = :'pat'), :'g2'::uuid, 'guess tied to tiebreaker game');

-- ---- featured-only picks; lock anywhere (spreads only), one per week, consistent with picks
select throws_ok(format($$ insert into picks (line_id) values (%L) $$, :'phi_home'),
  '23505', null, 'cannot pick both sides of a market');
select throws_ok(format($$ insert into picks (line_id) values (%L) $$, :'was_home'),
  'P0001', null, 'cannot pick a non-featured game');
select lives_ok(format($$ select public.save_picks(%L, array[%L,%L,%L]::uuid[], %L) $$,
  :'wk', :'kc_home', :'pm_over', :'phi_away', :'was_home'), 'lock on a non-featured game');
select is((select line_id from locks where user_id = :'pat'), :'was_home'::uuid, 'lock moved to the lock-only game');
select throws_ok(format($$ insert into locks (line_id) values (%L) $$, :'kc_home'),
  '23505', null, 'second lock rejected');
select throws_ok(format($$ select public.save_picks(%L, array[%L]::uuid[], %L) $$, :'wk', :'kc_home', :'pm_over'),
  'P0001', 'The Mortal Lock has to be a spread', 'lock must be a spread');
select throws_ok(format($$ select public.save_picks(%L, array[%L,%L,%L]::uuid[], %L) $$,
  :'wk', :'kc_home', :'pm_over', :'phi_away', :'kc_away'),
  'P0001', 'Your Mortal Lock has to be the same side you picked', 'lock cannot oppose your own pick');
select lives_ok(format($$ select public.save_picks(%L, array[%L,%L,%L]::uuid[], %L) $$,
  :'wk', :'kc_away', :'pm_over', :'phi_away', :'kc_away'), 'switch side and lock together before kickoff');
select is((select line_id from picks where user_id = :'pat' and game_id = :'g1' and market_key = 'spread'),
  :'kc_away'::uuid, 'side switched');
select throws_ok(format($$ select public.save_picks(%L, array[%L,%L,%L]::uuid[], %L) $$,
  :'wk', :'kc_home', :'pm_over', :'phi_away', :'kc_away'),
  'P0001', 'Your Mortal Lock is on the other side of that line', 'cannot switch a pick away from your lock');

-- ---- featured flag can't be pulled out from under picks
select pg_temp.as_user(:'comm');
select throws_ok(format($$ update games set featured = false where id = %L $$, :'g2'),
  'P0001', null, 'cannot unfeature a game with picks');

-- ---- cannot write picks for someone else; derived fields can't be spoofed
select pg_temp.as_user(:'sam');
insert into picks (line_id) values (:'kc_home');
select public.save_picks(:'wk', array[:'kc_home']::uuid[], :'was_home');
select is((select user_id from picks where line_id = :'kc_home' and user_id = :'sam'), :'sam'::uuid, 'owner forced to caller');
select is((select count(*)::int from picks where user_id = :'pat'), 0, 'sam cannot see pat''s picks before kickoff');
select is((select count(*)::int from locks where user_id = :'pat'), 0, 'sam cannot see pat''s lock before kickoff');
select is((select count(*)::int from tiebreaker_guesses where user_id = :'pat'), 0, 'sam cannot see pat''s guess before kickoff');
update locks set line_id = :'phi_home' where user_id = :'pat';
select pg_temp.as_admin();
select is((select line_id from locks where user_id = :'pat'), :'kc_away'::uuid, 'sam cannot modify pat''s lock');

-- ---- outsider
select pg_temp.as_user(:'outsider');
select throws_ok(format($$ insert into picks (line_id) values (%L) $$, :'phi_home'), '42501', null, 'non-member cannot pick');
select throws_ok(format($$ insert into locks (line_id) values (%L) $$, :'phi_home'), '42501', null, 'non-member cannot lock');

-- ---- KC game kicks off
select pg_temp.as_admin();
update games set kickoff_at = now() - interval '1 minute' where id = :'g1';

select pg_temp.as_user(:'pat');
select throws_ok(format($$ update picks set line_id = %L where user_id = %L and line_id = %L $$, :'kc_home', :'pat', :'kc_away'),
  'P0001', null, 'post-kickoff UPDATE fails');
select throws_ok(format($$ delete from picks where user_id = %L and line_id = %L $$, :'pat', :'pm_over'),
  'P0001', null, 'post-kickoff DELETE fails');
select pg_temp.as_user(:'sam');
select throws_ok(format($$ insert into picks (line_id) values (%L) $$, :'pm_over'),
  'P0001', null, 'post-kickoff INSERT fails');
select pg_temp.as_admin();
select throws_ok(format($$ update picks set updated_at = now() where user_id = %L and line_id = %L $$, :'pat', :'kc_away'),
  'P0001', null, 'post-kickoff UPDATE fails even for admin/service role');

-- saving the card again with started picks unchanged still works for unstarted games
select pg_temp.as_user(:'pat');
select lives_ok(format($$ select public.save_picks(%L, array[%L,%L,%L]::uuid[], %L) $$,
  :'wk', :'kc_away', :'pm_over', :'phi_home', :'kc_away'), 'can still change unstarted game after another kicks off');
select throws_ok(format($$ select public.save_picks(%L, array[%L,%L]::uuid[], %L) $$,
  :'wk', :'kc_away', :'phi_home', :'kc_away'), 'P0001', null, 'dropping a started pick via save_picks fails');
select throws_ok(format($$ select public.save_picks(%L, array[%L,%L,%L]::uuid[], %L) $$,
  :'wk', :'kc_away', :'pm_over', :'phi_home', :'was_home'), 'P0001', null, 'cannot move a lock off a started game');
select pg_temp.as_user(:'sam');
select throws_ok(format($$ select public.save_picks(%L, array[%L]::uuid[], %L) $$,
  :'wk', :'kc_home', :'kc_home'), 'P0001', null, 'cannot move a lock onto a started game');

-- ---- visibility after kickoff
select pg_temp.as_user(:'sam');
select is((select count(*)::int from picks where user_id = :'pat'), 2, 'started-game picks visible to league mates');
select is((select count(*)::int from picks where user_id = :'pat' and game_id = :'g2'), 0, 'unstarted-game picks still hidden');
select is((select line_id from locks where user_id = :'pat'), :'kc_away'::uuid, 'lock visible once its game kicks off');
select pg_temp.as_user(:'pat');
select is((select count(*)::int from locks where user_id = :'sam'), 0, 'lock on an unstarted game stays hidden');
select pg_temp.as_user(:'outsider');
select is((select count(*)::int from picks where user_id = :'pat'), 0, 'outsider never sees picks');

-- ---- void line: can't pick it
select pg_temp.as_user(:'comm');
select public.void_market(:'phi_home', 'test');
select pg_temp.as_user(:'sam');
select throws_ok(format($$ insert into picks (line_id) values (%L) $$, :'phi_away'), 'P0001', null, 'cannot pick a voided line');

-- ---- tiebreaker locks at its game's kickoff
select pg_temp.as_admin();
update games set kickoff_at = now() - interval '1 minute' where id = :'g2';
select pg_temp.as_user(:'pat');
select throws_ok(format($$ update tiebreaker_guesses set guessed_total = 50 where week_id = %L $$, :'wk'),
  'P0001', null, 'post-kickoff tiebreaker UPDATE fails');
select pg_temp.as_user(:'sam');
select throws_ok(format($$ insert into tiebreaker_guesses (week_id, game_id, guessed_total) values (%L, %L, 40) $$, :'wk', :'g2'),
  'P0001', null, 'post-kickoff tiebreaker INSERT fails');
select is((select guessed_total from tiebreaker_guesses where user_id = :'pat'), 44, 'guess visible after tiebreaker kickoff');

select * from finish();
rollback;
