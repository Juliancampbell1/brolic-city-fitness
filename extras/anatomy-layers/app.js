/* ---------- Page ---------- */
(()=>{
document.body.insertAdjacentHTML('afterbegin',FIG.DEFS);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mixP=(a,b,t)=>{const o={};for(const k in b)o[k]=typeof b[k]==='number'?(a[k]??b[k])+(b[k]-(a[k]??b[k]))*t:b[k];return o};
const PLAY='<path d="M3 1.5v13l11-6.5z"/>',PAUSE='<path d="M3 1.5h3.6v13H3zM9.4 1.5H13v13H9.4z"/>';
const TESTS=MOVES.filter(m=>!m.check),CHECKS=MOVES.filter(m=>m.check);
const SIDES=[['R','Right'],['L','Left']];
/* state: per move, per side ('R','L' or 'one'): pick index; pain per move; skip per move */
const ST={};MOVES.forEach(m=>ST[m.id]={pick:{},pain:null,where:'',skip:false});

/* ---------- build the sections ---------- */
let num=0;
const stageHtml=m=>`<div class="stage">
  <div class="st-top"><span class="st-lab">Watch the full move</span><span class="phase" aria-live="off"></span></div>
  ${m.back?`<div class="views"><figure><svg class="fig2 big" role="img" aria-label="Animated side view: ${esc(m.title)}"></svg><figcaption>Side</figcaption></figure><figure><svg class="fig2 big back" role="img" aria-label="Animated back view, moving with the side view: ${esc(m.title)}"></svg><figcaption>Back</figcaption></figure></div>`
  :`<svg class="fig2 big" role="img" aria-label="Animated side view: ${esc(m.title)}"></svg>`}
  <div class="read">${m.read.map(r=>`<span>${r[0]} <b>–</b></span>`).join('')}</div>
  <div class="ctrl">
    <button type="button" class="play" aria-label="Pause"><svg viewBox="0 0 16 16">${PAUSE}</svg></button>
    <div class="lyr"><input type="range" min="0" max="2" step="0.01" value="0" aria-label="Body layer: skin, muscle or bone">
      <div class="stops"><button type="button" data-v="0" class="on">Skin</button><button type="button" data-v="1">Muscle</button><button type="button" data-v="2">Bone</button></div></div>
  </div>
  <p class="legend">Slide to see what\u2019s moving under the skin.</p>
</div>`;
const sideTabs=m=>m.sides?`<div class="sides" role="group" aria-label="Which side"><span class="lab">Side (${m.sideWord}):</span>${SIDES.map(([k,w],i)=>`<button type="button" class="chip side" data-side="${k}" aria-pressed="${i?'false':'true'}">${w}<span class="sd" data-sd="${k}"></span></button>`).join('')}</div>`:'';
$('#moves').innerHTML=MOVES.map(m=>{const head=m.check?`<span class="num">Comfort check</span><br>`:`<span class="num">${++num}.</span> `;
  return `<section class="move${m.check?' check':''}" id="m-${m.id}" data-id="${m.id}">
  <h2>${head}${esc(m.title)}</h2>
  <p class="how">${esc(m.how)}</p>
  ${sideTabs(m)}
  ${stageHtml(m)}
  <p class="q">${esc(m.q)}${m.sides?` <span class="qs"></span>`:''}</p>
  ${m.check?`<div class="row" role="group" aria-label="${esc(m.q)}"><button type="button" class="chip" data-pain="no" aria-pressed="false">No</button><button type="button" class="chip yes" data-pain="yes" aria-pressed="false">Yes, it hurt</button></div>`
  :`<div class="opts" role="group" aria-label="${esc(m.q)}">${m.picks.map((o,j)=>`<button type="button" class="opt" data-i="${j}" aria-pressed="false"><svg class="fig2 mini" aria-hidden="true"></svg><span>${esc(o[0])}</span></button>`).join('')}</div>
  <button type="button" class="skip" aria-pressed="false">Skip this one, I\u2019d rather try it with my trainer</button>
  <div class="row" role="group" aria-label="Pain"><span class="lab">Did anything hurt?</span><button type="button" class="chip" data-pain="no" aria-pressed="false">No</button><button type="button" class="chip yes" data-pain="yes" aria-pressed="false">Yes</button></div>`}
  <div class="pain" hidden><textarea placeholder="Where did you feel it, and what did it feel like?" aria-label="Where did it hurt"></textarea><p>Thanks for telling us. Your trainer will check this with you in person.</p></div>
</section>`}).join('');

/* ---------- figures ---------- */
const box=(m)=>{const b=m.wr.getBBox(),t=m.wr.transform.baseVal.consolidate(),e=t?t.matrix.e:0,f=t?t.matrix.f:0;return [b.x+e,b.y+f,b.x+b.width+e,b.y+b.height+f]};
const fit=(svg,bs,pad=8)=>{const x0=Math.min(...bs.map(b=>b[0]))-pad,y0=Math.min(...bs.map(b=>b[1]))-pad,x1=Math.max(...bs.map(b=>b[2]))+pad,y1=Math.max(...bs.map(b=>b[3]))+pad*.6;
  svg.setAttribute('viewBox',`${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1-x0).toFixed(1)} ${(y1-y0).toFixed(1)}`)};
/* side and back share one scale and one floor line, each centred in its half */
function fitPair(a,ba,b,bb,pad){const ext=bs=>[Math.min(...bs.map(x=>x[0])),Math.min(...bs.map(x=>x[1])),Math.max(...bs.map(x=>x[2])),Math.max(...bs.map(x=>x[3]))];
  const A=ext(ba),B=ext(bb),y0=Math.min(A[1],B[1])-pad,y1=Math.max(A[3],B[3])+pad*.6,w=Math.max(A[2]-A[0],B[2]-B[0])+2*pad;
  for(const [s,E] of [[a,A],[b,B]]){const cx=(E[0]+E[2])/2;s.setAttribute('viewBox',`${(cx-w/2).toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${(y1-y0).toFixed(1)}`)}}
function draw(m,fg,p,k){const f=m.build(p);FIG.pose(fg,f);
  const [b,fr]=m.props(f,p,-f.dy);fg.pb.innerHTML=b;fg.pf.innerHTML=fr;
  fg.shadow.setAttribute('cx',(f.H[0]+f.dx).toFixed(1));fg.shadow.setAttribute('rx',m.shadow);
  if(k!=null&&fg.mus.length)FIG.roles(fg,m.roles(p),k);
  if(fg.back)drawB(m,fg.back,p,k,f);return f}
/* back view: posed from the very same p as the side view, so the two always match */
function drawB(m,bg,p,k,f){const q=m.back(p,f||m.build(p)),o=FIG.BACK.pose(bg,q),[b,fr]=m.bprops(o,q);bg.pb.innerHTML=b;bg.pf.innerHTML=fr;
  if(k!=null&&bg.mus.length)FIG.roles(bg,m.roles(p),k)}
const STAGES={};
MOVES.forEach(m=>{
  const sec=$('#m-'+m.id),svg=$('svg.big',sec),fg=FIG.make(svg,false),targets=m.check?[m.hold]:m.picks.map(o=>o[2]);
  const bsvg=m.back?$('svg.back',sec):null;if(bsvg)fg.back=FIG.BACK.make(bsvg,false);
  /* frame the whole movement once, from every pick */
  const bs=[],bb=[];targets.forEach(t=>{[0,.5,1].forEach(d=>{draw(m,fg,mixP(m.rest(t),t,d));bs.push(box(fg));if(bsvg)bb.push(box(fg.back))})});if(bsvg)fitPair(svg,bs,bsvg,bb,10);else fit(svg,bs,10);
  /* the picture choices */
  /* moves with a back view show the choices from behind, where the difference is easiest to see */
  if(!m.check){const minis=$$('svg.mini',sec),mb=[];minis.forEach((s,j)=>{if(m.back){const g=FIG.BACK.make(s,true);drawB(m,g,m.picks[j][2]);mb.push(box(g))}else{const g=FIG.make(s,true);draw(m,g,m.picks[j][2]);mb.push(box(g))}});if(m.back)minis.forEach(s=>{s.setAttribute('viewBox','-46 -208 92 96');s.classList.add('crop')});else minis.forEach(s=>fit(s,mb,6))}
  const S={m,sec,svg,fg,target:targets[targets.length-1],side:m.sides?'R':'one',t:reduce?.5:0,playing:!reduce,visible:false,last:0,
    lab:$('.st-lab',sec),ph:$('.phase',sec),rd:$$('.read b',sec),btn:$('.play',sec),range:$('.lyr input',sec),stops:$$('.lyr .stops button',sec),legend:$('.legend',sec)};
  STAGES[m.id]=S;
  S.frame=tt=>{let d,i;if(tt<.1){d=0;i=0}else if(tt<.45){d=ease((tt-.1)/.35);i=1}else if(tt<.6){d=1;i=2}else if(tt<.95){d=1-ease((tt-.6)/.35);i=3}else{d=0;i=0}
    const p=mixP(m.rest(S.target),S.target,d),f=draw(m,fg,p,.25+.75*d);S.ph.textContent=m.ph[i];
    m.read.forEach((r,j)=>{const v=r[1](f,p);S.rd[j].textContent=v==null?'–':r[2]?`${(+v).toFixed(1)}`.replace(/\.0$/,'')+' '+r[2]:Math.round(v)+'\u00b0'})};
  S.loop=now=>{if(!S.playing||!S.visible){S.last=0;S.raf=0;return}if(S.last)S.t=(S.t+(now-S.last)/4200)%1;S.last=now;S.frame(S.t);S.raf=requestAnimationFrame(S.loop)};
  S.go=()=>{if(S.playing&&S.visible&&!S.raf){S.last=0;S.raf=requestAnimationFrame(S.loop)}};
  S.setPlay=p=>{S.playing=p;S.btn.innerHTML=`<svg viewBox="0 0 16 16">${p?PAUSE:PLAY}</svg>`;S.btn.setAttribute('aria-label',p?'Pause':'Play');S.go()};
  S.btn.onclick=()=>S.setPlay(!S.playing);
  S.setLayer=v=>{const cl=x=>Math.max(0,Math.min(1,x)),sts=[svg,bsvg].filter(Boolean).map(e=>e.style),os=v<1?1-v*v:0,og=cl(v)*.9,omo=v<1?v:2-v,omw=v<1?v:1-.6*(v-1),ono=v<=1?1:cl(2-v)*.25;
    [['--os',os],['--og',og],['--omo',omo],['--omw',omw],['--ob',cl(v-1)],['--ono',ono]].forEach(([k,x])=>sts.forEach(st=>st.setProperty(k,x.toFixed(3))));
    const near=Math.round(v);S.stops.forEach(b=>b.classList.toggle('on',+b.dataset.v===near));
    S.legend.innerHTML=v<.5?'Slide to see what\u2019s moving under the skin.':v<1.5?'<i class="w"></i>Working <i class="s"></i>Steadying <i class="x"></i>Stretching':'Bones are the levers. The coloured muscles pull on them.'};
  S.range.addEventListener('input',()=>S.setLayer(+S.range.value));
  let tw=0;S.stops.forEach(b=>b.addEventListener('click',()=>{const from=+S.range.value,to=+b.dataset.v,t0=performance.now();cancelAnimationFrame(tw);
    const step=now=>{const t=Math.min(1,(now-t0)/450),e=t<.5?2*t*t:1-2*(1-t)*(1-t);S.range.value=from+(to-from)*e;S.setLayer(+S.range.value);if(t<1)tw=requestAnimationFrame(step)};tw=requestAnimationFrame(step)}));
  new IntersectionObserver(es=>{S.visible=es[0].isIntersecting;S.go()}).observe(svg);
  S.setLayer(0);S.frame(S.t);S.setPlay(S.playing);
});
function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}

/* ---------- answers ---------- */
function paintSection(id){const m=MOVES.find(x=>x.id===id),S=STAGES[id],st=ST[id],sec=S.sec,sd=S.side;
  sec.classList.toggle('mirror',sd==='L');
  $$('.side',sec).forEach(b=>b.setAttribute('aria-pressed',b.dataset.side===sd?'true':'false'));
  $$('.sd',sec).forEach(e=>{const k=e.dataset.sd,v=m.check?st.pick[k]:st.pick[k];e.textContent=v==null?'':m.check?(v?' · hurt':' · ok'):' · done'});
  if(m.sides)$('.qs',sec).textContent=`(${sd==='R'?'right':'left'} side)`;
  if(m.check){const v=st.pick[sd];$$('[data-pain]',sec).forEach(b=>b.setAttribute('aria-pressed',v==null?'false':String((b.dataset.pain==='yes')===v)));
    $('.pain',sec).hidden=!Object.values(st.pick).some(Boolean)}
  else{const v=st.pick[sd];$$('.opt',sec).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===v)));
    $('.skip',sec).setAttribute('aria-pressed',String(st.skip));
    $$('[data-pain]',sec).forEach(b=>b.setAttribute('aria-pressed',st.pain==null?'false':String((b.dataset.pain==='yes')===(st.pain==='yes'))));
    $('.pain',sec).hidden=st.pain!=='yes'}
}
$('#moves').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const sec=b.closest('.move');if(!sec)return;
  const id=sec.dataset.id,m=MOVES.find(x=>x.id===id),S=STAGES[id],st=ST[id];
  if(b.classList.contains('side')){S.side=b.dataset.side;const v=st.pick[S.side];if(!m.check&&v!=null){S.target=m.picks[v][2]}paintSection(id);return}
  if(b.classList.contains('opt')){const i=+b.dataset.i;st.pick[S.side]=i;st.skip=false;S.target=m.picks[i][2];S.lab.textContent='Your pick: '+m.picks[i][0];S.t=.1;if(!S.playing)S.frame(.5);
    if(m.sides&&S.side==='R'&&st.pick.L==null)setTimeout(()=>{S.side='L';paintSection(id);S.lab.textContent='Now try your left side';},700);
    paintSection(id);return}
  if(b.classList.contains('skip')){st.skip=!st.skip;if(st.skip)st.pick={};paintSection(id);return}
  if(b.dataset.pain){if(m.check){st.pick[S.side]=b.dataset.pain==='yes';if(m.sides&&S.side==='R'&&st.pick.L==null)setTimeout(()=>{S.side='L';paintSection(id)},500)}else st.pain=b.dataset.pain;paintSection(id)}
});
$('#moves').addEventListener('input',e=>{if(e.target.tagName!=='TEXTAREA')return;ST[e.target.closest('.move').dataset.id].where=e.target.value});
MOVES.forEach(m=>paintSection(m.id));

/* ---------- scores ---------- */
const LABEL={3:'Full range, smooth',2:'Getting there',1:'Room to build',0:'Felt pain: check with your trainer'};
function score(m){const st=ST[m.id];if(st.skip)return {s:null,why:'skipped'};
  const sides=m.sides?['R','L']:['one'],v=sides.map(k=>st.pick[k]==null?null:m.picks[st.pick[k]][1]);
  const chk=m.link&&ST[m.link],chkPain=chk&&Object.values(chk.pick).some(Boolean);
  if(st.pain==='yes'||chkPain)return {s:0,sides:v,why:st.pain==='yes'?'pain during the move':'pain on the comfort check'};
  if(v.some(x=>x==null))return {s:null,sides:v,why:v.every(x=>x==null)?'not done yet':'one side not done yet'};
  return {s:Math.min(...v),sides:v}}
function snapshot(){const r={v:1,d:new Date().toISOString().slice(0,10),t:{},c:{}};
  TESTS.forEach(m=>{const s=score(m);r.t[m.id]=[s.s,...(s.sides||[])]});
  CHECKS.forEach(m=>{r.c[m.id]=m.sides?['R','L'].map(k=>ST[m.id].pick[k]??null):[ST[m.id].pick.one??null]});
  r.p=MOVES.filter(m=>ST[m.id].where.trim()).map(m=>[m.id,ST[m.id].where.trim().slice(0,200)]);return r}
const total=r=>{let s=0,n=0;TESTS.forEach(m=>{const v=r.t[m.id]?.[0];if(v!=null){s+=v;n++}});return {s,n}};
function render(r,prev,name){
  const T=total(r),rows=TESTS.map(m=>{const a=r.t[m.id]||[null],v=a[0],sd=m.sides&&a[1]!=null&&a[2]!=null&&a[1]!==a[2];
    const was=prev&&prev.t[m.id]?prev.t[m.id][0]:undefined;
    return `<tr><th scope="row">${esc(m.title)}</th><td class="sc">${v==null?'<span class="mut">–</span>':`<b>${v}</b><span class="mut">/3</span>`}${prev&&was!=null&&v!=null&&v!==was?` <span class="${v>was?'up':'dn'}" aria-label="${v>was?'up':'down'} from ${was}">${v>was?'\u2191':'\u2193'}</span>`:''}</td>
      <td>${v==null?'<span class="mut">Not scored</span>':esc(LABEL[v])}${m.sides&&a[1]!=null&&a[2]!=null?`<div class="mut">Right ${a[1]} · Left ${a[2]}${sd?' <span class="flag">sides differ</span>':''}</div>`:''}</td>
      ${prev?`<td class="sc">${was==null?'<span class="mut">–</span>':was}</td>`:''}</tr>`}).join('');
  const pains=[...TESTS.filter(m=>(r.t[m.id]||[])[0]===0).map(m=>m.title),...CHECKS.filter(m=>(r.c[m.id]||[]).some(Boolean)).map(m=>m.title+(m.sides?` (${['right','left'].filter((_,i)=>r.c[m.id][i]).join(' and ')})`:''))];
  const PT=prev?total(prev):null;
  return `<div class="tot"><span class="big">${T.s}</span><span class="of">out of ${T.n*3}${T.n<7?` <span class="mut">(${7-T.n} move${7-T.n>1?'s':''} still to do; the full check is out of 21)</span>`:''}</span></div>
    ${PT?`<p class="cmp">Last time (${esc(prev.d)}): <b>${PT.s}</b> out of ${PT.n*3}. ${T.s>PT.s&&T.n>=PT.n?'That\u2019s progress from your training.':'Every check gives your trainer a fresh starting point.'}</p>`:'<p class="cmp">This is your starting point. Your trainer builds from here, and a retake shows the change.</p>'}
    <table class="rt"><thead><tr><th scope="col">Move</th><th scope="col">Now</th><th scope="col">What it means</th>${prev?'<th scope="col">Then</th>':''}</tr></thead><tbody>${rows}</tbody></table>
    ${pains.length?`<div class="painlist"><b>Pain to talk about:</b> ${pains.map(esc).join(', ')}.${(r.p||[]).length?`<ul>${r.p.map(([id,w])=>`<li>${esc((MOVES.find(m=>m.id===id)||{}).title||id)}: ${esc(w)}</li>`).join('')}</ul>`:''}</div>`:''}`;
}
const KEY='bcf-movement-self-check';
const store=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
const nm=()=>$('#r-name').value.trim();
const enc=r=>'BCF1.'+btoa(unescape(encodeURIComponent(JSON.stringify(r)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=c=>{c=c.trim().replace(/^BCF1\./,'').replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(decodeURIComponent(escape(atob(c))))};
function textFor(r,name){const T=total(r),lines=[`Brolic City Fitness · Movement self-check${name?' · '+name:''} · ${r.d}`,`Total: ${T.s} out of ${T.n*3}${T.n<7?` (${7-T.n} not scored)`:''}`];
  TESTS.forEach(m=>{const a=r.t[m.id]||[null];lines.push(`${m.title}: ${a[0]==null?'not scored':a[0]+'/3'}${m.sides&&a[1]!=null&&a[2]!=null?` (R ${a[1]}, L ${a[2]}${a[1]!==a[2]?', sides differ':''})`:''}`)});
  const pc=CHECKS.filter(m=>(r.c[m.id]||[]).some(Boolean)).map(m=>m.title);if(pc.length)lines.push('Pain on: '+pc.join(', '));
  (r.p||[]).forEach(([id,w])=>lines.push(`Notes (${id}): ${w}`));lines.push('Result code: '+enc({...r,n:name}));return lines.join('\n')}
function show(){const r=snapshot(),name=nm(),list=(store()[name.toLowerCase()]||[]),prev=list.length?list[list.length-1]:null;
  $('#r-out').innerHTML=render(r,prev,name);$('#r-out').hidden=false;$('#r-acts').hidden=false;return r}
$('#r-show').onclick=()=>{show();$('#r-out').focus()};
$('#r-save').onclick=()=>{const name=nm(),msg=$('#r-msg');if(!name){msg.textContent='Add your first name to save on this phone.';$('#r-name').focus();return}
  const r=show(),all=store(),k=name.toLowerCase();(all[k]=all[k]||[]).push(r);try{localStorage.setItem(KEY,JSON.stringify(all));msg.textContent=`Saved on this phone for ${name}. Next time, type the same name to see then vs now.`}catch(e){msg.textContent='This phone wouldn\u2019t let the page save. Use Copy for my trainer instead.'}};
$('#r-copy').onclick=async()=>{const t=textFor(snapshot(),nm()),msg=$('#r-msg');try{await navigator.clipboard.writeText(t);msg.textContent='Copied. Paste it in a text or email to your trainer.'}
  catch(e){const ta=$('#r-copytext');ta.hidden=false;ta.value=t;ta.select();msg.textContent='Press and hold to copy this text.'}};
$('#p-go').onclick=()=>{const out=$('#p-out');try{const r=dec($('#p-code').value);out.innerHTML=`<p class="cmp"><b>${esc(r.n||'Patron')}</b>, ${esc(r.d||'')}</p>`+render(r,null,r.n)}catch(e){out.innerHTML='<p class="mut">That code didn\u2019t work. Check it was copied in full, starting with BCF1.</p>'}out.hidden=false};

/* ---------- angle reference ---------- */
$('#ref-body').innerHTML=TESTS.map(m=>`<tr><th scope="row" colspan="2">${esc(m.title)}</th></tr>`+m.picks.map(o=>{const f=m.build(o[2]);
  return `<tr><td>${esc(o[0])} <span class="mut">(${o[1]})</span></td><td>${m.read.map(r=>{const v=r[1](f,o[2]);return v==null?'':`${r[0]} ${r[2]?(+v).toFixed(1)+' '+r[2]:Math.round(v)+'\u00b0'}`}).filter(Boolean).join(' · ')}</td></tr>`}).join('')).join('');

window.__msc={STAGES,ST,show,frame:(id,x,i,side)=>{const S=STAGES[id],m=S.m;if(i!=null)S.target=m.check?m.hold:m.picks[i][2];if(side){S.side=side;paintSection(id)}S.setPlay(false);S.frame(x)},layer:(id,v)=>{STAGES[id].range.value=v;STAGES[id].setLayer(v)}};
})();
