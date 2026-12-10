begin;
\ir helpers.psql
select plan(24);

select pg_temp.mk_user('rm_comm@x.test') as comm \gset
select pg_temp.mk_user('rm_pat@x.test') as pat \gset
select pg_temp.mk_user('rm_sam@x.test') as sam \gset
select pg_temp.mk_user('rm_out@x.test') as outsider \gset
select pg_temp.as_admin();
update profiles set display_name = 'Comm' where id = :'comm';
update profiles set display_name = 'Pat' where id = :'pat';
update profiles set display_name = 'Sam' where id = :'sam';

select pg_temp.as_user(:'comm');
select public.create_league('Reminders') as lg \gset
select pg_temp.as_admin();
select invite_code as code from leagues where id = :'lg' \gset
select pg_temp.as_user(:'pat'); select public.join_league(:'code');
select pg_temp.as_user(:'sam'); select public.join_league(:'code');

-- Slot A (two featured games at the same kickoff, 2 hours out) and slot B (a day out).
select pg_temp.as_user(:'comm');
insert into weeks (league_id, season, week_number) values (:'lg', 2026, 16) returning id as wk \gset
insert into games (week_id, home_team, away_team, kickoff_at, featured)
  values (:'wk', 'KC', 'BUF', date_trunc('minute', now()) + interval '2 hours', true) returning id as g1 \gset
insert into games (week_id, home_team, away_team, kickoff_at, featured)
  values (:'wk', 'PHI', 'DAL', date_trunc('minute', now()) + interval '2 hours', true) returning id as g2 \gset
insert into games (week_id, home_team, away_team, kickoff_at, featured)
  values (:'wk', 'SF', 'SEA', now() + interval '1 day', true) returning id as g3 \gset
select public.add_market(:'g1', 'spread', -3.5);
select public.add_market(:'g1', 'total', 47.5);
select public.add_market(:'g2', 'spread', -6.5);
select public.add_market(:'g3', 'spread', 2.5);
select id as kc_home from lines where game_id = :'g1' and type = 'spread' and side = 'home' \gset
select id as g1_over from lines where game_id = :'g1' and type = 'total' and side = 'over' \gset
select id as phi_home from lines where game_id = :'g2' and side = 'home' \gset
update weeks set tiebreaker_game_id = :'g3' where id = :'wk';
select public.publish_week(:'wk');

-- Comm picks everything in slot A, Pat one of its three markets, Sam nothing.
select public.save_picks(:'wk', array[:'kc_home', :'g1_over', :'phi_home']::uuid[]);
select pg_temp.as_user(:'pat');
select public.save_picks(:'wk', array[:'kc_home']::uuid[]);

-- ---- settings and devices
select is((select notify_reminders and notify_mentions from profiles where id = :'pat'), true, 'notifications default on');
select throws_ok($$ insert into push_subscriptions (user_id, endpoint, p256dh, auth) values (auth.uid(), 'https://push.example/x', 'k', 'a') $$,
  '42501', null, 'devices cannot be inserted directly');
select lives_ok($$ select public.save_push_subscription('https://push.example/pat', 'k1', 'a1') $$, 'Pat saves a device');
select lives_ok($$ update profiles set notify_mentions = false where id = auth.uid() $$, 'Pat can change own settings');
select pg_temp.as_user(:'sam');
select is((select count(*)::int from push_subscriptions), 0, 'Sam cannot see Pat''s device');
select lives_ok($$ select public.save_push_subscription('https://push.example/sam', 'k2', 'a2') $$, 'Sam saves a device');
select pg_temp.as_anon();
select throws_ok($$ select public.save_push_subscription('https://push.example/anon', 'k', 'a') $$, '42501', null, 'signed-out visitors cannot save a device');

-- ---- the job
select throws_ok($$ select public.cron_due_reminders('nope') $$, '42501', null, 'wrong password rejected');
select pg_temp.as_admin();
select private.rotate_cron_secret() as secret \gset
select pg_temp.as_anon();
select public.cron_due_reminders(:'secret') as run1 \gset
select is((select count(*)::int from jsonb_array_elements(:'run1'::jsonb) e where e->>'week_id' = :'wk'), 2, 'Pat and Sam are due; Comm picked everything');
select is((select e->>'kind' || ' ' || (e->>'picks_left') from jsonb_array_elements(:'run1'::jsonb) e where e->>'user_id' = :'pat'),
  'heads_up 2', 'Pat: heads-up, 2 markets left in the slot');
select is((select (e->>'picks_left')::int from jsonb_array_elements(:'run1'::jsonb) e where e->>'user_id' = :'sam'), 3, 'Sam: 3 left');
select is((select jsonb_array_length(e->'subscriptions') from jsonb_array_elements(:'run1'::jsonb) e where e->>'user_id' = :'pat'), 1, 'device keys included');
select is((select count(*)::int from jsonb_array_elements(public.cron_due_reminders(:'secret')) e where e->>'week_id' = :'wk'), 0, 'nothing sends twice');

-- Kickoff now 30 minutes out: last call (once).
select pg_temp.as_admin();
update games set kickoff_at = date_trunc('minute', now()) + interval '30 minutes' where id in (:'g1', :'g2');
select pg_temp.as_anon();
select public.cron_due_reminders(:'secret') as run2 \gset
select is((select string_agg(e->>'kind', ',') from jsonb_array_elements(:'run2'::jsonb) e where e->>'user_id' = :'pat'), 'last_call', 'last call inside 60 minutes');
select is((select count(*)::int from jsonb_array_elements(public.cron_due_reminders(:'secret')) e where e->>'week_id' = :'wk'), 0, 'last call only once');

-- Reminders off: Sam drops out. Slot A kicks off; slot B moves inside 3 hours: a new heads-up for Pat.
select pg_temp.as_admin();
update profiles set notify_reminders = false where id = :'sam';
update games set kickoff_at = now() - interval '5 minutes' where id in (:'g1', :'g2');
update games set kickoff_at = date_trunc('minute', now()) + interval '150 minutes' where id = :'g3';
select pg_temp.as_anon();
select public.cron_due_reminders(:'secret') as run3 \gset
select is((select string_agg(e->>'user_id' || ':' || (e->>'kind'), ',') from jsonb_array_elements(:'run3'::jsonb) e where e->>'week_id' = :'wk'),
  :'pat' || ':heads_up', 'new kickoff slot gets its own heads-up; reminders-off player skipped');
select pg_temp.as_admin();
select is((select count(*)::int from reminder_log where week_id = :'wk' and user_id = :'pat'), 3, 'three sends logged for Pat');
select pg_temp.as_anon();

-- ---- dead devices
select lives_ok(format($$ select public.cron_drop_push_subscription(%L, 'https://push.example/pat') $$, :'secret'), 'job drops a dead device');
select throws_ok($$ select public.cron_drop_push_subscription('nope', 'https://push.example/sam') $$, '42501', null, 'dropping needs the password');
select pg_temp.as_admin();
select is((select count(*)::int from push_subscriptions where endpoint like 'https://push.example/%'), 1, 'only Sam''s device left');

-- ---- "Still hasn't picked" (slot B now: nobody has picked SF @ SEA)
select pg_temp.as_user(:'outsider');
select throws_ok(format($$ select public.who_hasnt_picked(%L) $$, :'wk'), '42501', null, 'outsiders cannot see who hasn''t picked');
select pg_temp.as_user(:'pat');
select is((select jsonb_agg(p->>'name') from jsonb_array_elements(public.who_hasnt_picked(:'wk')->'players') p),
  '["Comm", "Pat", "Sam"]'::jsonb, 'everyone missing for the next kickoff, by name');
select pg_temp.as_admin();
select id as sf_line from lines where game_id = :'g3' and side = 'home' \gset
select pg_temp.as_user(:'sam');
select public.save_picks(:'wk', array[:'sf_line']::uuid[]);
select is((select jsonb_agg(p->>'name') from jsonb_array_elements(public.who_hasnt_picked(:'wk')->'players') p),
  '["Comm", "Pat"]'::jsonb, 'a player drops off once they pick that kickoff');
select ok((public.who_hasnt_picked(:'wk')->'players')::text not like '%line%', 'names only, no picks');

select * from finish();
rollback;
