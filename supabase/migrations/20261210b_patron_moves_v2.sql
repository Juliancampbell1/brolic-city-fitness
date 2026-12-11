-- Patron moves v2: move any set of exercises in one call (whole day, one group,
-- or picked exercises), and moving something back to the day the trainer
-- planned it clears the "Moved by patron" mark. Additive only.

create or replace function public.move_patron_exercises(p_token text, p_ids uuid[], p_to date)
returns integer language plpgsql security definer set search_path to '' as $function$
declare v_patron public.patrons; v_week uuid; v_pos integer; v_n integer := 0; r record;
  v_today date := (now() at time zone 'America/Chicago')::date; v_orig date;
begin
  select * into v_patron from public.patrons where link_token = p_token and active;
  if v_patron.id is null then raise exception 'This link is not active'; end if;
  if p_ids is null or cardinality(p_ids) = 0 then raise exception 'Nothing to move'; end if;
  if cardinality(p_ids) > 60 then raise exception 'Too many at once'; end if;
  if p_to < v_today - 14 or p_to > v_today + 90 then raise exception 'Pick a day closer to today'; end if;

  insert into public.plan_weeks (patron_id, week_start)
    values (v_patron.id, date_trunc('week', p_to)::date)
    on conflict (patron_id, week_start) do update set week_start = excluded.week_start
    returning id into v_week;
  select coalesce(max(position), 0) into v_pos from public.plan_exercises
    where week_id = v_week and day_of_week = extract(isodow from p_to);

  for r in
    select e.id, w.week_start + e.day_of_week - 1 as on_day, e.moved_from, e.moved_by_patron
    from public.plan_exercises e join public.plan_weeks w on w.id = e.week_id
    where w.patron_id = v_patron.id and e.id = any(p_ids)
    order by w.week_start, e.day_of_week, e.position
  loop
    if r.on_day = p_to then continue; end if;
    v_pos := v_pos + 1; v_n := v_n + 1;
    v_orig := case when r.moved_by_patron then coalesce(r.moved_from, r.on_day) else r.on_day end;
    update public.plan_exercises set
      week_id = v_week, day_of_week = extract(isodow from p_to), position = v_pos,
      moved_by_patron = (v_orig <> p_to),
      moved_from = case when v_orig <> p_to then v_orig end
    where id = r.id;
  end loop;
  return v_n;
end; $function$;
revoke all on function public.move_patron_exercises(text, uuid[], date) from public;
grant execute on function public.move_patron_exercises(text, uuid[], date) to anon, authenticated;
