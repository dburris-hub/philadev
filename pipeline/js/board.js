{
const {D,GONE,$,N,esc,sum,pct,pl,ST,inArea,areaOptions,open,still,V}=PH;
const way=p=>ST.indexOf(p.s)>1,SAY={0:'OPEN',1:'PART OPEN',2:'UNDER WAY',3:'PERMITTED',4:'PROPOSED'};
const stat=p=>p.why?'INACTIVE':SAY[ST.indexOf(p.s)];
function date(p){ // short form of the sheet's completion note
  if(p.why)return'NO DATE';if(p.year)return'DONE '+p.year;if(!p.exp)return'NO DATE';
  const w=p.when;if(/Late 2027 or early 2028/.test(w))return'EARLY 2028';
  const m=w.match(/(Early|Mid|Late|End|Spring|Summer|Fall|Winter|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)/i);return((m?m[1].toUpperCase()+' ':'')+p.exp);
}
const Q={
 nodate:['What has no finish date?',p=>way(p)&&!p.exp,(l,u)=>`${pl(l,'project')} on the way with no finish date: ${u} units`],
 2027:['What is due in 2027?',p=>p.exp===2027,(l,u)=>`${pl(l,'project')} expected in 2027: ${u} units`],
 2028:['What is due in 2028?',p=>p.exp===2028,(l,u)=>`${pl(l,'project')} expected in 2028: ${u} units`],
 done2026:['What finished in 2026?',p=>p.year===2026,(l,u)=>`${pl(l,'project')} finished in 2026: ${u} units`],
 part:['What is partly open?',p=>p.s===ST[1],(l,u)=>`${pl(l,'project')} partly open: ${u} units in all`],
 big:['What is biggest?',p=>p.u>=300,(l,u)=>`${pl(l,'project')} of 300 or more units: ${u} units`],
 conv:['What is being converted?',p=>p.conv,(l,u)=>`${pl(l,'conversion')}: ${u} units`],
 flag:['What is flagged?',p=>!!p.flag,(l,u)=>`${pl(l,'flagged project')}: ${u} units`],
 gone:['What has stalled?',p=>!!p.why,(l,u)=>`${pl(l,'plan')} stalled, dropped or inactive, not in any total: ${u} units`],
 all:['Show everything',()=>1,(l,u)=>`${pl(l,'project')}: ${u} units`],
 2026:['Due in 2026',p=>p.exp===2026,(l,u)=>`${pl(l,'project')} expected by the end of 2026: ${u} units`],
 2029:['Due in 2029',p=>p.exp===2029,(l,u)=>`${pl(l,'project')} expected in 2029: ${u} units`],
 done2024:['Finished in 2024',p=>p.year===2024,(l,u)=>`${pl(l,'project')} finished in 2024: ${u} units`],
 done2025:['Finished in 2025',p=>p.year===2025,(l,u)=>`${pl(l,'project')} finished in 2025: ${u} units`]};
const SHOW=['nodate','2027','2028','done2026','part','big','conv','flag','gone','all'];
let q='nodate',pg=0,list=[],mode='',rows=[],timer=0,snd=null;
$('asks').innerHTML=SHOW.map(k=>`<button type="button" data-q="${k}">${Q[k][0]}</button>`).join('');
areaOptions($('bArea'));
const ask=k=>{q=k;pg=0;draw()};
$('asks').onclick=e=>{const b=e.target.closest('button');if(b)ask(b.dataset.q)};
$('bFind').oninput=()=>{if($('bFind').value&&q!=='gone')q='all';pg=0;draw()};
$('bArea').onchange=$('bSort').onchange=()=>{pg=0;draw()};
$('prev').onclick=()=>{pg--;draw()};$('next').onclick=()=>{pg++;draw()};
$('snd').onclick=()=>{snd=snd?null:new(window.AudioContext||webkitAudioContext)();$('snd').textContent=snd?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',!!snd);if(snd)draw(1)};
function clack(v){if(!snd)return;const n=snd.sampleRate*.02|0,b=snd.createBuffer(1,n,snd.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**4;const s=snd.createBufferSource(),f=snd.createBiquadFilter(),g=snd.createGain();f.type='bandpass';f.frequency.value=1500+Math.random()*1400;g.gain.value=v;s.buffer=b;s.connect(f).connect(g).connect(snd.destination);s.start()}
// Column sets: [heading, characters, value]
const C={d:['Finish',11,date],p:['Project',26,p=>p.short.replace(/ \(.*$/,'')],a:['Neighborhood',18,p=>p.area],u:['Units',5,p=>String(p.u).padStart(4)],s:['Status',9,stat]};
const M={wide:[['d','p','a','u','s']],mid:[['d','p','u','s']],slim:[['p','u'],['d','s']]};
const SEQ=' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function make(){
  const W=$('flaps').clientWidth-24,m=W>980?'wide':W>560?'mid':'slim';if(!W)return false;
  const L=M[m],gaps=Math.max(...L.map(l=>l.length-1)),ch=Math.max(...L.map(l=>l.reduce((t,k)=>t+C[k][1],0))),n=m==='slim'?7:10;
  $('flaps').style.setProperty('--c',Math.min(19,Math.floor((W-gaps*8)/ch*10)/10)+'px');
  if(m===mode)return true;mode=m;
  const grp=(k,h)=>`<span class="fg ${k==='d'?'dt':''}" data-k="${k}" ${h?`style="width:calc(var(--c)*${C[k][1]})"`:''}>${h?C[k][0]:'<span class="fc"> </span>'.repeat(C[k][1])}</span>`;
  const line=h=>L.map((l,i)=>`<span style="display:flex;justify-content:space-between;width:100%">${l.map(k=>grp(k,h)).join('')}</span>`).join('');
  $('flaps').innerHTML=(m==='slim'?'':`<div class="fr hd" aria-hidden="true">${line(1)}</div>`)+Array.from({length:n},()=>`<button type="button" class="fr">${line(0)}</button>`).join('');
  rows=[...$('flaps').querySelectorAll('button.fr')].map(b=>({b,g:[...b.querySelectorAll('.fg')].map(g=>({k:g.dataset.k,g,c:[...g.children].map(e=>({e,t:' ',v:' '}))}))}));
  rows.forEach((r,i)=>r.b.onclick=()=>{const p=list[pg*rows.length+i];if(p)open(p.id)});
  return true;
}
function tick(){
  let live=0,hit=0;
  for(const r of rows)for(const g of r.g)for(const c of g.c)if(c.n>0){c.n--;live++;c.v=c.n?SEQ[(SEQ.indexOf(c.t)-c.n+SEQ.length*4)%SEQ.length]:c.t;c.e.textContent=c.v;hit++}
  if(hit)for(let i=0;i<Math.min(4,1+hit/90);i++)clack(.10);
  if(!live){clearInterval(timer);timer=0}
}
function draw(again){
  if(!make())return;
  const f=$('bFind').value.trim().toLowerCase(),a=$('bArea').value,o=$('bSort').value,pool=q==='gone'?GONE:D;
  list=pool.filter(p=>Q[q][1](p)&&inArea(p,a)&&(!f||[p.n,p.dev,p.area,p.type].join(' ').toLowerCase().includes(f)));
  const key=p=>p.year||p.exp||9999;list.sort({u:(x,y)=>y.u-x.u,d:(x,y)=>key(x)-key(y)||y.u-x.u,n:(x,y)=>x.n.localeCompare(y.n,'en',{numeric:true}),a:(x,y)=>x.area.localeCompare(y.area)||y.u-x.u}[o]);
  const n=rows.length,P=Math.max(1,Math.ceil(list.length/n));pg=Math.max(0,Math.min(pg,P-1));
  document.querySelectorAll('#asks button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===q));
  {const b=$('asks').querySelector('[aria-pressed=true]'),x=$('asks');if(b&&x.scrollWidth>x.clientWidth)x.scrollLeft=b.offsetLeft-x.offsetLeft-16}
  $('bSay').textContent=list.length?Q[q][2](list.length,N(sum(list)))+(a?` in ${a}`:'')+(f?`, matching “${$('bFind').value.trim()}”`:''):'No projects match. Clear the search or choose all of Philadelphia.';
  $('prev').disabled=pg<1;$('next').disabled=pg>=P-1;$('pos').textContent=list.length?`${pg*n+1} to ${Math.min(list.length,pg*n+n)} of ${list.length}`:'';
  const calm=still();
  rows.forEach((r,i)=>{const p=list[pg*n+i];r.b.classList.toggle('off',!p&&calm);r.b.disabled=!p;
    r.b.setAttribute('aria-label',p?`${p.n}, ${p.area}, ${p.u} units, ${stat(p).toLowerCase()}, ${date(p).toLowerCase()}`:'Empty row');
    for(const g of r.g){let s=p?C[g.k][2](p):'';if(s.length>C[g.k][1]){s=s.slice(0,C[g.k][1]);const z=s.lastIndexOf(' ');if(z>10&&g.k==='p')s=s.slice(0,z).replace(/ (on|at|of|in|and)$/i,'')}s=s.toUpperCase().replace(/[,.]+$/,'').padEnd(C[g.k][1]);
      g.g.classList.toggle('nd',g.k==='d'&&/NO DATE/.test(s));
      g.c.forEach((c,j)=>{const t=s[j];if(t!==c.t||again===1){c.t=t;c.n=calm?1:3+i+(Math.random()*7|0)}})}});
  if(!timer)timer=setInterval(tick,46);
}
// Units by year
const Y=[['done2024','Finished 2024',''],['done2025','Finished 2025',''],['done2026','Finished 2026',''],['part','Partly open',''],['2026','Due 2026','exp'],['2027','Due 2027','exp'],['2028','Due 2028','exp'],['2029','Due 2029','exp'],['nodate','No date','nd']].map(([k,t,c])=>[k,t,c,sum(D.filter(Q[k][1]))]);
const mx=Math.max(...Y.map(y=>y[3])),nd=Y.at(-1)[3],due=Y.filter(y=>y[2]==='exp').reduce((t,y)=>t+y[3],0);
$('years').style.setProperty('--n',Y.length);
$('yHead').textContent=`${N(nd)} units are on the way with no date`;
$('yText').textContent=`Only ${N(due)} units still to come have an expected finish date. Select a bar to put its projects on the board.`;
$('years').innerHTML=Y.map(([k,t,c,u])=>`<button type="button" class="${c}" data-q="${k}"><b>${N(u)}</b><i style="height:${Math.max(3,190*u/mx)}px;--w:${Math.max(1,100*u/mx)}%"></i><span>${t}</span></button>`).join('');
const ear=D.filter(p=>p.year&&p.year<2024);
$('yNote').textContent=`Each project counts in full in one bar, flagged projects included.${ear.length?` ${ear.map(p=>`${p.short} (${N(p.u)} units), which opened in ${p.year},`).join(' and ')} has no bar.`:''}  For some projects the finish year is read from permits or leasing notes.`;
$('years').onclick=e=>{const b=e.target.closest('button');if(b){$('bFind').value='';$('bArea').value='';ask(b.dataset.q);$('v-board').querySelector('.frame').scrollIntoView({behavior:still()?'auto':'smooth',block:'start'})}};
let bw=0;const rb=new ResizeObserver(()=>{const w=$('flaps').clientWidth;if(w&&w!==bw){bw=w;const m=mode;make();if(m!==mode)draw()}});rb.observe($('flaps'));
V.board={show(a){if(Q[a]){q=a;pg=0;$('bFind').value='';$('bArea').value=''}draw()}};
}
