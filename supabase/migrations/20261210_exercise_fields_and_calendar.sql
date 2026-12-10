-- Plan Builder: new exercise fields + per-client activity-type colors + calendar range.
-- Additive only: the old type_time column is kept (the app still writes a summary into it),
-- so older copies of the page keep working.

alter table public.plan_exercises
  add column if not exists eq_setup text,
  add column if not exists effort   smallint check (effort between 1 and 10),
  add column if not exists sets     text,
  add column if not exists reps     text,
  add column if not exists seconds  text,
  add column if not exists note     text,
  add column if not exists kind     text;   -- activity type: push, pull, legs, core, cardio, mobility

alter table public.patrons
  add column if not exists type_colors jsonb not null default '{}'::jsonb;

-- Move old Time/Type values into the closest new field, only for rows not yet converted.
-- "3x10" / "3 X 10" / "2-3xAMAP"  -> sets + reps
update public.plan_exercises e set sets = s.m[1], reps = s.m[2]
from (select id, regexp_match(type_time, '^\s*(\d+(?:-\d+)?)\s*[xX]\s*(\d+(?:-\d+)?|AMR?S?AP)\s*$') m
      from public.plan_exercises) s
where s.id = e.id and s.m is not null and e.sets is null and e.reps is null and e.note is null;
-- "3x10x3s" -> sets + reps + seconds (hold)
update public.plan_exercises e set sets = s.m[1], reps = s.m[2], seconds = s.m[3]
from (select id, regexp_match(type_time, '^\s*(\d+)\s*[xX]\s*(\d+)\s*[xX]\s*(\d+)\s*s(?:ec)?\s*$') m
      from public.plan_exercises) s
where s.id = e.id and s.m is not null and e.sets is null and e.reps is null and e.note is null;
-- "AMAP" alone -> reps
update public.plan_exercises set reps = upper(trim(type_time))
where type_time ~* '^\s*AMR?S?AP\s*$' and sets is null and reps is null and note is null;
-- Anything else keeps its exact old text as a note
update public.plan_exercises set note = type_time
where type_time is not null and trim(type_time) <> ''
  and sets is null and reps is null and seconds is null and note is null;

-- Copy last week: include the new fields
create or replace function public.copy_last_week(p_patron uuid, p_week_start date)
returns uuid language plpgsql set search_path to '' as $function$
declare v_prev uuid; v_new uuid;
begin
  if not public.is_trainer() then raise exception 'Only the trainer can copy plans'; end if;
  select id into v_prev from public.plan_weeks
    where patron_id = p_patron and week_start < p_week_start order by week_start desc limit 1;
  if v_prev is null then raise exception 'No earlier week to copy'; end if;
  insert into public.plan_weeks (patron_id, week_start) values (p_patron, p_week_start)
    on conflict (patron_id, week_start) do update set week_start = excluded.week_start
    returning id into v_new;
  insert into public.plan_exercises (week_id, day_of_week, position, what, why_action, type_time, eq, video_url,
                                     eq_setup, effort, sets, reps, seconds, note, kind)
    select v_new, day_of_week, position, what, why_action, type_time, eq, video_url,
           eq_setup, effort, sets, reps, seconds, note, kind
    from public.plan_exercises where week_id = v_prev;
  return v_new;
end; $function$;

-- Patron page: same as before, plus the new fields and the client's colors
create or replace function public.get_patron_page(p_token text, p_week_start date default null)
returns json language plpgsql stable security definer set search_path to '' as $function$
declare v_patron public.patrons; v_week date; v_week_id uuid;
begin
  select * into v_patron from public.patrons where link_token = p_token and active;
  if v_patron.id is null then raise exception 'This link is not active'; end if;
  v_week := coalesce(p_week_start, date_trunc('week', (now() at time zone 'America/Chicago'))::date);
  select id into v_week_id from public.plan_weeks where patron_id = v_patron.id and week_start = v_week;
  return json_build_object(
    'first_name', split_part(v_patron.full_name, ' ', 1),
    'week_start', v_week,
    'type_colors', v_patron.type_colors,
    'notes', (select notes from public.plan_weeks where id = v_week_id),
    'exercises', coalesce((
      select json_agg(json_build_object(
        'day', e.day_of_week, 'what', e.what, 'why_action', e.why_action,
        'type_time', e.type_time, 'eq', e.eq, 'video_url', e.video_url,
        'eq_setup', e.eq_setup, 'effort', e.effort, 'sets', e.sets, 'reps', e.reps,
        'seconds', e.seconds, 'note', e.note, 'kind', e.kind)
        order by e.day_of_week, e.position)
      from public.plan_exercises e where e.week_id = v_week_id), '[]'::json),
    'activities', coalesce((
      select json_agg(json_build_object(
        'id', a.id, 'activity', a.activity, 'action', a.action,
        'duration', a.duration, 'performed_on', a.performed_on)
        order by a.performed_on, a.created_at)
      from public.activity_logs a
      where a.patron_id = v_patron.id and a.performed_on between v_week and v_week + 6), '[]'::json),
    'joint_actions', (select coalesce(json_object_agg(term, definition), '{}'::json) from public.joint_actions)
  );
end; $function$;

-- Patron calendar: planned exercises for a date range (view-only, max ~2 months)
create or replace function public.get_patron_range(p_token text, p_from date, p_to date)
returns json language plpgsql stable security definer set search_path to '' as $function$
declare v_patron public.patrons;
begin
  select * into v_patron from public.patrons where link_token = p_token and active;
  if v_patron.id is null then raise exception 'This link is not active'; end if;
  if p_to < p_from or p_to - p_from > 62 then raise exception 'Range too long'; end if;
  return json_build_object(
    'type_colors', v_patron.type_colors,
    'exercises', coalesce((
      select json_agg(json_build_object(
        'date', w.week_start + e.day_of_week - 1, 'what', e.what, 'why_action', e.why_action, 'kind', e.kind)
        order by w.week_start, e.day_of_week, e.position)
      from public.plan_weeks w join public.plan_exercises e on e.week_id = w.id
      where w.patron_id = v_patron.id
        and w.week_start + e.day_of_week - 1 between p_from and p_to), '[]'::json)
  );
end; $function$;
