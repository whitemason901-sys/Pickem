-- Pick reminders: Web Push subscriptions, notification settings, and the reminder job.
--
-- The job (/api/cron/reminders, run every 15 minutes by GitHub Actions) uses the same
-- CRON_SECRET password as the score pull. It unlocks two narrow functions:
--   cron_due_reminders: who is due a reminder right now (each one is claimed in the
--     same statement, so a reminder can never go out twice)
--   cron_drop_push_subscription: forget a device the push service says is gone

-- ---------------------------------------------------------------------------
-- Settings (both default on)
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column notify_reminders boolean not null default true,
  add column notify_mentions  boolean not null default true;
grant update (notify_reminders, notify_mentions) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- One row per device that turned notifications on
-- ---------------------------------------------------------------------------
create table public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  endpoint   text not null unique check (endpoint like 'https://%' and length(endpoint) <= 1000),
  p256dh     text not null check (length(p256dh) <= 200),
  auth       text not null check (length(auth) <= 100),
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;
create policy push_select on public.push_subscriptions for select to authenticated using (user_id = auth.uid());
create policy push_delete on public.push_subscriptions for delete to authenticated using (user_id = auth.uid());
-- No insert/update policy: devices are saved through save_push_subscription().
revoke insert, update on public.push_subscriptions from authenticated;

-- A device's endpoint belongs to whoever signed in on it last (e.g. a shared phone).
create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  delete from public.push_subscriptions where endpoint = p_endpoint;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
  values (auth.uid(), p_endpoint, p_p256dh, p_auth);
end;
$$;
revoke all on function public.save_push_subscription(text, text, text) from public, anon;
grant execute on function public.save_push_subscription(text, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Reminders sent. The key is what makes "never twice" hold:
-- one heads_up and one last_call per player, per week, per kickoff slot.
-- ---------------------------------------------------------------------------
create table public.reminder_log (
  user_id  uuid not null references public.profiles (id) on delete cascade,
  week_id  uuid not null references public.weeks (id) on delete cascade,
  slot     timestamptz not null, -- the kickoff the reminder was about
  kind     text not null check (kind in ('heads_up', 'last_call')),
  sent_at  timestamptz not null default now(),
  primary key (user_id, week_id, slot, kind)
);
alter table public.reminder_log enable row level security; -- no policies: job-only

-- ---------------------------------------------------------------------------
-- Due reminders. For every member of a published week: the next kickoff (within 3 hours)
-- that has a featured market they haven't picked. Within 60 minutes it's a last_call,
-- otherwise a heads_up. Windows, not exact times, because the scheduler can run late.
-- Only players with reminders on and at least one device. Each returned row is already
-- logged, so a failed or repeated run never double-sends.
-- ---------------------------------------------------------------------------
create or replace function public.cron_due_reminders(p_secret text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v jsonb;
begin
  perform private.check_cron_secret(p_secret);

  with open_markets as (
    select distinct w.id as week_id, w.league_id, g.id as game_id, g.kickoff_at, l.market_key
    from public.weeks w
    join public.games g on g.week_id = w.id
    join public.lines l on l.game_id = g.id
    where w.status = 'published' and g.featured and l.status = 'open'
      and g.kickoff_at > now() and g.kickoff_at <= now() + interval '3 hours'
  ), missing as (
    select m.*, lm.user_id
    from open_markets m
    join public.league_members lm on lm.league_id = m.league_id
    where not exists (
      select 1 from public.picks p
      where p.user_id = lm.user_id and p.game_id = m.game_id and p.market_key = m.market_key
    )
  ), slots as (
    select user_id, week_id, min(kickoff_at) as slot from missing group by user_id, week_id
  ), due as (
    select s.user_id, s.week_id, s.slot,
      case when s.slot <= now() + interval '60 minutes' then 'last_call' else 'heads_up' end as kind,
      (select count(*) from missing x where x.user_id = s.user_id and x.week_id = s.week_id and x.kickoff_at = s.slot) as picks_left
    from slots s
    join public.profiles pr on pr.id = s.user_id
    where pr.notify_reminders
      and exists (select 1 from public.push_subscriptions ps where ps.user_id = s.user_id)
  ), claimed as (
    insert into public.reminder_log (user_id, week_id, slot, kind)
    select user_id, week_id, slot, kind from due
    on conflict do nothing
    returning user_id, week_id, slot, kind
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'user_id', c.user_id, 'week_id', c.week_id, 'league_id', w.league_id, 'league_name', lg.name,
      'week_number', w.week_number, 'slot', c.slot, 'kind', c.kind, 'picks_left', d.picks_left,
      'subscriptions', (
        select jsonb_agg(jsonb_build_object('endpoint', ps.endpoint, 'p256dh', ps.p256dh, 'auth', ps.auth))
        from public.push_subscriptions ps where ps.user_id = c.user_id)
    )), '[]'::jsonb)
  into v
  from claimed c
  join due d on d.user_id = c.user_id and d.week_id = c.week_id and d.slot = c.slot and d.kind = c.kind
  join public.weeks w on w.id = c.week_id
  join public.leagues lg on lg.id = w.league_id;
  return v;
end;
$$;
revoke all on function public.cron_due_reminders(text) from public;
grant execute on function public.cron_due_reminders(text) to anon, authenticated;

create or replace function public.cron_drop_push_subscription(p_secret text, p_endpoint text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_cron_secret(p_secret);
  delete from public.push_subscriptions where endpoint = p_endpoint;
end;
$$;
revoke all on function public.cron_drop_push_subscription(text, text) from public;
grant execute on function public.cron_drop_push_subscription(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- "Still hasn't picked": for a published week, the next kickoff that has open featured
-- lines, and the members with no pick at all on the games at that kickoff.
-- Names only: picks stay hidden until kickoff as before. Members only.
-- ---------------------------------------------------------------------------
create or replace function public.who_hasnt_picked(p_week uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_league uuid := public.week_league(p_week);
  v_slot timestamptz;
begin
  if v_league is null or not public.is_member(v_league) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  select min(g.kickoff_at) into v_slot
  from public.games g
  join public.weeks w on w.id = g.week_id
  where g.week_id = p_week and w.status = 'published' and g.featured and g.kickoff_at > now()
    and exists (select 1 from public.lines l where l.game_id = g.id and l.status = 'open');
  if v_slot is null then
    return null;
  end if;
  return jsonb_build_object(
    'slot', v_slot,
    'games', (select count(*) from public.games g where g.week_id = p_week and g.featured and g.kickoff_at = v_slot),
    'players', coalesce((
      select jsonb_agg(jsonb_build_object('user_id', lm.user_id, 'name', pr.display_name) order by lower(pr.display_name))
      from public.league_members lm
      join public.profiles pr on pr.id = lm.user_id
      where lm.league_id = v_league
        and not exists (
          select 1 from public.picks p
          join public.games g on g.id = p.game_id
          where p.user_id = lm.user_id and p.week_id = p_week and g.featured and g.kickoff_at = v_slot)
    ), '[]'::jsonb));
end;
$$;
revoke all on function public.who_hasnt_picked(uuid) from public, anon;
grant execute on function public.who_hasnt_picked(uuid) to authenticated;
