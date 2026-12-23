{
const {D,GONE,ALL,$,N,esc,sum,pct,pl,ST,AREAS,inArea,RIVER,open,still,V}=PH;
const S={built:['Open','--built',p=>ST.indexOf(p.s)>=0&&ST.indexOf(p.s)<2,'open or partly open'],underway:['Under construction','--under',p=>p.s===ST[2],'under construction'],permitted:['Permitted','--permit',p=>p.s===ST[3],'permitted or financed'],proposed:['Proposed','--prop',p=>p.s===ST[4],'proposed'],gone:['Stalled','--gone',p=>!!p.why,'in plans that stalled, were dropped or show no activity'],all:['Everything','--built',p=>!p.why,'in the whole pipeline']};
const css=getComputedStyle(document.documentElement),hex=v=>css.getPropertyValue(v).trim();
const colour=p=>p.why?hex('--gone'):hex(['--built','--built','--under','--permit','--prop'][ST.indexOf(p.s)]);
let st='built',focus='',M=null,loading=0;
const inS=k=>ALL.filter(S[k][2]);
$('lever').innerHTML=Object.entries(S).map(([k,v])=>`<button type="button" data-s="${k}" class="${k==='gone'?'dk':''}" style="--c:var(${v[1]})"><b>${k==='all'?'':`<i style="background:var(${v[1]})"></i>`}${v[0]}</b><span>${N(sum(inS(k)))} units</span></button>`).join('');
$('lever').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.s)};
function card(){
  const l=inS(st),t=sum(l),el=$('card');el.classList.toggle('long',!!focus);
  if(focus){const a=l.filter(p=>p.area===focus).sort((x,y)=>y.u-x.u);
    el.innerHTML=`<h2>${esc(focus)}</h2><p>${a.length?`${N(sum(a))} units ${S[st][3]}, in ${pl(a.length,'project')}.`:focus==='Upper North'?'The search covered this area, but nothing there clearly met the 50-unit cutoff.':`Nothing ${S[st][3]} here.`}</p>${facts(focus)}<ol>${a.map(p=>`<li><button type="button" data-id="${p.id}"><span>${esc(p.short)}</span><b>${N(p.u)}</b></button></li>`).join('')}</ol><button type="button" id="back">Back to the whole city</button>`;
    $('back').onclick=()=>aim('');return}
  const g=[...AREAS,'Upper North'].map(a=>[a,sum(l.filter(p=>p.area===a))]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),r=pct(sum(l.filter(p=>RIVER.includes(p.area))),t);
  el.innerHTML=`<h2>${N(t)} units ${S[st][3]}</h2><p>${esc(g[0][0])} leads with ${pct(g[0][1],t)}%. Fishtown, Northern Liberties and South Kensington together hold ${r}%.${st==='gone'?' None of these units are in the totals.':''}</p><ol>${g.slice(0,6).map(x=>`<li><button type="button" data-a="${esc(x[0])}"><span>${esc(x[0])}</span><b>${N(x[1])}</b></button></li>`).join('')}</ol>`;
}
// Census change: a change is clear only when it is larger than its margin of error
const MS={pop:['Population','population'],hh:['Households','households'],inc:['Median income','median income']},C=[...AREAS,'Upper North'].filter(a=>CHANGE[a]);
const chg=(a,k)=>{const[x,y,m]=CHANGE[a][k],v=y/x-1;return{v,m,to:y,clear:Math.abs(v)>m&&CHANGE[a].unsure!==k}};
const pc=v=>(v<0?'−':'+')+Math.round(Math.abs(v)*100)+'%';
const facts=a=>CHANGE[a]?`<div class="chg"><h3>Change from 2015–19 to 2020–24</h3><ul>${Object.keys(MS).map(k=>{const c=chg(a,k);return`<li><span>${MS[k][0]}</span>${c.clear?`<b>${pc(c.v)}${k==='inc'?` <small>to $${N(c.to)}</small>`:''}</b>`:'<em>Unclear</em>'}</li>`}).join('')}</ul></div>`:'';
let gr='';
const top=k=>Math.max(...C.map(a=>chg(a,k)).filter(c=>c.clear).map(c=>Math.abs(c.v))),mixc=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const LO='#d9b3d3',HI='#7a2f78',FALL='#4d6fa8',FLAT='#b9b3a6',PLAIN='#cfa877';
const tint=a=>{if(!gr||!CHANGE[a])return PLAIN;const c=chg(a,gr);return!c.clear?FLAT:c.v<0?FALL:mixc(LO,HI,Math.sqrt(c.v/top(gr)))};
$('gset').innerHTML=[['','None'],...Object.entries(MS).map(([k,v])=>[k,v[0]])].map(([k,t])=>`<button type="button" data-g="${k}">${t}</button>`).join('');
function ground(k){gr=k;document.querySelectorAll('#gset button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===k));
  const l=k?C.map(a=>chg(a,k)):[],up=l.filter(c=>c.clear&&c.v>0).map(c=>c.v),kv=(c,t)=>`<span><i style="background:${c}"></i>${t}</span>`;
  $('gkey').hidden=!k;$('gkey').innerHTML=k?kv(mixc(LO,HI,Math.sqrt(Math.min(...up)/top(k))),`Up ${Math.round(Math.min(...up)*100)}%`)+kv(HI,`Up ${Math.round(Math.max(...up)*100)}%`)+(l.some(c=>c.clear&&c.v<0)?kv(FALL,'Down'):'')+kv(FLAT,'Unclear'):'';M?.paint()}
$('gset').onclick=e=>{const b=e.target.closest('button');if(b)ground(b.dataset.g)};
{const all=C.filter(a=>Object.keys(MS).every(k=>{const c=chg(a,k);return c.clear&&c.v>0})),un=chg('Upper North','inc'),rows=C.map(a=>({a,r:1000*sum(D.filter(p=>inArea(p,a)))/CHANGE[a].hh[1]})).sort((x,y)=>y.r-x.r),mx=rows[0].r;
$('cText').textContent=`Center City has the most new units, but its median income shows no clear change. Upper North has no projects of this size, and its income rose ${Math.round(un.v*100)}%. Population, households and income all clearly rose in only ${all.length} areas: ${all.slice(0,-1).join(', ')} and ${all.at(-1)}.`;
const cell=(a,k)=>{const c=chg(a,k),m=`<small>${c.clear?'':pc(c.v)+' '}±${Math.round(c.m*100)}</small>`;return`<td class="${c.clear?'':'un'}">${c.clear?`<b>${pc(c.v)}</b>`:'Unclear'}${m}</td>`};
$('cTab').tBodies[0].innerHTML=rows.map(x=>`<tr><th scope="row">${esc(x.a)}</th><td class="r"><i style="width:calc((100% - 48px)*${(x.r/mx).toFixed(3)})"></i><b>${N(x.r)}</b></td>${Object.keys(MS).map(k=>cell(x.a,k)).join('')}</tr>`).join('')}
$('card').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.id)open(b.dataset.id);else if(b?.dataset.a)aim(b.dataset.a)};
function go(k){st=k;document.querySelectorAll('#lever button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===k));card();M?.turn()}
function aim(a){focus=a;card();M?.aim(a)}
// Stage mix by neighborhood
const mix=AREAS.map(a=>{const l=D.filter(p=>inArea(p,a)),t=sum(l),v=[ST.slice(0,2),[ST[2]],[ST[3]],[ST[4]]].map(s=>sum(l.filter(p=>s.includes(p.s))));return{a,t,v,n:pct(v[2]+v[3],t)}}).sort((x,y)=>y.n-x.n||y.t-x.t),MC=['#0f6a73','var(--under)','var(--permit)','var(--prop)'];
$('skey').innerHTML=['Open or partly open','Under construction','Permitted or financed','Proposed'].map((t,i)=>`<span><i style="background:${MC[i]}"></i>${t}</span>`).join('');
$('mix').innerHTML=mix.map(m=>`<div class="row"><span>${esc(m.a)}</span><div class="t">${m.v.map((v,i)=>v?`<i title="${N(v)} units" style="width:${100*v/m.t}%;background:${MC[i]}"></i>`:'').join('')}</div><span>${m.n}% still to start</span></div>`).join('');
{const w=x=>D.filter(p=>x.includes(p.area)),q=x=>pct(sum(w(x).filter(p=>ST.indexOf(p.s)>2)),sum(w(x)));$('fText').textContent=`Only ${q(RIVER)}% of units in Fishtown, Northern Liberties and South Kensington have yet to start, against ${q(D.map(p=>p.area).filter(a=>!RIVER.includes(a)))}% everywhere else. A low share means the boom there is mostly built or being built.`}

const load=s=>new Promise((y,n)=>{const e=document.createElement('script');e.src=s;e.onload=y;e.onerror=n;document.head.append(e)});
async function boot(){
  if(M||loading)return;loading=1;
  try{await load('vendor/three.min.js');await load('vendor/OrbitControls.js');M=model();$('wait').hidden=true;M.turn(1)}
  catch(err){console.error(err);$('wait').textContent='The 3D model can’t run in this browser. The lists here show the same numbers.'}
}
function model(){
  const T=THREE;T.ColorManagement.legacyMode=false;const cv=$('cv'),box=$('stage3'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(2,devicePixelRatio));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,200);cam.up.set(0,0,1);
  sc.add(new T.HemisphereLight(0xffffff,0x8f7a5c,.72));const sun=new T.DirectionalLight(0xfff4e2,1.12);sun.position.set(-9,-7,15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:40});sun.shadow.bias=-.0006;sc.add(sun);
  const table=new T.Mesh(new T.CircleGeometry(60,48),new T.MeshLambertMaterial({color:0x1d5a61,transparent:true,opacity:1}));table.receiveShadow=true;table.position.z=-.01;sc.add(table);sc.fog=new T.Fog(0x123f44,24,46);
  const mats={},mat=c=>mats[c]??=new T.MeshLambertMaterial({color:c,transparent:c===hex('--prop'),opacity:c===hex('--prop')?.86:1});
  const G={},hits=[];
  for(const k in GEO){
    const o=GEO[k],g=new T.Group(),[cx,cy]=o.c;g.position.set(cx,cy,0);sc.add(g);
    const park=k==='Park',m=new T.MeshLambertMaterial({color:park?0x6d9468:tint(k)});
    for(const r of o.rings){const s=new T.Shape(r.map(([x,y])=>new T.Vector2(x-cx,y-cy))),e=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false}),m);e.receiveShadow=true;e.userData.area=park?'':k;g.add(e);if(!park)hits.push(e)}
    let md=9;o.pos.forEach((a,i)=>o.pos.slice(0,i).forEach(b=>md=Math.min(md,Math.hypot(a[1]-b[1],a[2]-b[2]))));
    const w=Math.max(.062,Math.min(.17,md*.62)),B=o.pos.map(([id,x,y])=>{const p=ALL.find(q=>q.id===id),h=.04+p.u*.0023,b=new T.Mesh(new T.BoxGeometry(w,w,h),mat(colour(p)));b.position.set(x-cx,y-cy,.09+h/2);b.castShadow=b.receiveShadow=true;b.userData.id=id;b.visible=false;g.add(b);hits.push(b);return{b,p,h}});
    G[k]={g,B,m,c:o.c,park,d:Math.hypot(cx+1.4,cy+1.9)};
  }
  const ctl=new T.OrbitControls(cam,cv);Object.assign(ctl,{enableZoom:false,enablePan:false,minPolarAngle:.25,maxPolarAngle:1.32,enableDamping:false});cv.style.touchAction='pan-y';
  const home=()=>({t:[-.5,-.45,0],d:box.clientWidth<600?20:16.6});
  const tg={t:new T.Vector3(),d:0},dir=new T.Vector3(.16,-.86,.72).normalize();
  let tw=null,fl=null,dirty=1,raf=0;
  const kick=()=>{dirty=1;if(!raf)raf=requestAnimationFrame(loop)};
  const setCam=()=>{const v=cam.position.clone().sub(ctl.target);if(v.length()<.01)v.copy(dir);v.setLength(tg.d);ctl.target.copy(tg.t);cam.position.copy(tg.t).add(v);ctl.update()};
  const fly=(t,d)=>{const a=tg.t.clone(),b=new T.Vector3(...t),x=tg.d;if(still()||!x){tg.t.copy(b);tg.d=d;setCam();return kick()}tw={s:performance.now(),f:q=>{tg.t.lerpVectors(a,b,q);tg.d=x+(d-x)*q;setCam()}};kick()};
  const show=k=>{for(const{b,p}of G[k].B)b.visible=!!S[st][2](p)};
  const tags=[...AREAS,'Upper North'].map(a=>{const b=document.createElement('button');b.type='button';b.textContent=a;b.tabIndex=-1;b.onclick=()=>aim(a);$('tags').append(b);return{a,b}});
  const ease=x=>x<.5?2*x*x:1-(-2*x+2)**2/2,v3=new T.Vector3();
  function label(){
    const W=box.clientWidth,H=box.clientHeight,l=inS(st),used=[];
    tags.map(t=>({...t,u:sum(l.filter(p=>p.area===t.a))})).sort((x,y)=>(y.a===focus)-(x.a===focus)||y.u-x.u).forEach(t=>{
      const c=GEO[t.a].c,ys=GEO[t.a].rings[0].map(r=>r[1]),w=t.a.length*7.6+16,at=y=>{v3.set(c[0],y,.1).project(cam);return[(v3.x+1)/2*W-w/2,(1-v3.y)/2*H]};
      let[x,y]=at(Math.min(...ys)*.75+c[1]*.25);const mid=at(c[1]);
      // An area cut off by the bottom edge keeps its label just inside the view
      if(y>H-36&&mid[1]<H-10){y=H-40;x=Math.min(mid[0],W-225-w)}
      const ok=t.u>0&&v3.z<1&&x>2&&x+w<W-2&&y>2&&y<H-(x+w>W-190?80:30)&&!used.some(q=>x<q[0]+q[2]&&x+w>q[0]&&y<q[1]+25&&y+25>q[1]);
      t.b.hidden=!ok;if(ok){used.push([x,y,w]);t.b.style.transform=`translate(${x}px,${y}px)`}});
  }
  function loop(){
    raf=0;const n=performance.now();let live=0;
    if(tw){const q=Math.min(1,(n-tw.s)/750);tw.f(ease(q));q<1?live=1:tw=null}
    if(fl){let left=0;for(const k in G){const o=G[k];if(o.park)continue;const q=Math.max(0,Math.min(1,(n-fl-o.d*75)/900));if(q<1)left=1;if(q>=.5&&!o.sw){show(k);o.sw=1}const e=ease(q);o.g.rotation.x=q>=1?0:(e<.5?e:e-1)*Math.PI}if(left)live=1;else fl=null}
    if(dirty||live){R.render(sc,cam);label();dirty=0}
    if(live)raf=requestAnimationFrame(loop);
  }
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!focus){const o=home();tg.t.set(...o.t);tg.d=o.d;setCam()}kick()};
  const rs=new ResizeObserver(size);rs.observe(box);size();ctl.addEventListener('change',kick);
  // Hover and select
  const ray=new T.Raycaster(),pt=new T.Vector2(),hit=e=>{const r=cv.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,cam);return ray.intersectObjects(hits.filter(h=>h.visible))[0]?.object.userData};
  let dn=null;cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];$('tip').hidden=true});
  cv.addEventListener('click',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const h=hit(e);if(!h)return;if(h.id!=null)open(h.id);else if(h.area)aim(h.area)});
  cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')return;const h=hit(e),t=$('tip');t.hidden=!h||(h.id==null&&!h.area);if(t.hidden)return;
    if(h.id!=null){const p=ALL.find(q=>q.id===h.id);t.innerHTML=`<b>${esc(p.short)}</b>${N(p.u)} units, ${esc(p.why?'stalled':p.s.toLowerCase())}`}else t.innerHTML=`<b>${esc(h.area)}</b>Select to look closer`;
    const r=box.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;t.style.left=Math.min(x+14,box.clientWidth-t.offsetWidth-4)+'px';t.style.top=(y>box.clientHeight-90?y-t.offsetHeight-10:y+16)+'px'});
  cv.addEventListener('pointerleave',()=>$('tip').hidden=true);
  const zoom=f=>fly(tg.t.toArray(),Math.max(2.4,Math.min(26,tg.d*f)));$('zin').onclick=()=>zoom(.72);$('zout').onclick=()=>zoom(1.38);$('zre').onclick=()=>aim('');
  return{paint(){for(const k in G)if(!G[k].park)G[k].m.color.set(tint(k));kick()},turn(now){if(now||still()){for(const k in G)show(k);kick();return}for(const k in G)G[k].sw=0;fl=performance.now();kick()},
    aim(a){if(!a){const o=home();return fly(o.t,o.d)}const r=GEO[a].rings[0],xs=GEO[a].pos.length?GEO[a].pos.map(p=>[p[1],p[2]]):r,mm=i=>[Math.min(...xs.map(p=>p[i])),Math.max(...xs.map(p=>p[i]))],x=mm(0),y=mm(1);fly([(x[0]+x[1])/2,(y[0]+y[1])/2,.15],Math.max(3,Math.hypot(x[1]-x[0],y[1]-y[0])*2.1+1.4))},G,cam};
}
ground('');
V.flip={show(a){if(S[a])st=a;focus='';go(st);boot().then(()=>M?.aim(''))}};
}
