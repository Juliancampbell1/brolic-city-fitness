/* ---------- The moves ----------
   Each move: a rest pose and a target pose (numbers that get blended), a builder that turns them
   into joint angles, the picture choices with their scores, muscle roles, readouts and gym props.
   Scores follow the 3-2-1-0 screen: pain is always 0. */
const MOVES=(()=>{
const {fk,ik,ad,dr,ds,at,lp,la,READ,squatTau}=FIG;
const STAND={th:180,sh:180,ft:0};
const DOWN={ua:180,fa:180,ha:180};
const r0=v=>Math.round(v);
const WOOD='#b9925c',WOODD='#6e5634';
const dowelEnd=(p,r=3.4)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${WOOD}" stroke="${WOODD}" stroke-width="1"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r*.35}" fill="${WOODD}"/>`;
const stick=(a,b,w=3.2)=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${WOODD}" stroke-width="${w+1.4}" stroke-linecap="round"/><line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${WOOD}" stroke-width="${w}" stroke-linecap="round"/>`;
const board=(x1,x2,y,h=4)=>`<rect x="${x1.toFixed(1)}" y="${(y-h).toFixed(1)}" width="${(x2-x1).toFixed(1)}" height="${h}" rx="1" fill="#5d4c36" stroke="#3a2f22" stroke-width=".8"/>`;
const tick=(x,y1,y2)=>`<line x1="${x.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#d8b04a" stroke-width="1.6" stroke-linecap="round"/>`;
const gap=(a,b,c='#d8b04a')=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="1.8" stroke-dasharray="2.5 2"/>`;
const fist=p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.6" fill="#c9a680" stroke="#6d5238" stroke-width=".8"/>`;
const wobble=(x,y)=>`<path d="M${x-9} ${y} q3 -4 6 0 t6 0 t6 0 M${x-9} ${y+5} q3 -4 6 0 t6 0 t6 0" fill="none" stroke="#d8b04a" stroke-width="1.4" stroke-linecap="round"/>`;

/* 1 · Deep squat. ts shin lean, ph thigh angle from vertical, e arm line vs trunk, lam heel lift. */
const squat={id:'squat',title:'Deep squat',sides:false,shadow:30,
  how:'Hold a dowel (or broomstick) overhead, arms straight. Feet shoulder-width, toes forward. Squat as low as you can. If your heels lift, try again with your heels on a board.',
  q:'How low could you get?',
  ph:['Standing tall','Lowering down','Bottom','Pushing up'],
  rest:p=>({ts:1,ph:1,e:4,lam:p.lam?2:0,board:p.board}),
  picks:[['A little way down',1,{ts:20,ph:38,e:6,lam:0}],
         ['Thighs about level with the floor',1,{ts:31,ph:84,e:10,lam:0}],
         ['All the way down, but only with heels on a board',2,{ts:44,ph:104,e:6,lam:15,board:1}],
         ['All the way down, heels flat, arms over feet',3,{ts:33,ph:113,e:10,lam:0}]],
  build(p){const tau=squatTau(p),lam=p.lam||0,b=tau-p.e,o={th:180-p.ph,sh:180+p.ts,ft:lam,toe:-lam,ua:b,fa:b,ha:b};
    return fk({tau,hd:tau*.4,n:o,f:o,an:['n',17]})},
  roles:()=>({q:'w',gl:'w',c:'x',lt:'x',a:'s',e:'s',d:'s',t:'s',h:'s'}),
  read:[['Knee',(f)=>READ.knee(f.n)],['Hip',(f)=>READ.hip(f,f.n)],['Ankle',(f)=>READ.ankle(f.n)]],
  props(f,p,fl){const s=f.n,back=p.board?(()=>{const h=at(s.A,s.ft,[-6,8.4]);return board(h[0]-13,h[0]+10,fl,Math.max(2,fl-h[1]))})():'';
    return [back,dowelEnd(lp(s.W,s.Hd,.45))]}
};

/* 2 · Step over. Near leg steps; hf hip lift, kf knee bend, df foot pulled up, lean trunk lean. */
const CORD_X=38,CORD_H=52;
const hurdle={id:'hurdle',title:'Step over',sides:true,sideWord:'stepping leg',shadow:30,
  how:'Tie a cord (or band) between two chairs at the height of the bump just below your kneecap. Stand tall with your toes touching under the cord, dowel across your shoulders. Lift one leg over, touch the heel down, and come back.',
  q:'How did the step go?',
  ph:['Standing tall','Lifting the knee','Over the cord','Stepping back'],
  rest:()=>({hf:0,kf:0,df:0,lean:0}),
  picks:[['Touched the cord or lost my balance',1,{hf:68,kf:88,df:5,lean:8}],
         ['Made it, but leaned or wobbled',2,{hf:90,kf:110,df:10,lean:14}],
         ['Stepped over clean and stayed tall',3,{hf:95,kf:115,df:15,lean:0}]],
  build(p){const tau=p.lean,H=[0,0],Sh=ad(H,58,tau),G=at(H,tau,[-10,-62]);const [ua,fa]=ik(Sh,G,37*.4,29*.5,1);
    const arm={ua,fa,ha:fa,us:.4,fs:.5,hs:.5},th=180-p.hf,sh=th+p.kf;
    return fk({tau,hd:tau*.3,n:{th,sh,ft:sh-180-p.df,...arm},f:{...STAND,...arm},an:['f',17]})},
  roles:()=>({'n.q':'w','n.ta':'w','n.h':'x','n.gl':'x','f.gl':'s','f.q':'s','f.c':'s',a:'s',e:'s'}),
  read:[['Hip',(f)=>READ.hip(f,f.n)],['Knee',(f)=>READ.knee(f.n)],['Lean',(f)=>f.tau]],
  props(f,p,fl){return [`<line x1="${CORD_X}" y1="${fl}" x2="${CORD_X}" y2="${fl-CORD_H-8}" stroke="#55534c" stroke-width="2.4" stroke-linecap="round"/><circle cx="${CORD_X}" cy="${fl-CORD_H}" r="2.8" fill="#d8b04a"/>`,
    dowelEnd(at(f.H,f.tau,[-10,-62]))]}
};

/* 3 · In-line lunge. Near leg in front, far leg behind, both feet on a board. d depth, lean trunk lean. */
const LB=4,AF=[40,-LB-8],BB=[-15,-LB],KB=[30,-LB-5.5],H1=ad(KB,49,10);
const [kb1]=ik(KB,BB,49,18.8,1),JB=ad(KB,49,kb1),FTB=dr(JB,BB)-115.2,H0=[4,-12-Math.sqrt(95*95-36*36)];
const lunge={id:'lunge',title:'In-line lunge',sides:true,sideWord:'front leg',shadow:44,
  how:'Stand on a board (or a straight floor line), one foot in front of the other, back toe to front heel about a shin-length apart. Hold the dowel upright along your back: top hand behind your neck, other hand at your low back. Lower the back knee to touch behind the front heel, then stand.',
  q:'How did the lunge go?',
  ph:['Standing tall','Lowering down','Knee down','Standing up'],
  rest:p=>({d:0,lean:0,wob:p.wob||0}),
  picks:[['Lost my balance',1,{d:.55,lean:20,wob:1}],
         ['Leaned forward, the stick came off my back, or my knee didn\u2019t touch',2,{d:.8,lean:16,wob:0}],
         ['Back knee touched behind the front heel and the stick stayed on my back',3,{d:1,lean:0,wob:0}]],
  build(p){const e=p.d,H=lp(H0,H1,e),ft=FTB*e,Ab=[BB[0]-FIG.rS(ft,[17,8])[0],BB[1]-FIG.rS(ft,[17,8])[1]];
    const [bt,bs]=ik(H,Ab,49,49,-1),[t2,s2]=ik(H,AF,49,49,-1),tau=p.lean,Sh=ad(H,58,tau);
    const [na,nf]=ik(Sh,at(H,tau,[-15.5,-14]),37,29,1),[fa1,ff1]=ik(Sh,at(H,tau,[-11.5,-70]),37*.5,29*.6,1);
    return fk({H,tau,hd:tau,n:{th:t2,sh:s2,ft:0,ua:na,fa:nf},f:{th:bt,sh:bs,ft,toe:-ft,ua:fa1,fa:ff1,us:.5,fs:.6,hs:.7}})},
  roles:()=>({'n.q':'w','n.gl':'w','f.q':'x','f.c':'s','n.c':'s',a:'s',e:'s'}),
  read:[['Front knee',(f)=>READ.knee(f.n)],['Back knee',(f)=>READ.knee(f.f)],['Lean',(f)=>f.tau]],
  props(f,p,fl){const g1=at(f.H,f.tau,[-15.5,-14]);let a=at(f.H,f.tau,[-15.5,14]),b=at(f.H,f.tau,[-9.6,-100]);
    if(p.lean>8){const up=FIG.ad(g1,86,p.lean*.25),dn=FIG.ad(g1,26,180+p.lean*.25);a=dn;b=up}
    return [board(-48,64,fl,LB),stick(a,b)+(p.wob?wobble(f.H[0]+2,f.H[1]-6):'')]}
};

/* 4 · Shoulder reach. Near hand goes over the top, far hand comes up from below. g = fist gap in hand-lengths. */
const HAND=19;
function reachFists(g){const gl=g*HAND+9;return [[-16,-46-gl/2],[-16,-46+gl/2]]}
const reach={id:'reach',title:'Shoulder reach',sides:true,sideWord:'top hand',shadow:30,link:'cshoulder',
  how:'Make fists, thumbs inside. In one smooth move, reach one fist over your shoulder and down your back, and the other up from below. Don\u2019t creep them closer after. Have someone measure the gap with your hand: wrist crease to fingertip is one hand-length.',
  q:'How close did your fists get?',
  ph:['Arms down','Reaching','Hold','Arms down'],
  rest:p=>({g:p.g,d:0}),
  picks:[['Farther than 1\u00bd hand-lengths apart',1,{g:2.3,d:1}],
         ['Within 1\u00bd hand-lengths',2,{g:1.3,d:1}],
         ['Within one hand-length, or touching',3,{g:.5,d:1}]],
  build(p){const H=[0,0],Sh=ad(H,58,0),[t1,t2]=reachFists(p.g),W1=[t1[0],t1[1]-6],W2=[t2[0],t2[1]+6];
    const [a1,b1]=ik(Sh,W1,37,29,1),[a2,b2]=ik(Sh,W2,37,29,1),d=p.d,L=(x,y)=>la(x,y,d);
    return fk({tau:0,hd:0,n:{...STAND,ua:L(180,a1),fa:L(180,b1),ha:180,hs:1-.45*d},f:{...STAND,ua:L(180,a2),fa:L(180,b2),ha:L(180,0),hs:1-.45*d},an:['n',17]})},
  roles:()=>({lt:'x',pc:'x','n.tr':'x','n.d':'w','f.d':'x','f.bi':'x',a:'s',e:'s',t:'s'}),
  read:[['Top arm',(f)=>READ.shoulder(f,f.n)],['Gap',(f,p)=>p.d<1?null:p.g,'hands']],
  props(f,p){if(p.d<.98)return ['',''];const a=lp(f.n.W,f.n.Hd,.6),b=lp(f.f.W,f.f.Hd,.6);return ['',fist(a)+fist(b)+gap(a,b)]},
  /* back view, one to one with the side view: every elbow, wrist and hand height is taken from the side
     figure of the same frame, so the two pictures always line up. Only the side-to-side position is added. */
  back(p,f){const S=FIG.BACK.SH,d=p.d,b=Math.sin(Math.PI*d),y=q=>S[1]+(q[1]-f.Sh[1]);
    const top={E:[S[0]+3+8*b-8*d,y(f.n.E)],W:[(S[0]+4)*(1-d)+1*d+8*b,y(f.n.W)],Hd:[(S[0]+4)*(1-d)+1*d+6*b,y(f.n.Hd)]};
    const bot={E:[-S[0]-3-5*d-4*b,y(f.f.E)],W:[(-S[0]-4)*(1-d)-1*d-3*b,y(f.f.W)],Hd:[(-S[0]-4)*(1-d)-1*d-2*b,y(f.f.Hd)]};
    return {n:top,f:bot,sn:-24*d,sf:12*d,d}},
  bprops(o,q){if(q.d<.98)return ['',''];const a=lp(o.n.W,o.n.Hd,.6),b=lp(o.f.W,o.f.Hd,.6);return ['',gap(a,b,'#1a1815')+fist(a)+fist(b)]}
};

/* Comfort check: hand on the opposite shoulder, lift the elbow. Links to the shoulder reach. */
const cshoulder={id:'cshoulder',title:'Shoulder comfort check',check:true,sides:true,sideWord:'arm',shadow:30,links:'reach',
  how:'Put one hand on the opposite shoulder. Keeping it there, lift that elbow as high as you can toward your forehead.',
  q:'Did that cause pain?',ph:['Hand on shoulder','Lifting the elbow','Hold','Lowering'],
  rest:()=>({e:0}),hold:{e:1},
  build(p){const H=[0,0],Sh=ad(H,58,0),ua=165+(32-165)*p.e,E=ad(Sh,37,ua),Wt=at(H,0,[9,-54]),fa=dr(E,Wt),fs=Math.max(.35,Math.min(1,ds(E,Wt)/29));
    return fk({tau:0,hd:0,n:{...STAND,ua,fa,ha:fa,fs,hs:.55},f:{...STAND,...DOWN},an:['n',17]})},
  roles:()=>({'n.d':'x',lt:'x',t:'s'}),
  read:[['Elbow lift',(f)=>READ.shoulder(f,f.n)]],props:()=>['','']
};

/* 5 · Straight leg raise, lying on the back. Near leg lifts; a = lift angle from the floor. */
const aslr={id:'aslr',title:'Straight leg raise',sides:true,sideWord:'lifting leg',shadow:80,
  how:'Lie on your back, arms by your sides, palms up. Pull your toes toward you and lift one straight leg as high as you can while the other leg stays flat. A partner holds a dowel straight down from your ankle bone: where does it land on the other leg?',
  q:'Where did the stick from your ankle land?',
  ph:['Lying flat','Lifting the leg','Hold','Lowering'],
  rest:()=>({a:0}),
  picks:[['Below the other knee',1,{a:45}],['Between the knee and the middle of the thigh',2,{a:68}],['Above the middle of the thigh',3,{a:82}]],
  build(p){const th=90-p.a,arm={ua:90,fa:90,ha:90};
    return fk({H:[0,-12],tau:-90,hd:-90,n:{th,sh:th,ft:th-180-8,...arm},f:{th:90,sh:90,ft:-90,...arm}})},
  roles:()=>({'n.h':'x','n.c':'x','n.q':'w','n.ta':'w','f.q':'s','f.gl':'s',a:'s'}),
  read:[['Leg lift',(f)=>90-FIG.dr(f.H,f.n.K)],['Other hip',(f)=>READ.hip(f,f.f)]],
  props(f,p,fl){const x=f.H[0],y=f.H[1]-11,A=f.n.A;
    return ['',tick(x+24.5,y-4,y+3)+tick(x+49,y-4,y+3)+(p.a>4?stick([A[0],A[1]+4],[A[0],fl-1],2.6):'')]}
};

/* 6 · Push-up. Face down, toes tucked; the whole body should rise as one piece.
   up 0..1, hx = hands forward of the shoulders (forehead or chin level), k = how much the legs rise with the trunk. */
function pushBody(at_,al){const th=-90-al,ft=90-al,B=[0,0],A=[B[0]-FIG.rS(ft,[17,8])[0],B[1]-FIG.rS(ft,[17,8])[1]],K=ad(A,49,th+180),H=ad(K,49,th+180);
  const tau=90-at_;return {H,tau,Sh:ad(H,58,tau),th,ft}}
function pushPose(p,maxL){const b0=pushBody(0,0),Wt=[b0.Sh[0]+p.hx,-3],L0=ds(b0.Sh,Wt),Lr=L0+((maxL||65.5)-L0)*p.up;
  let lo=0,hi=75;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(ds(pushBody(m,m*p.k).Sh,Wt)<Lr)lo=m;else hi=m}
  const a=(lo+hi)/2,b=pushBody(a,a*p.k),[ua,fa]=ik(b.Sh,Wt,37,29,-1),arm={ua,fa,ha:90},leg={th:b.th,sh:b.th,ft:b.ft};
  return fk({H:b.H,tau:b.tau,hd:b.tau,n:{...leg,...arm},f:{...leg,...arm}})}
const push={id:'push',title:'Push-up',sides:false,shadow:70,link:'cpress',
  how:'Lie face down, toes tucked, hands flat with your thumbs level with your forehead. Push up so your whole body rises as one piece. If you can\u2019t, try once more with your thumbs level with your chin.',
  q:'How did the push-up go?',
  ph:['Lying down','Pushing up','Up','Lowering'],
  rest:p=>({...p,up:0}),
  picks:[['My hips stayed down or my back sagged',1,{up:1,hx:27,k:.3}],
         ['Rose in one piece, but only with my hands at chin level',2,{up:1,hx:14,k:1}],
         ['Rose in one piece with my hands at forehead level',3,{up:1,hx:27,k:1}]],
  build:p=>pushPose(p),
  roles:()=>({tr:'w',pc:'w',d:'w',a:'s',e:'s',gl:'s',q:'s'}),
  read:[['Body bend',(f)=>Math.abs(FIG.wrap(f.tau-(FIG.dr(f.f.K,f.H))))],['Elbow',(f)=>READ.elbow(f,f.n)]],
  props:()=>['','']
};
const cpress={id:'cpress',title:'Press-up comfort check',check:true,sides:false,shadow:70,links:'push',
  how:'Lie face down with your hands under your shoulders. Press your chest up, keeping your hips on the floor, so your back arches.',
  q:'Did that cause pain?',ph:['Lying down','Pressing up','Hold','Lowering'],
  rest:()=>({up:0,hx:4,k:0}),hold:{up:1,hx:4,k:0},
  build:p=>pushPose(p,50),
  roles:()=>({a:'x',tr:'w',e:'s'}),read:[['Back arch',(f)=>90-f.tau]],props:()=>['','']
};

/* 7 · Hands-and-knees reach. Near arm always moves. m 0 = same-side leg, 1 = opposite leg.
   x 0..1 reach out, 1..2 tuck elbow to knee; wob = lost balance. */
const QH=[0,-55];
function quadBase(tau){const Sh=ad(QH,58,tau),Wt=[Sh[0],-3],[ua,fa]=ik(Sh,Wt,37,29,1);return {Sh,arm:{ua,fa,ha:90},leg:{th:180,sh:270,ft:180}}}
function meet(Sh,H){const d=ds(Sh,H),a=(37*37-49*49+d*d)/(2*d),h=Math.sqrt(Math.max(0,37*37-a*a)),m=lp(Sh,H,a/d),ux=(H[0]-Sh[0])/d,uy=(H[1]-Sh[1])/d;
  const c1=[m[0]+h*uy,m[1]-h*ux],c2=[m[0]-h*uy,m[1]+h*ux];return c1[1]>c2[1]?c1:c2}
const mixA=(a,b,t)=>{const o={};for(const k in b)o[k]=la(a[k]??b[k],b[k],t);return o};
const rotary={id:'rotary',title:'Hands-and-knees reach',sides:true,sideWord:'reaching arm',shadow:60,link:'crock',
  how:'On hands and knees over a board (or floor line): hands under shoulders, knees under hips. Reach one arm forward and the same-side leg back, then draw elbow to knee under you. If you can\u2019t, try the opposite arm and leg.',
  q:'How did the reach go?',
  ph:['Hands and knees','Reaching out','Elbow to knee','Back down'],
  rest:p=>({m:p.m,x:0,wob:p.wob}),
  picks:[['Opposite arm and leg: lost my balance or couldn\u2019t touch',1,{m:1,x:.8,wob:1}],
         ['Opposite arm and leg: reached out and touched, steady',2,{m:1,x:2,wob:0}],
         ['Same-side arm and leg: reached out and touched, steady',3,{m:0,x:2,wob:0}]],
  build(p){const tau=76-8*p.wob*Math.min(1,p.x),b=quadBase(tau),M=meet(b.Sh,QH);
    const ext={arm:{ua:82,fa:82,ha:82},leg:{th:270,sh:270,ft:90}},tk={arm:{ua:dr(b.Sh,M),fa:dr(b.Sh,M)-100,ha:dr(b.Sh,M)-100},leg:{th:dr(QH,M),sh:dr(QH,M)+130,ft:dr(QH,M)-70}};
    const x=Math.min(p.x,p.wob?.8:2),mv=k=>x<=1?mixA(b[k],ext[k],x*(p.wob?.75:1)):mixA(ext[k],tk[k],x-1);
    const arm=mv('arm'),leg=mv('leg');
    return fk({H:QH,tau,hd:tau+10,n:{...(p.m?b.leg:leg),...arm},f:{...(p.m?leg:b.leg),...b.arm}})},
  roles:p=>{const L=p.m?'f':'n';return {a:'w',e:'w','n.d':'w',[L+'.gl']:'w',[L+'.h']:'w','f.d':'s','f.tr':'s',[(p.m?'n':'f')+'.q']:'s'}},
  read:[['Arm reach',(f)=>Math.abs(FIG.wrap(180-FIG.dr(f.Sh,f.n.E)))],['Back',(f)=>90-f.tau]],
  props(f,p,fl){return [board(-4,f.Sh[0]+4,fl,4),p.wob&&p.x>.3?wobble(f.H[0]+30,f.H[1]-18):'']}
};
const crock={id:'crock',title:'Rock-back comfort check',check:true,sides:false,shadow:60,links:'rotary',
  how:'On hands and knees, rock back so your hips sit toward your heels and your chest comes down toward your thighs. Keep your hands where they are.',
  q:'Did that cause pain?',ph:['Hands and knees','Rocking back','Hold','Coming forward'],
  rest:()=>({r:0}),hold:{r:1},
  build(p){const K=[0,-6],H=ad(K,49,-60*p.r),tau=76+8*p.r,Sh=ad(H,58,tau),Wt=[ad(QH,58,76)[0],-3],[ua,fa]=ik(Sh,Wt,37,29,-1),arm={ua,fa,ha:90},leg={th:dr(H,K),sh:270,ft:180};
    return fk({H,tau,hd:tau+30*p.r,n:{...leg,...arm},f:{...leg,...arm}})},
  roles:()=>({e:'x',gl:'x',q:'x',lt:'x'}),read:[['Hip bend',(f)=>READ.hip(f,f.n)]],props:()=>['','']
};
return [squat,hurdle,lunge,reach,cshoulder,aslr,push,cpress,rotary,crock];
})();
