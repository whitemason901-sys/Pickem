begin;
\ir helpers.psql
select plan(13);

select pg_temp.mk_user('comm@x.test') as comm \gset
select pg_temp.as_user(:'comm');
select public.create_league('Crew') as lg \gset
insert into weeks (league_id, season, week_number) values (:'lg', 2026, 13) returning id as wk \gset
insert into games (week_id, home_team, away_team, kickoff_at, featured)
  values (:'wk', 'LAR', 'KC', now() + interval '1 day', true) returning id as g1 \gset
select public.add_market(:'g1', 'spread', 1.5);
select id as home_sp from lines where game_id = :'g1' and side = 'home' \gset
select id as away_sp from lines where game_id = :'g1' and side = 'away' \gset
update weeks set tiebreaker_game_id = :'g1' where id = :'wk';
select public.publish_week(:'wk');

-- ---- the password is only issued to the database owner
select pg_temp.as_anon();
select throws_ok($$ select private.rotate_cron_secret() $$, '42501', null, 'anon cannot issue a password');
select throws_ok($$ select * from private.cron_secret $$, '42501', null, 'anon cannot read the stored hash');
select pg_temp.as_user(:'comm');
select throws_ok($$ select private.rotate_cron_secret() $$, '42501', null, 'signed-in users cannot issue a password either');

select pg_temp.as_admin();
select private.rotate_cron_secret() as secret \gset
select isnt((select hash from private.cron_secret), :'secret', 'only a hash is stored');

-- ---- wrong / missing password
select pg_temp.as_anon();
select throws_ok($$ select public.cron_games_to_grade('nope') $$, '42501', null, 'wrong password rejected');
select throws_ok(format($$ select public.cron_games_to_grade(%L) $$, repeat('a', 64)), '42501', null, 'guess of the right length rejected');
select throws_ok(format($$ select public.cron_apply_grades(%L, %L, 10, 17) $$, 'nope', :'g1'), '42501', null, 'cannot grade without the password');

-- ---- nothing to do before kickoff
select is((select count(*)::int from jsonb_array_elements(public.cron_games_to_grade(:'secret')) e where e->>'id' = :'g1'), 0, 'unstarted games are not listed');

select pg_temp.as_admin();
update games set kickoff_at = now() - interval '4 hours' where id = :'g1';
select pg_temp.as_anon();
select is((select count(*)::int from jsonb_array_elements(public.cron_games_to_grade(:'secret')) e where e->>'id' = :'g1'), 1, 'started game listed');

-- ---- grading
select is(public.cron_apply_grades(:'secret', :'g1', 10, 17, format(
  '[{"line_id":"%s","status":"graded","result":"loss"},{"line_id":"%s","status":"graded","result":"win"}]', :'home_sp', :'away_sp')::jsonb),
  2, 'grades written');
select pg_temp.as_admin();
select is((select home_score || '-' || away_score || ' ' || status || ' ' || (select grade_source::text from lines where id = :'home_sp') from games where id = :'g1'),
  '10-17 final api', 'score saved, source recorded as api');
select pg_temp.as_anon();
select is((select count(*)::int from jsonb_array_elements(public.cron_games_to_grade(:'secret')) e where e->>'id' = :'g1'), 0, 'fully graded game drops off the list');

-- ---- a typed score that disagrees with the feed wins
select pg_temp.as_admin();
update lines set status = 'open' where game_id = :'g1';
update games set home_score = 3, away_score = 0 where id = :'g1';
select pg_temp.as_anon();
select is(public.cron_apply_grades(:'secret', :'g1', 10, 17, format('[{"line_id":"%s","status":"graded","result":"loss"}]', :'home_sp')::jsonb),
  0, 'mismatched score: nothing graded');

select * from finish();
rollback;
