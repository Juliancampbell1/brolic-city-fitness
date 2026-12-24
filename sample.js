/* Sample plan for the public "Try the sample plan" button (index.html?sample).
   Stands in for the database with a made-up client. Everything lives in this browser tab:
   nothing is sent anywhere, and a refresh starts it over. */
function bcfSample(){
  let calls = null;   // built on first use, once the app's date helpers are ready
  return { rpc: async (name, args) => { calls = calls || bcfSampleCalls();
    return calls[name] ? { data: calls[name](args || {}), error:null } : { data:null, error:{ message:'Not part of the sample' } }; } };
}
function bcfSampleCalls(){
  const move = slug => new URL('pt-simplifier/#' + slug, location.href).href;
  const X = (what, kind, why_action, sets, reps, effort, eq, eq_setup, slug, more) =>
    ({ what, kind, why_action, sets, reps, effort, eq, eq_setup, video_url: slug ? move(slug) : null, ...more });
  // One week, Monday first. Exercise names and setups match the PT Simplifier.
  const WEEK = [
    [ X('Low cable curl','pull','Biceps: flex the elbow','3','12',6,'Functional trainer','Pulley at the bottom, facing the machine','low-cable-curl'),
      X('Cable reverse fly','pull','Back: retract the shoulder blades','3','12',6,'Functional trainer','Pulleys in the middle, cables crossed','cable-reverse-fly'),
      X('Dumbbell curl','pull','Biceps: flex the elbow','2','10',7,'Dumbbells','Standing, elbows at your sides','dumbbell-curl') ],
    [ X('Cable fly','push','Chest: adduct the arms','3','12',6,'Functional trainer','Pulleys in the middle, arms wide','cable-fly'),
      X('Cable pushdown','push','Triceps: extend the elbow','3','12',6,'Functional trainer','Pulley at the top, elbows pinned','cable-pushdown'),
      X('Dumbbell kickback','push','Triceps: extend the elbow','2','12',5,'Dumbbells','Hinged forward, upper arm at your side','dumbbell-kickback') ],
    [ X('Cable goblet squat','legs','Quads: extend the knee','3','10',7,'Functional trainer','Pulleys at the bottom, handles at your chest','cable-goblet-squat'),
      X('Machine leg curl','legs','Hamstrings: flex the knee','3','12',6,'Machine','Pad behind the ankles','machine-leg-curl'),
      X('Bodyweight calf raise','legs','Calves: plantar flex the ankle','3','15',5,'Bodyweight','Balls of the feet on a step','bodyweight-calf-raise') ],
    [ X('Easy walk','cardio','Keep it light enough to talk',null,null,3,'None','',null,{ note:'20 to 30 minutes' }),
      X('Wall tibialis raise','legs','Tibialis: dorsiflex the ankle','2','15',4,'Bodyweight','Leaning back on a wall','wall-tibialis-raise') ],
    [ X('Dumbbell fly','push','Chest: adduct the arms','3','10',6,'Dumbbells','Lying face up on a bench','dumbbell-fly'),
      X('Bent-over reverse fly','pull','Back: retract the shoulder blades','3','10',6,'Dumbbells','Hinged forward','bent-over-reverse-fly'),
      X('Band pushdown','push','Triceps: extend the elbow','2','15',5,'Resistance band','Band on the pull-up bar','band-pushdown') ],
    [ X('Bike ride','cardio','Steady pace',null,null,5,'Bike','',null,{ note:'30 minutes' }),
      X('Mid band curl','pull','Biceps: flex the elbow','2','15',5,'Resistance band','Band on a middle rung','mid-band-curl') ],
    [ X('Easy stretch','mobility','Slow breaths, nothing forced',null,null,2,'None','',null,{ note:'10 minutes' }),
      X('Seated band leg extension','legs','Quads: extend the knee','2','12',4,'Resistance band','Band on the bottom rung','seated-band-leg-extension') ]
  ];
  const TERMS = { flex:'Bend a joint, so the angle gets smaller.', extend:'Straighten a joint, so the angle gets bigger.',
    adduct:'Bring a limb in toward the middle of your body.', retract:'Pull the shoulder blades back and together.',
    'plantar flex':'Point the toes away from you.', dorsiflex:'Pull the toes up toward your shin.' };

  const now = new Date(), today = ymd(now), first = addDays(mondayOf(now), -42), plan = [], acts = [];
  let n = 0;
  for (let i = 0; i < 91; i++){
    const date = ymd(addDays(first, i));
    WEEK[i % 7].forEach((e, j) => plan.push({ ...e, id:'s' + (n++), date, moved_from:null, done: date < today || (date === today && j === 0) }));
  }
  const yesterday = ymd(addDays(now, -1));
  acts.push({ id:'a0', activity:'Walk', action:'With the dog', duration:'30 min', performed_on:yesterday });

  const byDay = list => list.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  return {
    get_patron_page({ p_week_start:from }){
      const to = ymd(addDays(parseYmd(from), 6)), inWeek = d => d >= from && d <= to;
      return { first_name:'Alex', week_start:from, type_colors:null,
        notes: from === ymd(mondayOf(now)) ? 'Tick off what you finish, or tap an exercise to see the details.' : null,
        exercises: byDay(plan.filter(e => inWeek(e.date))).map(e => ({ ...e, day: dayIndex(parseYmd(e.date)) + 1 })),
        activities: acts.filter(a => inWeek(a.performed_on)).map(a => ({ ...a })), joint_actions:TERMS };
    },
    get_patron_range: ({ p_from, p_to }) => ({ type_colors:null, exercises: byDay(plan.filter(e => e.date >= p_from && e.date <= p_to)).map(e => ({ ...e })) }),
    set_patron_exercise_done({ p_id, p_done }){ const e = plan.find(x => x.id === p_id); if (e) e.done = p_done; return null; },
    move_patron_exercises({ p_ids, p_to }){
      plan.filter(e => p_ids.includes(e.id)).forEach(e => { const was = e.moved_from || e.date; e.date = p_to; e.moved_from = was === p_to ? null : was; });
      return p_ids.length;
    },
    add_patron_activity(a){ acts.push({ id:'a' + acts.length, activity:a.p_activity, action:a.p_action, duration:a.p_duration, performed_on:a.p_performed_on }); return null; }
  };
}
/* The strip above the sample, so nobody mistakes it for a real client's page */
function bcfSampleBar(){
  const b = document.createElement('div');
  b.style.cssText = 'background:#C69C6C;color:#000;font-size:14px;line-height:1.35';
  b.innerHTML = '<div class="wrap" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 20px"><span><b>Sample plan.</b> Made-up client. Nothing you do here is saved or sent.</span><a href="app/" style="flex:none;color:#000;font-weight:700;min-height:44px;display:inline-flex;align-items:center">About the app</a></div>';
  document.body.insertBefore(b, document.getElementById('app'));
}
