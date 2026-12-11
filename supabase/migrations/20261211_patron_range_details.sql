-- The patron's 30-day view shows each day's full plan (sets, reps, effort, EQ), not just names.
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
        'id', e.id, 'date', w.week_start + e.day_of_week - 1, 'what', e.what, 'why_action', e.why_action,
        'kind', e.kind, 'sets', e.sets, 'reps', e.reps, 'seconds', e.seconds, 'effort', e.effort,
        'eq', e.eq, 'note', e.note, 'type_time', e.type_time,
        'moved_from', case when e.moved_by_patron then e.moved_from end)
        order by w.week_start, e.day_of_week, e.position)
      from public.plan_weeks w join public.plan_exercises e on e.week_id = w.id
      where w.patron_id = v_patron.id
        and w.week_start + e.day_of_week - 1 between p_from and p_to), '[]'::json)
  );
end; $function$;
