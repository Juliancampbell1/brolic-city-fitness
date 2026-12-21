/* Brolic City Fitness · Muscles targeted body map
   Shared by pt-simplifier/ (full map) and index.html (thumbnail on the patron page).
   Colours follow the Simplicity Model roles: working green, secondary dashed, neutral grey, relaxed orange. */
(function () {
  // Left half of the figure (viewer's left). The right half is mirrored at x = 50.
  var OUTLINE = [[45.5,28],[45,33],[39,36],[31,39],[25.5,44],[23.5,52],[22.5,62],[21,74],[19.5,84],[17,96],[15,108],[13.5,116],
    [11.5,122],[11,130],[13.5,134],[16.5,131],[17.5,124],[19,116],[22,104],[25,92],[27.5,82],[29,70],[30,62],[31.5,72],[33,84],
    [34,96],[33,106],[31,114],[29.5,126],[29.5,140],[31,152],[31,162],[30.5,174],[32.5,190],[34.5,203],[33,210],[36,214],[43,214],
    [44.5,208],[44,200],[44.5,186],[45.5,172],[45,160],[45.5,150],[46.5,138],[47.5,126],[50,118]];
  var FRONT = {
    traps: [[45,30],[40,35.5],[45.5,36.5],[48,33]],
    delts: [[31.5,39.5],[26,44],[24,52],[24.5,60],[28,58],[31,50],[35,42]],
    chest: [[48.5,40],[40,39.5],[35,42.5],[31.5,50],[31,58],[35,63],[42,64],[48.5,61]],
    biceps: [[25,62],[24,70],[24.5,78],[27.5,80],[28.5,70],[28.5,63]],
    forearms: [[20,86],[17.5,98],[16,110],[19,111],[22.5,100],[26,88],[26,84]],
    abs: [[49.5,63],[43.5,63.5],[42,72],[41.5,84],[42,96],[43.5,106],[46,112],[49.5,114]],
    obliques: [[41.5,64.5],[35.5,64],[33,74],[33.5,88],[35,98],[41,104],[40.5,90],[40.5,76]],
    hipflex: [[40.5,107],[35,107],[33,112],[38,117],[44,117],[46.5,113]],
    quads: [[32,116],[30.5,128],[31,142],[34,151],[40,153],[44.5,146],[45.5,132],[42,121],[37,119]],
    adductors: [[46.5,121],[43,124],[45.5,134],[46.5,144],[48.5,130]],
    tib: [[33,160],[32.5,172],[35,186],[37,198],[39,186],[38,168],[36,158]],
    calves: [[41.5,160],[40.5,172],[43.5,180],[44.5,168],[44,158]]
  };
  var BACK = {
    traps: [[50,27],[46,29],[40,35],[33,39],[40,44],[46,52],[50,70]],
    delts: [[31.5,39.5],[26,44],[24,52],[24.5,60],[29,57],[33,46],[37,40]],
    lats: [[34,50],[31.5,60],[32.5,74],[36,86],[41.5,96],[42.5,88],[42,72],[40,58],[38.5,49]],
    triceps: [[25,60],[23.5,70],[24,80],[27.5,81],[29,70],[29,62]],
    forearms: [[20,86],[17.5,98],[16,110],[19,111],[22.5,100],[26,88],[26,84]],
    lowerback: [[49.5,56],[45.5,60],[43,74],[43,90],[44,102],[45.5,110],[49.5,113]],
    glutes: [[33,108],[31,118],[33.5,128],[41,132],[48.5,128],[49,116],[45,110],[39,106]],
    hams: [[31,132],[30.5,142],[32.5,152],[38,155],[45,152],[46.5,140],[45,133],[39,134]],
    calves: [[32,160],[30.5,170],[32,180],[37.5,184],[43.5,180],[45,168],[44,159],[38,156]]
  };
  var GROUPS = { back: ['traps', 'lats'], core: ['abs', 'obliques', 'lowerback'] };
  var SETS = {
    biceps:  { w: ['biceps'], r: ['triceps'], n: ['delts'] },
    triceps: { w: ['triceps'], r: ['biceps'], n: ['delts'] },
    chest:   { w: ['chest'], r: ['back'], n: ['core'], s: ['delts'] },
    back:    { w: ['back'], r: ['chest'], n: ['core'], s: ['delts'] },
    ham:     { w: ['hams'], r: ['quads'], n: ['hipflex'] },
    quad:    { w: ['quads'], r: ['hams'], n: ['hipflex'] },
    squat:   { w: ['quads'], s: ['glutes', 'adductors'], n: ['hams', 'core', 'calves'], compound: true },
    calf:    { w: ['calves'], r: ['tib'] },
    tib:     { w: ['tib'], r: ['calves'] }
  };
  var SLUGS = {
    'dumbbell-curl':'biceps','high-cable-curl':'biceps','mid-cable-curl':'biceps','low-cable-curl':'biceps',
    'high-band-curl':'biceps','mid-band-curl':'biceps','low-band-curl':'biceps',
    'dumbbell-kickback':'triceps','cable-pushdown':'triceps','cable-forward-extension':'triceps','overhead-cable-extension':'triceps',
    'band-pushdown':'triceps','band-forward-extension':'triceps','overhead-band-extension':'triceps','high-overhead-band-extension':'triceps',
    'dumbbell-fly':'chest','high-to-low-cable-fly':'chest','cable-fly':'chest','low-to-high-cable-fly':'chest',
    'high-to-low-band-fly':'chest','band-fly':'chest','low-to-high-band-fly':'chest',
    'bent-over-reverse-fly':'back','high-cable-reverse-fly':'back','cable-reverse-fly':'back','high-band-reverse-fly':'back','band-reverse-fly':'back',
    'standing-cable-leg-curl':'ham','lying-band-leg-curl':'ham','machine-leg-curl':'ham',
    'cable-goblet-squat':'squat','seated-cable-leg-extension':'quad','seated-band-leg-extension':'quad','machine-leg-extension':'quad',
    'bodyweight-calf-raise':'calf','dumbbell-calf-raise':'calf','leg-press-calf-raise':'calf',
    'wall-tibialis-raise':'tib','band-tibialis-raise':'tib'
  };
  // links that were renamed or retired keep working
  var ALIAS = { 'dumbbell-leg-curl':'machine-leg-curl', 'seated-dumbbell-leg-extension':'machine-leg-extension',
    'seated-dumbbell-tibialis-raise':'wall-tibialis-raise', 'cable-tibialis-raise':'band-tibialis-raise',
    'standing-band-leg-curl':'lying-band-leg-curl' };
  var STYLE = {
    w: 'fill="#FF8A3D" stroke="#fff1e6" stroke-width="1.1"',
    s: 'fill="#ece6d6" fill-opacity=".22" stroke="#ece6d6" stroke-width=".9" stroke-dasharray="2 1.5"',
    n: 'fill="#8f8b80" fill-opacity=".6"',
    r: 'fill="#4AA3F0" fill-opacity=".32" stroke="#4AA3F0" stroke-opacity=".6" stroke-width=".6"'
  };
  var LABEL = { w: 'Working', s: 'Secondary', n: 'Neutral', r: 'Relaxed' };
  var uid = 0;

  function mirror(pts) { return pts.map(function (p) { return [100 - p[0], p[1]]; }); }
  function smooth(pts, closed) {
    // Catmull-Rom through the points, as cubic Beziers
    var n = pts.length, d = 'M' + pts[0][0] + ' ' + pts[0][1], i, p0, p1, p2, p3;
    var last = closed ? n : n - 1;
    for (i = 0; i < last; i++) {
      p0 = pts[(i - 1 + n) % n]; p1 = pts[i]; p2 = pts[(i + 1) % n]; p3 = pts[(i + 2) % n];
      if (!closed) { if (i === 0) p0 = p1; if (i + 2 >= n) p3 = p2; }
      d += ' C' + r(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        r(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + r(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d + (closed ? ' Z' : '');
  }
  function r(v) { return Math.round(v * 10) / 10; }
  function expand(list) {
    var out = [];
    (list || []).forEach(function (k) { (GROUPS[k] || [k]).forEach(function (x) { out.push(x); }); });
    return out;
  }
  function roleOf(set) {
    var m = {};
    ['n', 'r', 's', 'w'].forEach(function (role) { expand(set[role]).forEach(function (k) { m[k] = role; }); });
    return m;
  }
  var hid = 'bcfh';
  function figure(regions, roles, dx) {
    var body = OUTLINE.concat(mirror(OUTLINE).reverse().slice(1));
    var o = '<g transform="translate(' + dx + ',0)">';
    o += '<ellipse cx="50" cy="16" rx="10" ry="12.5" fill="#2a2924" stroke="#ece6d6" stroke-width="1.4"/>';
    o += '<path d="' + smooth(body, true) + '" fill="#2a2924" stroke="#ece6d6" stroke-width="1.4" stroke-linejoin="round"/>';
    Object.keys(regions).forEach(function (k) {
      var role = roles[k];
      [regions[k], mirror(regions[k])].forEach(function (pts) {
        o += '<path d="' + smooth(pts, true) + '" fill="#2c2c2c" stroke="#474747" stroke-width=".6"/>';
        if (role) o += '<path' + (role === 'w' ? ' class="bcfw"' : '') + ' d="' + smooth(pts, true) + '" ' + STYLE[role].replace('HATCH', hid) + '/>';
      });
    });
    if (regions === FRONT) {
      [74, 85, 96].forEach(function (y) { o += '<path d="M43 ' + y + ' Q50 ' + (y + 2) + ' 57 ' + y + '" fill="none" stroke="#111" stroke-opacity=".55" stroke-width=".9"/>'; });
      o += '<path d="M50 64 V113" stroke="#111" stroke-opacity=".55" stroke-width=".9"/>';
    } else {
      o += '<path d="M50 30 V114" stroke="#111" stroke-opacity=".5" stroke-width=".9" stroke-dasharray="1.6 1.6"/>';
      [[46.5, 62, 46, 108], [53.5, 62, 54, 108]].forEach(function (l) { o += '<path d="M' + l[0] + ' ' + l[1] + ' L' + l[2] + ' ' + l[3] + '" stroke="#111" stroke-opacity=".4" stroke-width=".7"/>'; });
    }
    return o + '</g>';
  }
  // the working muscle breathes gently so it stands out; still when the phone asks for less motion
  var styled = false;
  function addStyle() {
    if (styled || typeof document === 'undefined') return; styled = true;
    var st = document.createElement('style');
    st.textContent = '@keyframes bcfpulse{0%,100%{fill-opacity:1;stroke-opacity:1}50%{fill-opacity:.55;stroke-opacity:.4}}' +
      '.bcfmap .bcfw{animation:bcfpulse 2.4s ease-in-out infinite}' +
      '@media (prefers-reduced-motion: reduce){.bcfmap .bcfw{animation:none}}@media print{.bcfmap .bcfw{animation:none}}';
    (document.head || document.documentElement).appendChild(st);
  }
  function svg(set, opts) {
    opts = opts || {};
    addStyle();
    var roles = roleOf(set || {});
    var label = opts.label || 'Muscles targeted, front and back';
    hid = 'bcfh' + (++uid);
    var defs = '<defs><pattern id="' + hid + '" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '</pattern></defs>';
    return '<svg class="bcfmap' + (opts.thumb ? ' thumb' : '') + '" viewBox="0 0 214 220" role="img" aria-label="' + label + '">' + defs +
      figure(FRONT, roles, 0) + figure(BACK, roles, 114) + '</svg>';
  }
  function legend(set) {
    var o = '';
    ['w', 's', 'n', 'r'].forEach(function (role) {
      var items = (set[role] || []);
      if (!items.length) return;
      o += '<span class="bcfkey ' + role + '"><i></i><b>' + LABEL[role] + '</b> ' + items.map(nice).join(', ') + '</span>';
    });
    return o;
  }
  var NICE = { hams: 'hamstrings', quads: 'quadriceps', tib: 'tibialis', delts: 'deltoids', hipflex: 'hip flexors',
    adductors: 'inner thighs', core: 'core', lowerback: 'lower back' };
  function nice(k) { return NICE[k] || k; }
  // tolerate hand-typed links: capitals, spaces, a trailing slash, underscores
  function norm(slug) {
    slug = decodeURIComponent(String(slug || '')).trim().toLowerCase().replace(/[\s_]+/g, '-').replace(/\/+$/, '');
    return ALIAS[slug] || slug;
  }
  function forSlug(slug) { return SETS[SLUGS[norm(slug)]] || null; }
  // slug from any PT Simplifier link (or an old Simplicity Model link): query strings and a missing .html are fine
  function slugFromUrl(u) {
    try {
      var url = new URL(u, location.href);
      if (!/\/(simplicity(\.html)?|pt-simplifier(\/(index\.html)?)?)\/?$/i.test(url.pathname)) return null;
      var h = norm(url.hash.slice(1));
      return SLUGS[h] ? h : null;
    } catch (e) { return null; }
  }
  // closest known exercise for a link that didn't match, by shared words
  function closest(slug) {
    var words = norm(slug).split('-').filter(Boolean), best = null, score = 0;
    Object.keys(SLUGS).forEach(function (k) {
      var kw = k.split('-'), s = words.filter(function (w) { return kw.indexOf(w) > -1; }).length;
      if (s > score) { score = s; best = k; }
    });
    return best;
  }
  window.BCFMap = { svg: svg, legend: legend, forSlug: forSlug, norm: norm, slugFromUrl: slugFromUrl, closest: closest, sets: SETS, alias: ALIAS };
})();
