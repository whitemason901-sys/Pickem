begin;
\ir helpers.psql
select plan(20);

select pg_temp.mk_user('comm@x.test') as comm \gset
select pg_temp.mk_user('pat@x.test') as pat \gset

select pg_temp.as_user(:'comm');
select public.create_league('Crew') as lg \gset
select pg_temp.as_admin();
select invite_code as code from leagues where id = :'lg' \gset
select pg_temp.as_user(:'pat');  select public.join_league(:'code');

select pg_temp.as_user(:'comm');
insert into weeks (league_id, season, week_number) values (:'lg', 2026, 15) returning id as wk \gset
insert into games (week_id, home_team, away_team, kickoff_at, featured)
  values (:'wk', 'KC', 'BUF', now() + interval '1 day', true) returning id as g1 \gset
-- lock-only games: pat locks g2; nobody touches g3
insert into games (week_id, home_team, away_team, kickoff_at)
  values (:'wk', 'PHI', 'DAL', now() + interval '1 day') returning id as g2 \gset
insert into games (week_id, home_team, away_team, kickoff_at)
  values (:'wk', 'WAS', 'NYG', now() + interval '1 day') returning id as g3 \gset
select public.add_market(:'g2', 'spread', -6.5);
select public.add_market(:'g3', 'spread', -1.5);
select id as phi_home from lines where game_id = :'g2' and side = 'home' \gset
select id as phi_away from lines where game_id = :'g2' and side = 'away' \gset
select public.add_market(:'g1', 'spread', -3);
select public.add_market(:'g1', 'player_prop', 275.5, 'Patrick Mahomes', 'passing_yds', 'Passing yards');
select id as home_sp from lines where game_id = :'g1' and type = 'spread' and side = 'home' \gset
select id as away_sp from lines where game_id = :'g1' and type = 'spread' and side = 'away' \gset
select id as pm_over from lines where game_id = :'g1' and type = 'player_prop' and side = 'over' \gset
select id as pm_under from lines where game_id = :'g1' and type = 'player_prop' and side = 'under' \gset
update weeks set tiebreaker_game_id = :'g1' where id = :'wk';
select public.publish_week(:'wk');
select pg_temp.as_user(:'pat');
select public.save_picks(:'wk', array[:'home_sp', :'pm_over']::uuid[], :'phi_home');
select pg_temp.as_user(:'comm');

-- ---- before kickoff: no scores, no grades
select throws_ok(format($$ select public.apply_grades(%L, 27, 24) $$, :'g1'), 'P0001', 'Scores can only be entered after kickoff', 'no scores before kickoff');
select throws_ok(format($$ select public.apply_grades(%L, null, null, '[{"line_id":"%s","status":"graded","result":"win","source":"manual"}]') $$, :'g1', :'home_sp'),
  'P0001', 'A line can only be graded after its game kicks off', 'no grades before kickoff');

select pg_temp.as_admin();
update games set kickoff_at = now() - interval '4 hours' where week_id = :'wk';

-- ---- player cannot grade
select pg_temp.as_user(:'pat');
select throws_ok(format($$ select public.apply_grades(%L, 27, 24) $$, :'g1'), '42501', null, 'player cannot grade');

-- ---- commissioner grades: score + both spread sides as push (KC by 3 on -3)
select pg_temp.as_user(:'comm');
select is(public.apply_grades(:'g1', 27, 24, format(
  '[{"line_id":"%s","status":"graded","result":"push","source":"manual"},{"line_id":"%s","status":"graded","result":"push","source":"manual"}]',
  :'home_sp', :'away_sp')::jsonb), 2, 'two lines graded');
select is((select home_score || '-' || away_score || ' ' || status from games where id = :'g1'), '27-24 final', 'score saved, game final');
select is((select result::text from lines where id = :'home_sp'), 'push', 'push stored');
select isnt((select graded_by from lines where id = :'home_sp'), null, 'graded_by recorded');
select is((select grade_source::text from lines where id = :'home_sp'), 'manual', 'grade source recorded');
select throws_ok(format($$ select public.apply_grades(%L, 27, null) $$, :'g1'), 'P0001', 'Enter both scores', 'both scores required');

-- ---- props: player didn't play -> needs_review, then override
select public.apply_grades(:'g1', null, null, format(
  '[{"line_id":"%s","status":"needs_review","result":null,"source":"manual"},{"line_id":"%s","status":"needs_review","result":null,"source":"manual"}]',
  :'pm_over', :'pm_under')::jsonb);
select is((select status::text from lines where id = :'pm_over'), 'needs_review', 'prop flagged for review');
select throws_ok(format($$ select public.finalize_week(%L) $$, :'wk'), 'P0001', '2 line(s) still need a result', 'cannot finalize with lines needing review (prop + locked game)');
select public.apply_grades(:'g1', null, null, format(
  '[{"line_id":"%s","status":"graded","result":"win","actual_value":301,"source":"override"},{"line_id":"%s","status":"graded","result":"loss","actual_value":301,"source":"override"}]',
  :'pm_over', :'pm_under')::jsonb);
select is((select result::text || ' ' || actual_value || ' ' || grade_source from lines where id = :'pm_over'), 'win 301.0 override', 'override with actual value');

-- ---- voided lines are never re-graded
select public.void_market(:'pm_over', 'DNP');
select is(public.apply_grades(:'g1', null, null, format('[{"line_id":"%s","status":"graded","result":"win","source":"manual"}]', :'pm_over')::jsonb),
  0, 'apply_grades skips void lines');
select is((select status::text from lines where id = :'pm_under'), 'void', 'void covers both sides');

-- ---- audit + finalize
select ok((select count(*) from audit_log where league_id = :'lg' and action = 'line_graded') >= 4, 'grades audited');
select throws_ok(format($$ select public.finalize_week(%L) $$, :'wk'), 'P0001', '1 line(s) still need a result', 'a locked lock-only game needs a result');
select is(public.apply_grades(:'g2', 20, 24, format(
  '[{"line_id":"%s","status":"graded","result":"loss","source":"manual"},{"line_id":"%s","status":"graded","result":"win","source":"manual"}]',
  :'phi_home', :'phi_away')::jsonb), 2, 'locked game graded');
select is((select status::text from lines where game_id = :'g3' and side = 'home'), 'open', 'untouched lock-only game left ungraded');
select lives_ok(format($$ select public.finalize_week(%L) $$, :'wk'), 'finalize once every picked or locked line is decided');
select is((select status::text from weeks where id = :'wk'), 'final', 'week is final');

select * from finish();
rollback;
