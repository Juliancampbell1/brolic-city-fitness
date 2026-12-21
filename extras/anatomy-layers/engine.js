/* ---------- Layered anatomy figure (side view, plus a back view) ----------
   Screen coordinates: x right = the figure's front, y down. Segment angles: 0 = pointing up,
   positive = turning toward the front (clockwise on screen), 180 = pointing down. */
const FIG=(()=>{
const R=Math.PI/180,S=Math.sin,C=Math.cos;
const LEN={shank:49,thigh:49,trunk:58,neck:7,head:14,upper:37,fore:29,hand:19};
const MASS={head:.081,trunk:.497,upper:.056,fore:.032,hand:.012,thigh:.2,shank:.093,foot:.029};
/* --- geometry --- */
const rS=(a,v)=>{const c=C(a*R),s=S(a*R);return [v[0]*c-v[1]*s,v[0]*s+v[1]*c]};
const at=(o,a,v)=>{const r=rS(a,v);return [o[0]+r[0],o[1]+r[1]]};          // point v in a frame at o turned by a
const ad=(p,l,a)=>[p[0]+l*S(a*R),p[1]-l*C(a*R)];                            // step l along angle a
const dr=(p,q)=>Math.atan2(q[0]-p[0],-(q[1]-p[1]))/R;                        // angle from p to q
const ds=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);
const lp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const wrap=d=>((d%360)+540)%360-180;
const la=(a,b,t)=>a+wrap(b-a)*t;                                              // turn the short way
function ik(p,t,l1,l2,s){let d=ds(p,t);d=Math.max(Math.abs(l1-l2)+.01,Math.min(l1+l2-.01,d));
  const al=Math.acos((l1*l1+d*d-l2*l2)/(2*l1*d))/R,a1=dr(p,t)+s*al,j=ad(p,l1,a1);return [a1,dr(j,t)]}
const angB=(o,a,b)=>{let d=Math.abs(Math.atan2(a[1]-o[1],a[0]-o[0])-Math.atan2(b[1]-o[1],b[0]-o[0]))/R;return d>180?360-d:d};

/* --- deep squat balance (kept from the approved prototype): trunk lean is solved so the
   body's centre of mass sits over the feet. Works in y-up maths; only x matters here. --- */
const addU=(p,l,a)=>[p[0]+l*S(a*R),p[1]+l*C(a*R)];
const lerpU=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function comAt(p,tau){
  const lam=p.lam||0,ball=[17,0];
  const ankle=[ball[0]-17*C(lam*R)+8*S(lam*R),17*S(lam*R)+8*C(lam*R)],heel=[ball[0]-23*C(lam*R),23*S(lam*R)];
  const knee=addU(ankle,LEN.shank,p.ts),hip=[knee[0]-LEN.thigh*S(p.ph*R),knee[1]+LEN.thigh*C(p.ph*R)];
  const sh=addU(hip,LEN.trunk,tau),neck=addU(sh,LEN.neck,tau),head=addU(neck,LEN.head,tau*.4);
  const b=tau-p.e,el=addU(sh,LEN.upper,b),wr=addU(el,LEN.fore,b),hd=addU(wr,LEN.hand,b);
  return MASS.head*head[0]+MASS.trunk*lerpU(sh,hip,.5)[0]+MASS.upper*lerpU(sh,el,.436)[0]+MASS.fore*lerpU(el,wr,.43)[0]+MASS.hand*lerpU(wr,hd,.5)[0]
    +MASS.thigh*lerpU(hip,knee,.433)[0]+MASS.shank*lerpU(knee,ankle,.433)[0]+MASS.foot*lerpU(heel,ball,.5)[0];
}
function squatTau(p){const target=1.5+2.5*Math.min(1,p.ph/40)+(p.lam||0)/14*11;let lo=-15,hi=80;
  for(let i=0;i<26;i++){const m=(lo+hi)/2;if(comAt(p,m)<target)lo=m;else hi=m}return (lo+hi)/2}

/* --- forward kinematics: a pose q gives every joint point --- */
function fk(q){
  const H=q.H||[0,0],tau=q.tau||0,Sh=ad(H,58,tau),N=ad(Sh,7,tau);
  const side=o=>{const K=ad(H,49,o.th),A=ad(K,49,o.sh),ft=o.ft||0,B=at(A,ft,[17,8]);
    const us=o.us||1,fs=o.fs||1,hs=o.hs||1,E=ad(Sh,37*us,o.ua),W=ad(E,29*fs,o.fa),Hd=ad(W,19*hs,o.ha??o.fa);
    return {H0:H,K,A,B,ft,toe:o.toe||0,E,W,Hd,us,fs,hs}};
  const f={H,Sh,N,tau,hd:q.hd??tau,n:side(q.n),f:side(q.f||q.n),dx:0,dy:0};
  if(q.an){const B=f[q.an[0]].B;f.dx=q.an[1]-B[0];f.dy=-B[1]}                 // stand that foot on the floor at x
  return f;
}
/* joint readouts, in degrees */
const READ={
  knee:s=>180-angB(s.K,s.H0,s.A),
  hip:(f,s)=>180-angB(f.H,f.Sh,s.K),
  ankle:s=>90-angB(s.A,s.K,at(s.A,s.ft,[10,0])),
  elbow:(f,s)=>180-angB(s.E,f.Sh,s.W),
  shoulder:(f,s)=>180-Math.abs(wrap(dr(f.Sh,s.E)-f.tau))
};

/* ---- shapes, in each segment's own frame: +x = front of body, +y = down the limb ---- */
const n=v=>+v.toFixed(2);
function sp(P){const m=P.length;let d=`M${n(P[0][0])} ${n(P[0][1])}`;for(let i=0;i<m;i++){const a=P[(i-1+m)%m],b=P[i],c=P[(i+1)%m],e=P[(i+2)%m];
  d+=`C${n(b[0]+(c[0]-a[0])/6)} ${n(b[1]+(c[1]-a[1])/6)} ${n(c[0]-(e[0]-b[0])/6)} ${n(c[1]-(e[1]-b[1])/6)} ${n(c[0])} ${n(c[1])}`}return d+'Z'}
const SK={
 thigh:[[0,-8],[8,-4],[9.5,8],[9,24],[7.6,38],[6.6,47],[2,52],[-4,51],[-7.5,40],[-9.5,24],[-12,8],[-12,-4]],
 shank:[[0,-6],[6.5,-3],[5.6,8],[4.8,22],[3.8,38],[3.4,48],[0,50.5],[-3.6,49],[-5,40],[-8.6,22],[-9,12],[-7,2],[-6,-3]],
 foot:[[-3,-4],[4,-3],[10,.6],[15.5,3.4],[18.6,8.2],[10,8.5],[-6,8.4],[-8,5.6],[-7.6,1]],
 toes:[[-2,-4.6],[3.5,-3],[7,-1.4],[7.6,0],[-1.5,0]],
 trunk:[[6,6],[11,-4],[10,-18],[9,-26],[12.6,-38],[13,-50],[9.4,-58],[4,-63.5],[-5,-63.5],[-10.4,-57],[-12,-46],[-10.2,-32],[-8,-22],[-11,-12],[-15,-4],[-14.4,4],[-8,9],[0,8.4]],
 head:[[4,4],[4.2,-3.6],[10,-5],[11.6,-8.4],[11,-10.6],[13.6,-12.8],[11.4,-17],[10.4,-22],[6,-25.6],[-2,-27],[-8.6,-21],[-9,-13],[-6.4,-7.6],[-4.6,4]],
 upper:[[0,-8],[6.6,-4],[6,8],[5,20],[4.2,34],[3,38.6],[-3,38.6],[-4.6,30],[-6,16],[-7,2],[-6,-4]],
 fore:[[4.2,-2],[4.6,6],[3.4,20],[2.6,29],[-2.6,29],[-3.6,18],[-4.6,6],[-4,-2]],
 hand:[[2.8,0],[3.5,6],[3.5,13],[2.2,18],[0,19.6],[-2,18],[-3,12],[-3.2,5],[-2.6,0]]
};
/* muscles: [group, points]. Groups: q quads, h hamstrings, ta shin, pe peroneals, c calf, a abs,
   lt lats, e back extensors, pc chest, t traps, gl glutes, d deltoid, bi biceps, br brachialis,
   tr triceps, ff/fe forearm, sc/tm/ms neck and jaw */
const MU={
 thigh:[['q rf',[[1.6,1],[7.6,-1],[9,8],[8.6,24],[7,37],[5,43],[2.6,44],[1,33],[.8,18]]],
        ['q vl',[[1.4,3],[.8,18],[1,33],[2.6,44],[-3,46],[-5.6,36],[-6,18],[-4.6,5]]],
        ['h',[[-6.6,2],[-7,18],[-6.2,34],[-4.4,47],[-6.6,47],[-8,40],[-9.2,24],[-11.2,8],[-10.6,0]]]],
 shank:[['ta',[[5.6,3],[5,14],[4.2,28],[3,40],[1.6,40],[2,26],[2.6,12],[3,3]]],
        ['pe',[[2.6,4],[1.6,20],[.6,38],[-1.4,40],[-1.4,24],[-1,8],[0,3]]],
        ['c',[[-1.4,20],[-2,32],[-2.6,40],[-3.6,42],[-5,34],[-6,28],[-4,25]]],
        ['c',[[-1,2],[-2.4,12],[-3.4,26],[-5.2,31],[-8.6,22],[-9,12],[-7,3],[-4,0]]]],
 trunk:[['a',[[4,-4],[6.5,-14],[6.5,-28],[8,-39],[3,-44],[-4,-36],[-6,-24],[-6,-14],[-2,-6]]],
        ['a',[[6,-2],[10.6,-6],[9.6,-18],[9.4,-28],[11.6,-38],[8,-39.4],[6.5,-28],[6.5,-14],[4,-4]]],
        ['lt',[[-3,-44],[1,-52],[-4,-56],[-11,-52],[-12,-44],[-10,-32],[-7,-24],[-5.6,-26],[-4,-36]]],
        ['e',[[-8,-6],[-11.4,-12],[-8.4,-22],[-10.4,-32],[-12,-46],[-10.6,-56],[-8.6,-55],[-9.6,-46],[-8,-32],[-6.4,-22],[-8.6,-12],[-6,-6]]],
        ['pc',[[12.6,-40],[13,-50],[9.6,-58],[3,-58.4],[1,-51],[5,-42]]],
        ['t',[[-11,-56],[-9.4,-60.6],[-5,-64],[-2.4,-65.6],[2,-62],[1,-56.6],[-4,-55.4]]]],
 pelvis:[['gl',[[-11,-14],[-6,-16.4],[-2,-9],[-1.4,-14],[-5,-22],[-10,-20]]],
         ['gl',[[-15,-4],[-14.4,4],[-9,9],[-3,8],[0,2],[-2.4,-8],[-6,-15],[-11.6,-13]]]],
 upper:[['d',[[6.8,-3],[6.4,6],[4,14],[1.6,18],[-2,14],[-6.6,6],[-7,-3],[0,-8.4]]],
        ['bi',[[5.8,10],[5,22],[4,32],[2.4,36.4],[1,30],[1.4,18],[3,12]]],
        ['br',[[1.4,18],[1,30],[2.4,36.4],[-1,36.6],[-1.6,26]]],
        ['tr',[[-6.6,4],[-6,16],[-5,28],[-3.8,36.4],[-1.4,36.6],[-1.6,24],[-2,14]]]],
 fore:[['ff',[[4.2,-1],[4.6,6],[3.4,18],[1.6,26],[0,18],[.6,4]]],
       ['fe',[[.6,4],[0,18],[1.6,26],[-2.6,27],[-3.6,18],[-4.6,6],[-4,-1]]]],
 head:[['sc',[[-2.6,-11],[-.4,-12],[4.4,1],[3.6,4],[2,3]]],
       ['tm',[[-4,-18],[1,-24],[7,-22],[8,-18],[4,-14],[-1,-14]]],
       ['ms',[[4.4,-12],[7.4,-11],[8.6,-5.6],[5,-4.6],[3.6,-8]]]]
};
const TEND={
 thigh:'<ellipse class="tn" cx="6.4" cy="45.6" rx="2.6" ry="3.8"/><path class="tn" d="M-6 3 L-5 46 L-4 46 L-5 3Z"/>',
 shank:'<path class="tn" d="M4.6 -2 C5.6 0 5.4 3 4.6 4 L3 4 C3.4 2 3.6 0 3 -2Z"/><path class="tn" d="M-2.6 38 C-2.4 44 -2.6 48 -3.6 51 L-5 50.6 C-4.6 46 -4.4 42 -4.6 38Z"/>',
 foot:'<path class="mu ft" d="M-3 -4 L4 -3 L10 .6 L15.5 3.4 L18.6 8.2 L-6 8.4 L-8 5.6 L-7.6 1Z"/><path class="tl" d="M2 -2.6 L17 4.6 M4 -.6 L17 6 M-5 3 L-7.4 6"/>',
 toes:'<path class="tl" d="M-1 -3 L7 -1.2 M-1 -1.6 L7 -.6"/>',
 fore:'<path class="tl" d="M2 20 L1.6 29 M-1 20 L-1.2 29 M-2.6 22 L-2.2 29"/>',
 hand:'<path class="tl" d="M-1.6 1 L-1.8 18 M0 1 L0 19 M1.6 1 L1.8 18"/>'
};
const BONE={
 thigh:'<circle cx="-3.6" cy="1.4" r="3"/><path d="M-1.6 3 C.6 14 .6 30 -.6 42 L1.8 42 C3.2 30 3.2 14 1.4 3Z"/><ellipse cx=".4" cy="45.4" rx="5.6" ry="4.4"/><ellipse cx="6.6" cy="44.6" rx="2.2" ry="3.6"/><circle cx="0" cy="0" r="4.2"/>',
 shank:'<path d="M-5.6 -.4 L5.6 -.4 L5 3.4 L2.4 4.6 L-2.4 4.6 L-5 3.4Z"/><path d="M1.4 4 C2.8 18 2.4 34 1.8 46 L-.4 46 C-.4 34 -.6 18 -1.4 4Z"/><circle cx="1" cy="48.6" r="2.6"/><circle cx="-4.4" cy="4.4" r="1.9"/><path d="M-5 5 L-3.6 48 L-2.8 48 L-4 5Z"/><circle cx="-3.2" cy="49" r="2.3"/>',
 foot:'<ellipse cx="0" cy="3" rx="4.2" ry="3"/><path d="M-2 4.6 L-7.4 4 L-8.4 7 L-6 8.4 L0 8 L2 6Z"/><ellipse cx="5.6" cy="4.4" rx="2.6" ry="2.2"/><path d="M7 3.6 L17.6 6.6 L17.4 8.2 L7 5.8Z"/><path d="M7.4 5.4 L17.2 7.6 L17 8.6 L7.2 6.6Z" opacity=".8"/>',
 toes:'<path d="M0 -2.4 L3.6 -1.8 L3.6 -.8 L0 -1.2Z"/><path d="M4.2 -1.6 L7 -.8 L7 0 L4.2 -.6Z"/>',
 trunk:'<path class="rb" d="M-9 -33 C-2 -26 6 -27 10.6 -36 M-9.4 -37 C-2 -30 6 -31 11 -40 M-9.6 -41 C-2 -34 6 -35 11.6 -44 M-9.6 -45 C-2 -39 6 -40 12 -48 M-9.4 -49 C-3 -44 5 -45 11.6 -52 M-9 -53 C-3 -49 4 -50 10.6 -55.6"/><path d="M11.2 -55 L12.4 -54 L10.6 -38 L9.6 -38.4Z"/>'
   +[[-9,-10],[-7.4,-17],[-6.6,-23.4],[-7.4,-30],[-8.8,-37],[-9.4,-44],[-8.6,-51],[-6.6,-57.6],[-4.6,-63]].map(([x,y],i)=>`<rect x="${x-1.6}" y="${y-1.5}" width="3.4" height="3" rx="1" transform="rotate(${[10,6,-4,-10,-12,-4,10,20,24][i]} ${x} ${y})"/><path d="M${x-1} ${y} L${x-3.6} ${y+1.2}" class="rb"/>`).join('')
   +'<path d="M2.6 -60 L10.6 -58 L10.4 -57 L2.4 -59Z"/>',
 scap:'<path d="M-10.6 -56 L-4 -55.6 L-6 -50 L-8.4 -40 L-9.6 -40.6Z"/>',
 pelvis:'<path d="M-12 -16 C-8 -22 0 -23 4.6 -18 C6.6 -12 5.6 -7 3 -3 L5.6 3.6 L3.6 5.2 L-1 3 L-3.6 7 L-6 6.6 L-6.6 1 C-9.6 -3 -11.6 -9 -12 -16Z"/><circle class="ring" cx="0" cy="0" r="4.6"/><path d="M-9.6 -12 L-7 -5 L-10.6 1.6 L-12.6 -4Z"/>',
 upper:'<circle cx=".4" cy="-.6" r="4"/><path d="M-1.4 2 L1.6 2 L1.2 34 L-1.2 34Z"/><ellipse cx="0" cy="35.8" rx="4.8" ry="2.8"/>',
 fore:'<circle cx="-3" cy="-1" r="2"/><path d="M-2.4 0 L-.6 0 L-1.4 28 L-2.6 28Z"/><path d="M.6 1 L2.4 1 L2 28 L.6 28Z"/>',
 hand:'<ellipse cx="0" cy="2.6" rx="2.6" ry="2"/><path d="M-1.8 4 L-2 11 M0 4 L0 11.4 M1.8 4 L2 11" class="hb"/><path d="M-2 12 L-2.2 17.4 M0 12.6 L0 18.6 M2 12 L2.2 17.4" class="hb"/>',
 head:'<path d="M-9 -16 C-9 -24 -3 -27.4 3 -26.6 C8 -25.6 10.8 -21 10.8 -16.6 L11.6 -13.2 L10 -11.4 L10.6 -9 L4.4 -8.6 L3 -12 L-1.6 -11 C-5 -9 -8.4 -10.6 -9 -16Z"/><ellipse class="hole" cx="7" cy="-15.6" rx="2.6" ry="2.4"/><path d="M10.4 -8.6 L10.6 -5.6 L9.4 -4.2 L4.4 -4 L2.6 -8 L3.4 -9Z"/><path d="M-3.6 -10 L-3 4 L-1.8 4 L-2.4 -10Z" class="hb"/>'
};
const CLOTH={
 trunk:'<g clip-path="url(#cp-trunk)"><rect class="shirt" x="-30" y="-80" width="60" height="56"/><rect class="shorts" x="-30" y="-24" width="60" height="44"/><rect class="trim" x="-30" y="-25" width="60" height="1.4"/></g><path class="neckline" d="M4 -63.4 C1 -61 -3 -61 -5 -63.4"/>',
 thigh:'<g clip-path="url(#cp-thigh)"><rect class="shorts" x="-20" y="-12" width="40" height="30"/><rect class="trim" x="-6.4" y="-12" width="1.4" height="30"/></g>',
 upper:'<g clip-path="url(#cp-upper)"><rect class="shirt" x="-12" y="-12" width="24" height="21"/></g>'
};
function layers(name,lite,extraSk=''){
  const o=SK[name]?sp(SK[name]):'',sk=`<g class="L sk">${o?`<path class="sk-b" d="${o}"/>`:''}${CLOTH[name]||''}${extraSk}</g>`;
  if(lite)return sk;
  const mw=(MU[name]||[]).map(([g,P])=>{const d=sp(P);return `<path class="mu ${g}" d="${d}"/><path class="fb" d="${d}"/>`}).join('');
  return `${sk}<g class="L bn">${BONE[name]||''}</g><g class="L mo">${TEND[name]||''}</g><g class="L mw">${mw}</g><g class="L gl">${o?`<path d="${o}"/>`:''}</g>`;
}
const KNEECAP='<circle class="sk-b" cx="0" cy="0" r="6.2"/>',ELB='<circle class="sk-b" cx="0" cy="0" r="4.2"/>';
const EAR='<ellipse class="ear" cx="-1.4" cy="-14" rx="2" ry="3"/><circle class="eye" cx="7.6" cy="-16" r=".9"/>';
const limbSet=(s,l)=>`<g data-s="${s}thigh">${layers('thigh',l)}</g><g data-s="${s}shank"><g class="L sk">${KNEECAP}</g>${layers('shank',l)}</g><g data-s="${s}foot">${layers('foot',l)}</g><g data-s="${s}toes">${layers('toes',l)}</g>`;
const armSet=(s,l)=>`<g data-s="${s}upper">${layers('upper',l)}</g><g data-s="${s}fore"><g class="L sk">${ELB}</g>${layers('fore',l)}</g><g data-s="${s}hand">${layers('hand',l)}</g>`;
const markup=l=>`<ellipse class="shadow" cx="8" cy="1.6" rx="30" ry="3.4"/><line class="floor" x1="-400" y1="0" x2="500" y2="0"/>
<g class="wr"><g class="pb"></g><g class="bd"><g class="far">${armSet('f',l)}${limbSet('f',l)}</g>
<g data-s="trunk">${layers('trunk',l)}${l?'':`<g class="L bn" data-s="scap">${BONE.scap}</g>`}</g>
<g data-s="head">${layers('head',l,EAR)}</g>${limbSet('n',l)}<g data-s="pelvis">${layers('pelvis',l)}</g>${armSet('n',l)}</g><g class="pf"></g></g>`;
const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gsk" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#e3c9a8"/><stop offset=".55" stop-color="#cfae88"/><stop offset="1" stop-color="#a98663"/></linearGradient>
<pattern id="fib" patternUnits="userSpaceOnUse" width="1.6" height="8"><path d="M.4 0 V8" stroke="#2a0d0b" stroke-width=".35" opacity=".55"/></pattern>
<clipPath id="cp-trunk"><path d="${sp(SK.trunk)}"/></clipPath><clipPath id="cp-thigh"><path d="${sp(SK.thigh)}"/></clipPath><clipPath id="cp-upper"><path d="${sp(SK.upper)}"/></clipPath>
</defs></svg>`;
function make(svg,lite){
  svg.innerHTML=markup(lite);const m={svg,wr:svg.querySelector('.wr'),bd:svg.querySelector('.bd'),pb:svg.querySelector('.pb'),pf:svg.querySelector('.pf'),shadow:svg.querySelector('.shadow'),mus:[]};
  svg.querySelectorAll('[data-s]').forEach(g=>m[g.dataset.s]=g);
  svg.querySelectorAll('.mu').forEach(p=>{const sc=p.closest('[data-s]').dataset.s,side=/^[nf](thigh|shank|foot|toes|upper|fore|hand)$/.test(sc)?sc[0]:'';
    const g=p.getAttribute('class').split(' ')[1];m.mus.push([p,side,g,p.nextElementSibling])});
  return m;
}
const T=(g,p,a,k=1)=>g.setAttribute('transform',`translate(${n(p[0])} ${n(p[1])}) rotate(${n(a)})${k!==1?` scale(1 ${n(k)})`:''}`);
function pose(m,f){
  const H=f.H;
  for(const s of ['n','f']){const o=f[s];
    T(m[s+'thigh'],H,dr(H,o.K)-180);T(m[s+'shank'],o.K,dr(o.K,o.A)-180);T(m[s+'foot'],o.A,o.ft);T(m[s+'toes'],o.B,o.ft+o.toe);
    T(m[s+'upper'],f.Sh,dr(f.Sh,o.E)-180,o.us);T(m[s+'fore'],o.E,dr(o.E,o.W)-180,o.fs);T(m[s+'hand'],o.W,dr(o.W,o.Hd)-180,o.hs)}
  T(m.trunk,H,f.tau);T(m.pelvis,H,f.tau);T(m.head,f.N,f.hd);
  if(m.scap)m.scap.setAttribute('transform',`rotate(${n(-Math.min(60,READ.shoulder(f,f.n)/3))} -6 -55)`);
  m.wr.setAttribute('transform',`translate(${n(f.dx)} ${n(f.dy)})`);
}
/* muscle roles: w working (orange), s steadying (gray), x stretching (blue) */
const ROLE={w:[255,138,61],s:[154,149,138],x:[74,163,240]},BASE=[168,68,60];
function roles(m,map,k){
  for(const [p,side,g,fb] of m.mus){const r=map[side+'.'+g]||map[g];
    if(!r){if(p.dataset.r){p.style.fill='';p.removeAttribute('data-r');fb.removeAttribute('data-r')}continue}
    const c=ROLE[r],t=r==='s'?Math.min(1,.35+k):k;
    p.style.fill=`rgb(${c.map((v,i)=>Math.round(BASE[i]+(v-BASE[i])*t)).join(',')})`;p.dataset.r=r;fb.dataset.r=r}
}

/* ---------- Back view (for moves where the side view hides what matters) ----------
   World coordinates, floor at y 0, figure's right side on the screen's right.
   The near (n) arm sits on the right, the far (f) arm on the left, so muscle roles match the side view. */
const BACK=(()=>{
const mir=P=>P.map(([x,y])=>[-x,y]);
const sym=R=>R.concat(mir(R.slice(1,-1)).reverse());                         // R runs top to bottom on the right, x=0 at both ends
const pts=P=>P.map(([x,y])=>`${n(x)},${n(y)}`).join(' ');
const both=(g,R)=>[[g,R],[g,mir(R)]];
const SH=[19,-162];
const O={
 trunk:sym([[0,-176],[5.5,-176],[6.5,-171],[13,-168.5],[20,-167],[24.5,-163],[25,-156],[22,-149],[19.5,-145],[18.6,-136],[16,-126],[13.6,-117],[14.4,-110],[16.4,-102],[16.6,-94],[14,-88],[7,-85.6],[0,-87.5]]),
 head:sym([[0,-199.5],[6.6,-197.6],[10.4,-192],[11,-185],[9.6,-179.6],[6.4,-176.6],[0,-175.6]]),
 leg:[[1.5,-88],[9,-89],[16.2,-96],[15.6,-80],[14,-66],[12.6,-57],[13.4,-48],[13.6,-38],[11.6,-24],[9.6,-13],[9.2,-6],[10.4,-1.6],[8,.2],[4.6,.2],[3.6,-3],[4.2,-9],[3.8,-20],[2.8,-34],[2.6,-46],[3.2,-56],[2.4,-70]],
 upper:[[0,-7],[6,-4.5],[6.4,6],[5.4,18],[4.4,30],[3.4,37.5],[0,38.8],[-3.4,37.5],[-4.4,30],[-5.4,18],[-6.4,6],[-6,-4.5]],
 fore:[[0,-3],[4.4,-1],[4.6,7],[3.6,18],[2.6,29],[0,30],[-2.6,29],[-3.6,18],[-4.6,7],[-4.4,-1]]
};
const MUB={
 legs:[...both('h',[[3,-88],[9,-88],[15,-90],[15,-80],[13.6,-66],[12,-58],[9.6,-60],[7,-57],[4.4,-60],[3.2,-70]]),
       ...both('c',[[3.4,-54],[8,-56],[12.6,-55],[13.4,-46],[13,-36],[10,-30],[8,-36],[6.6,-30],[3.4,-36],[2.8,-46]])],
 trunk:[...both('e',[[1.2,-130],[4,-131],[5.4,-120],[6,-110],[5.4,-102],[1.2,-100]]),
        ...both('lt',[[3,-140],[8,-147],[14,-150],[19.6,-147],[18.6,-136],[16,-126],[13.8,-117],[9,-112.6],[3,-111.6],[2.4,-126]]),
        ...both('rc',[[11,-157],[17,-162],[21.4,-160],[20,-150],[14,-149.6],[8,-147.6]]),
        ['t',sym([[0,-176],[5,-175.6],[6.8,-171],[14,-168.4],[20,-166.4],[17,-162],[11,-157],[6,-146],[2.6,-132],[0,-127]])],
        ...both('gl',[[8,-108.6],[14.4,-111],[16.4,-102],[15,-103.6],[10,-104]]),
        ...both('gl',[[1,-104],[8,-107.6],[15,-104],[16.6,-96],[15,-89],[8,-86],[1.4,-88]])],
 head:[['tm',sym([[0,-199],[6.4,-197.2],[10,-191.6],[10.4,-185],[6,-182.6],[0,-183.4]])],
       ...both('sc',[[1.2,-183],[5.6,-182.4],[7.4,-178],[6.4,-175.6],[1.4,-175.8]])],
 upper:[['tr',[[-4.8,8],[-1,12],[1,12],[4.8,8],[4.4,22],[3,33],[1.4,36],[-1.4,36],[-3,33],[-4.4,22]]],
        ['d',[[0,-7.6],[6.2,-4.4],[6.6,4],[4.4,12],[0,16],[-4.4,12],[-6.6,4],[-6.2,-4.4]]]],
 fore:[['fe',[[3.8,0],[4.2,7],[3,18],[1.4,26],[-1.4,26],[-3,18],[-4.2,7],[-3.8,0]]]]
};
const vert=[];for(let y=-173;y<=-103;y+=5.4)vert.push(`<rect x="-1.9" y="${n(y-1.6)}" width="3.8" height="3.4" rx="1"/>`);
const ribs=[];for(let y=-160;y<=-124;y+=6)for(const s of [1,-1])ribs.push(`M${2*s} ${y} C${10*s} ${y-2.4} ${16.4*s} ${y+1.4} ${17*s} ${y+8.6}`);
const legBone=s=>`<path d="M${10*s} -99 L${8.6*s} -60 L${6.4*s} -60 L${8*s} -100Z"/><ellipse cx="${7.6*s}" cy="-56" rx="5.4" ry="3.4"/><path d="M${8.6*s} -53 L${8*s} -10 L${6.4*s} -10 L${6*s} -53Z"/><path d="M${11.6*s} -52 L${10.8*s} -11 L${10*s} -11 L${10.6*s} -52Z"/><ellipse cx="${7.6*s}" cy="-6" rx="3.6" ry="2.6"/>`;
const BN={
 legs:legBone(1)+legBone(-1),
 trunk:`<path class="rb" d="${ribs.join('')}"/>${vert.join('')}<path d="M${pts(sym([[0,-109],[6,-111],[14,-114],[16,-106],[13,-98],[9,-94],[4,-92],[0,-96]])).replace(/ /g,' L')}Z"/><circle class="ring" cx="10" cy="-100" r="3.6"/><circle class="ring" cx="-10" cy="-100" r="3.6"/>`,
 head:'<ellipse cx="0" cy="-187.6" rx="9.6" ry="11.4"/><path d="M-1.8 -177 L1.8 -177 L1.6 -175 L-1.6 -175Z"/>',
 scap:`<path d="M5 -161 L15.4 -163.6 L16.8 -161 L11 -146 L8.4 -146.6Z"/><path class="rb" d="M6 -158.6 L16.6 -161.4"/>`,
 upper:'<circle cx="0" cy="-.4" r="4"/><path d="M-1.4 2 L1.4 2 L1.2 34 L-1.2 34Z"/><ellipse cx="0" cy="35.8" rx="5" ry="2.8"/>',
 fore:'<path d="M-2.6 0 L-.8 0 L-1.4 28 L-2.6 28Z"/><path d="M.8 0 L2.6 0 L2.4 28 L.8 28Z"/>'
};
const TN={
 legs:[1,-1].map(s=>`<path class="tn" d="M${5.6*s} -36 L${8.8*s} -36 L${8.2*s} -9 L${6.6*s} -9Z"/>`).join(''),
 fore:'<path class="tl" d="M1.6 20 L1.2 29 M-1.2 20 L-1.2 29"/>'
};
const CL={
 trunk:'<g clip-path="url(#cpb-body)"><rect class="shirt" x="-40" y="-169.6" width="80" height="55.6"/><rect class="shorts" x="-40" y="-114" width="80" height="40"/><rect class="trim" x="-40" y="-115" width="80" height="1.4"/></g>',
 upper:'<g clip-path="url(#cpb-upper)"><rect class="shirt" x="-12" y="-12" width="24" height="20"/></g>'
};
const pathOf=P=>sp(P);
function stack(key,o,lite,extraSk=''){
  const d=Array.isArray(o)?o.map(pathOf).join(''):'';
  const sk=`<g class="L sk">${d?`<path class="sk-b" d="${d}"/>`:''}${CL[key]||''}${extraSk}</g>`;
  if(lite)return sk;
  const mw=(MUB[key]||[]).map(([g,P])=>{const p=sp(P);return `<path class="mu ${g}" d="${p}"/><path class="fb" d="${p}"/>`}).join('');
  return `${sk}<g class="L bn">${BN[key]||''}</g><g class="L mo">${TN[key]||''}</g><g class="L mw">${mw}</g><g class="L gl">${d?`<path d="${d}"/>`:''}</g>`;
}
const LEGS=[O.leg,mir(O.leg)];
const legsSk=`<g class="L sk"><g clip-path="url(#cpb-body)"><rect class="shorts" x="-40" y="-114" width="80" height="40"/></g></g>`;
const EARS='<ellipse class="ear" cx="10.6" cy="-186" rx="1.8" ry="3"/><ellipse class="ear" cx="-10.6" cy="-186" rx="1.8" ry="3"/>';
const arm=(s,l)=>`<g data-s="${s}upper">${stack('upper',[O.upper],l)}</g><g data-s="${s}fore"><g class="L sk">${ELB}</g>${stack('fore',[O.fore],l)}</g><g data-s="${s}hand">${layers('hand',l)}</g>`;
const markup=l=>`<ellipse class="shadow" cx="0" cy="1.6" rx="22" ry="3.4"/><line class="floor" x1="-400" y1="0" x2="400" y2="0"/>
<g class="wr"><g class="pb"></g><g class="bd"><g data-s="legs">${stack('legs',LEGS,l)}${l?legsSk:''}</g>
<g data-s="trunk">${stack('trunk',[O.trunk],l)}</g>${l?'':`<g class="L bn"><g data-s="nscap">${BN.scap}</g><g data-s="fscap" transform="scale(-1 1)"><g>${BN.scap}</g></g></g>`}
<g data-s="head">${stack('head',[O.head],l,EARS)}</g>${arm('f',l)}${arm('n',l)}</g><g class="pf"></g></g>`;
const DEFSB=`<clipPath id="cpb-body"><path d="${sp(O.trunk)}${sp(O.leg)}${sp(mir(O.leg).reverse())}"/></clipPath><clipPath id="cpb-upper"><path d="${sp(O.upper)}"/></clipPath>`;
function bmake(svg,lite){
  svg.innerHTML=markup(lite);const m={svg,wr:svg.querySelector('.wr'),pb:svg.querySelector('.pb'),pf:svg.querySelector('.pf'),shadow:svg.querySelector('.shadow'),mus:[]};
  svg.querySelectorAll('[data-s]').forEach(g=>m[g.dataset.s]=g);
  if(m.fscap)m.fscap=m.fscap.firstElementChild;
  svg.querySelectorAll('.mu').forEach(p=>{const sc=p.closest('[data-s]').dataset.s,side=/^[nf](upper|fore|hand)$/.test(sc)?sc[0]:'';
    m.mus.push([p,side,p.getAttribute('class').split(' ')[1],p.nextElementSibling])});
  return m;
}
/* q: {n:{E,W,Hd},f:{...},sn,sf}: elbow, wrist and hand-tip points. A segment that points toward or away
   from the viewer comes out shorter, which is how it looks from behind. sn/sf: shoulder blade turn in degrees. */
function bpose(m,q){const out={};
  for(const s of ['n','f']){const {E,W,Hd}=q[s],S=s==='n'?SH:[-SH[0],SH[1]],k=(a,b,l)=>Math.max(.2,Math.min(1,ds(a,b)/l));
    T(m[s+'upper'],S,dr(S,E)-180,k(S,E,37));T(m[s+'fore'],E,dr(E,W)-180,k(E,W,29));T(m[s+'hand'],W,dr(W,Hd)-180,k(W,Hd,19));out[s]={S,E,W,Hd}}
  if(m.nscap)m.nscap.setAttribute('transform',`rotate(${n(q.sn||0)} 13 -161)`);
  if(m.fscap)m.fscap.setAttribute('transform',`rotate(${n(q.sf||0)} 13 -161)`);
  return out;
}
return {make:bmake,pose:bpose,SH,DEFS:DEFSB};
})();
return {fk,pose,make,roles,squatTau,READ,DEFS:DEFS.replace('</defs>',BACK.DEFS+'</defs>'),BACK,ik,ad,dr,ds,at,lp,la,wrap,rS};
})();
