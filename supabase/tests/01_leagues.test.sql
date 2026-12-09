begin;
\ir helpers.psql
select plan(12);

select pg_temp.mk_user('alice@x.test') as alice \gset
select pg_temp.mk_user('bob@x.test') as bob \gset
select pg_temp.mk_user('carol@x.test') as carol \gset

select is((select display_name from profiles where id = :'alice'), 'alice', 'profile auto-created on signup');

select pg_temp.as_user(:'alice');
select public.create_league('Sunday Crew', 5) as lg \gset
select is((select role::text from league_members where league_id = :'lg' and user_id = :'alice'),
  'commissioner', 'creator becomes commissioner');

select pg_temp.as_admin();
select invite_code as code from leagues where id = :'lg' \gset

select pg_temp.as_user(:'bob');
select is((select count(*)::int from leagues where id = :'lg'), 0, 'non-member cannot see league');
select is((select count(*)::int from profiles where id = :'alice'), 0, 'non-member cannot see others'' profiles');
select throws_ok($$ select public.join_league('nope') $$, 'P0002', null, 'bad invite code rejected');
select is(public.join_league(:'code'), :'lg'::uuid, 'join by invite code');
select is((select role::text from league_members where league_id = :'lg' and user_id = :'bob'), 'player', 'joiner is a player');
select is((select count(*)::int from profiles where id = :'alice'), 1, 'member sees league-mates');

-- player cannot change league settings (RLS filters update to 0 rows)
update leagues set name = 'hacked' where id = :'lg';
select pg_temp.as_admin();
select is((select name from leagues where id = :'lg'), 'Sunday Crew', 'player cannot rename league');

select pg_temp.as_user(:'bob');
select throws_ok(format($$ insert into league_members (league_id, user_id, role) values (%L, %L, 'commissioner') $$, :'lg', :'carol'),
  '42501', null, 'no direct insert into league_members');

select pg_temp.as_user(:'alice');
select throws_ok(format($$ delete from league_members where league_id = %L and user_id = %L $$, :'lg', :'alice'),
  'P0001', null, 'cannot remove last commissioner');

select pg_temp.as_admin();
set local role anon;
select throws_ok($$ select * from leagues $$, '42501', null, 'anon has no table access');

select * from finish();
rollback;
