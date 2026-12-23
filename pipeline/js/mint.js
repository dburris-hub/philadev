{
const {D,$,N,esc,sum,pct,pl,ST,AREAS,inArea,TESTS,areaOptions,open,V}=PH;
const PRE={all:['Count everything',[]],underway:['Unflagged and under way',['flag','work']],permit:['Has a building permit',['bp']],strict:['Every test',TESTS.map(t=>t.id)]};
let on=new Set(PRE.underway[1]),area='',built=0;
const cab=$('cabinet'),coins=new Map();
const METAL=['Struck copper','Half copper, half silver','Silver','Blank steel','Empty ring'];
$('metals').innerHTML=ST.map((s,i)=>`<div><span class="coin s${i}"></span><span>${s}</span></div>`).join('');
$('mPre').innerHTML=Object.entries(PRE).map(([k,v])=>`<button type="button" data-p="${k}">${v[0]}</button>`).join('');
$('tests').insertAdjacentHTML('beforeend',TESTS.map(t=>`<label class="test"><input type="checkbox" role="switch" id="t-${t.id}"><span>${t.t}<small>${t.d}</small></span><em></em></label>`).join(''));
areaOptions($('mArea'));
$('mPre').onclick=e=>{const b=e.target.closest('button');if(b){on=new Set(PRE[b.dataset.p][1]);draw()}};
$('tests').onchange=e=>{const i=e.target.id.slice(2);e.target.checked?on.add(i):on.delete(i);draw()};
$('mArea').onchange=e=>{area=e.target.value;draw()};
D.forEach(p=>{const b=document.createElement('button');b.type='button';b.className='coin s'+ST.indexOf(p.s);b.setAttribute('aria-label',`${p.n}, ${p.u} units, ${p.s}`);b.title=`${p.short}, ${N(p.u)} units`;b.onclick=e=>{e.stopPropagation();open(p.id)};coins.set(p.id,b);cab.append(b)});
// On small screens a tap near a coin picks the nearest one
cab.onclick=e=>{const r=cab.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let m=26,id=-1;for(const[i,q]of place){const d=Math.hypot(q.x-x,q.y-y)-q.r;if(d<m){m=d;id=i}}if(id>=0)open(id)};
let place=new Map();
function lay(list,y,W,k){ // rows of coins, largest first, each row centred
  const g=4,a=[...list].sort((p,q)=>q.u-p.u);let row=[],w=0;
  const put=()=>{if(!row.length)return;const h=2*k*Math.sqrt(row[0].u);let x=(W-w+g)/2;for(const p of row){const r=k*Math.sqrt(p.u);place.set(p.id,{x:x+r,y:y+h/2,r});x+=2*r+g}y+=h+g;row=[];w=0};
  for(const p of a){const s=2*k*Math.sqrt(p.u)+g;if(w+s>W-20)put();row.push(p);w+=s}put();return y;
}
function draw(){
  const act=TESTS.filter(t=>on.has(t.id)),pool=D.filter(p=>inArea(p,area)),fail=p=>act.find(t=>!t.f(p)),keep=pool.filter(p=>!fail(p));
  TESTS.forEach(t=>{$('t-'+t.id).checked=on.has(t.id);const n=pool.filter(p=>!t.f(p)).length;$('t-'+t.id).closest('label').querySelector('em').textContent=n?`${n} fail`:'All pass'});
  document.querySelectorAll('#mPre button').forEach(b=>{const s=PRE[b.dataset.p][1];b.setAttribute('aria-pressed',s.length===on.size&&s.every(x=>on.has(x)))});
  $('mBig').textContent=N(sum(keep));$('mSub').textContent=`of ${N(sum(pool))} units pass, in ${keep.length} of ${pl(pool.length,'project')}`;$('mBar').style.width=pct(sum(keep),sum(pool))+'%';
  const fl=pool.filter(p=>p.flag);$('mTotals').textContent=`${area||'Citywide'} with no tests: ${pl(pool.length,'project')} and ${N(sum(pool))} units, or ${pool.length-fl.length} and ${N(sum(pool)-sum(fl))} without flagged projects. A coin that fails several tests lands in the first drawer that catches it.`;
  const W=cab.clientWidth;if(W){
    const k=Math.max(1.22,Math.min(1.95,W/470)),dr=[];place=new Map();
    let y=0;const bin=(h,l)=>{dr.push([y,h]);y=lay(l,y+(W<480?62:44),W,k)+14};
    bin(keep.length?`<b>Passed</b>, ${pl(keep.length,'coin')}`:'<b>Nothing passed.</b> Switch off a test to bring coins back.',keep);
    for(const t of act){const l=pool.filter(p=>fail(p)===t);if(l.length)bin(`<b>Dropped: ${t.no}</b>, ${pl(l.length,'coin')}, ${N(sum(l))} units`,l)}
    cab.style.height=y+'px';cab.querySelectorAll('.dr').forEach(e=>e.remove());
    cab.insertAdjacentHTML('afterbegin',dr.map(([y,h])=>`<div class="dr" style="transform:translateY(${y}px)">${h}</div>`).join(''));
    const jump=!built;for(const[id,b]of coins){const q=place.get(id);b.hidden=!q;if(!q)continue;b.style.transition=jump?'none':'';b.style.transitionDelay=jump?'':(q.y>0?Math.min(260,q.x/W*260):0)+'ms';
      b.style.width=b.style.height=2*q.r+'px';b.style.fontSize=q.r*.64+'px';b.textContent=q.r>=14?D[id].u:'';b.style.transform=`translate(${q.x-q.r}px,${q.y-q.r}px)`}
    built=1;
  }
  const A=AREAS.map(a=>{const l=D.filter(p=>inArea(p,a));return[a,sum(l),sum(l.filter(p=>!fail(p)))]}).sort((a,b)=>b[2]-a[2]||b[1]-a[1]),m=Math.max(...A.map(a=>a[1]));
  $('mAreas').innerHTML=A.map(([a,t,k])=>`<div class="row"><span>${esc(a)}</span><div class="t"><i style="width:${100*t/m}%"><i style="width:${100*k/t}%"></i></i></div><span>${N(k)} of ${N(t)}, ${pct(k,t)}%</span></div>`).join('');
}
let rw=0;const ro=new ResizeObserver(()=>{if(cab.clientWidth&&cab.clientWidth!==rw){rw=cab.clientWidth;built=0;draw()}});ro.observe(cab);
V.mint={show(a){if(PRE[a])on=new Set(PRE[a][1]);draw()}};
}
