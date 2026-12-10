begin;
\ir helpers.psql
select plan(11);

-- A league with a published week, picks, a lock and a tiebreaker guess on a game that has kicked off.
select pg_temp.mk_user('dl_comm@x.test') as comm \gset
select pg_temp.mk_user('dl_pat@x.test') as pat \gset
select pg_temp.as_user(:'comm');
select public.create_league('Doomed') as lg \gset
select invite_code as code from leagues where id = :'lg' \gset
insert into weeks (league_id, season, week_number) values (:'lg', 2026, 13) returning id as wk \gset
insert into games (week_id, home_team, away_team, kickoff_at, featured)
  values (:'wk', 'LAR', 'KC', now() + interval '1 day', true) returning id as g1 \gset
select public.add_market(:'g1', 'spread', 1.5);
select id as home_sp from lines where game_id = :'g1' and side = 'home' \gset
update weeks set tiebreaker_game_id = :'g1' where id = :'wk';
select public.publish_week(:'wk');
select pg_temp.as_user(:'pat');
select public.join_league(:'code');
select public.save_picks(:'wk', array[:'home_sp']::uuid[], :'home_sp', 40);
select pg_temp.as_admin();
update games set kickoff_at = now() - interval '4 hours' where id = :'g1';

-- ---- who may delete
select pg_temp.as_anon();
select throws_ok(format($$ select public.delete_league(%L, 'Doomed') $$, :'lg'), '42501', null, 'anon cannot delete a league');
select pg_temp.as_user(:'pat');
select throws_ok(format($$ select public.delete_league(%L, 'Doomed') $$, :'lg'), '42501', null, 'a player cannot delete the league');
select pg_temp.as_user(:'comm');
select throws_ok(format($$ select public.delete_league(%L, 'doomed') $$, :'lg'), 'P0001', null, 'the name must match exactly');

-- ---- the guards still hold outside delete_league
select pg_temp.as_user(:'pat');
select throws_ok($$ delete from picks $$, 'P0001', null, 'a pick still cannot be deleted after kickoff');
select pg_temp.as_admin();
select is(current_setting('pickem.deleting_league', true), null, 'the bypass flag is not set by default');

-- ---- the commissioner deletes it
select pg_temp.as_user(:'comm');
select lives_ok(format($$ select public.delete_league(%L, 'Doomed') $$, :'lg'), 'commissioner deletes the league');
select pg_temp.as_admin();
select is((select count(*)::int from leagues where id = :'lg'), 0, 'league gone');
select is((select count(*)::int from weeks where league_id = :'lg') + (select count(*)::int from games where id = :'g1')
        + (select count(*)::int from lines where game_id = :'g1'), 0, 'weeks, games and lines gone');
select is((select count(*)::int from picks where week_id = :'wk') + (select count(*)::int from locks where week_id = :'wk')
        + (select count(*)::int from tiebreaker_guesses where week_id = :'wk'), 0, 'picks, lock and tiebreaker gone');
select is((select count(*)::int from league_members where league_id = :'lg') + (select count(*)::int from audit_log where league_id = :'lg'), 0, 'members and history gone');
select is((select count(*)::int from profiles where id in (:'comm', :'pat')), 2, 'people keep their accounts');

select * from finish();
rollback;
