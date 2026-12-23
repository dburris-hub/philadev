// Shared pieces: data helpers, the tests, the project record and the view switcher.
window.PH=(()=>{
const D=PHL.projects,GONE=PHL.gone,ALL=[...D,...GONE];
const $=i=>document.getElementById(i),N=n=>Math.round(n).toLocaleString('en-US');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sum=a=>a.reduce((t,p)=>t+p.u,0),pct=(a,b)=>b?Math.round(100*a/b):0,pl=(n,w)=>N(n)+' '+w+(n===1?'':'s');
const ST=['Completed','Partly open','Under construction','Permitted or financed','Proposed'];
const STC=['var(--built)','var(--built)','var(--under)','var(--permit)','var(--prop)'];
const AREAS=[...new Set(D.flatMap(p=>[p.area,p.area2]).filter(Boolean))].sort();
const inArea=(p,a)=>!a||p.area===a||p.area2===a;
const RIVER=['Fishtown','Northern Liberties','South Kensington'];
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// The tests used by the Mint and shown on every record.
const TESTS=[
 {id:'flag',no:'flagged',t:'Not flagged',d:'No zoning change needed, uncertain sale or other warning',f:p=>!p.flag},
 {id:'bp',no:'no building permit on file',t:'Building permit or further along',d:'A building permit is on file, or work has begun',f:p=>p.bp},
 {id:'work',no:'work has not started',t:'Under construction or open',d:'Leaves out permits and proposals',f:p=>ST.indexOf(p.s)<3},
 {id:'open',no:'not open yet',t:'At least partly open',d:'Some homes are finished',f:p=>ST.indexOf(p.s)<2},
 {id:'date',no:'no finish date',t:'Finish date known',d:'Finished, or has an expected date',f:p=>!!(p.year||p.exp)},
 {id:'count',no:'unit count in question',t:'Unit count settled',d:'Notes leave no question about the number of units',f:p=>!p.open},
 {id:'src',no:'only one source',t:'More than one source',d:'Leaves out projects that rest on one source',f:p=>p.conf!=='One source'}];
const areaOptions=el=>{el.innerHTML='<option value="">All of Philadelphia</option>'+AREAS.map(a=>`<option>${esc(a)}</option>`).join('')};

// Project record
const mark=ok=>ok?'<svg viewBox="0 0 18 18" role="img" aria-label="Yes"><circle cx="9" cy="9" r="9" fill="#1559a6"/><path d="M5 9.4l2.8 2.8L13 6.6" fill="none" stroke="#fff" stroke-width="2"/></svg>':'<svg viewBox="0 0 18 18" role="img" aria-label="No"><circle cx="9" cy="9" r="8" fill="none" stroke="#5b666d" stroke-width="2"/><path d="M6 6l6 6M12 6l-6 6" stroke="#5b666d" stroke-width="2"/></svg>';
const row=(k,v)=>`<dt>${k}</dt>${v?`<dd>${esc(v)}</dd>`:'<dd class="no">Not found</dd>'}`;
const src=p=>p.src.map(([l,u])=>/^https?:/.test(u||'')?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`:esc(l)).join('; ');
function open(id){
  const p=ALL.find(x=>x.id===+id);if(!p)return;
  $('dBody').innerHTML=p.why?`<h2 id="dName">${esc(p.n)}</h2><p class="big"><b>${N(p.u)}</b> units planned</p><p class="flagged">Not in the count</p><dl>${row('Why',p.why)}${row('Neighborhood',p.area+' (placed by address)')}${row('Sources',p.srcText)}</dl>`:
  `<h2 id="dName">${esc(p.n)}</h2><p class="big"><b>${N(p.u)}</b> units <span>${esc(p.s)}</span></p>`+(p.flag?`<p class="flagged">Flagged: ${esc(p.flag)}</p>`:'')+
  `<dl>${row('Neighborhood',p.area+(p.area2?', on the border with '+p.area2:''))}${row('Completion',p.when)}${row('Developer',p.dev)}${row('Type',p.type)}${row('Bedrooms',p.beds)}${row('Affordable units',p.aff)}${row('Permit activity',p.permit)}<dt>Still to check</dt><dd>${esc(p.q||'Nothing noted')}</dd><dt>Sources</dt><dd>${src(p)}</dd></dl>
  <div><h3>The Mint’s tests</h3><ul class="evi">${TESTS.map(t=>`<li>${mark(t.f(p))}${t.t}</li>`).join('')}</ul></div><p class="fine" style="margin:0">Permit dates are from 2026 unless a year is given.</p>`;
  $('dlg').showModal();$('dlg').scrollTop=0;
}
$('dClose').onclick=()=>$('dlg').close();
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});

// Views live at #overview, #mint, #board and #flip. A preset may follow a hyphen, as in #board-2028.
const V={},T={overview:'Philadelphia Housing Pipeline',mint:'The Mint, Philadelphia Housing Pipeline',board:'The Big Board, Philadelphia Housing Pipeline',flip:'Flip City, Philadelphia Housing Pipeline'};
let cur='';
function route(){
  const h=location.hash.slice(1),[v,...r]=h.split('-'),view=T[v]?v:'overview',moved=view!==cur;
  if(h==='main')return;
  cur=view;document.body.dataset.view=view;document.title=T[view];
  for(const k in T)$('v-'+k).hidden=k!==view;
  document.querySelectorAll('.bar nav a').forEach(a=>a.dataset.v===view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  V[view]?.show(r.join('-'));
  if(h==='counting')$('counting').scrollIntoView();else if(moved||r.length)scrollTo(0,0);
}
function start(){
  const F=D.filter(p=>p.flag);
  $('ftot').textContent=`${pl(D.length,'project')} and ${N(sum(D))} units, or ${N(D.length-F.length)} and ${N(sum(D)-sum(F))} without flagged projects.`;
  $('fdate').textContent=PHL.asOf;
  addEventListener('hashchange',route);route();
}
return{D,GONE,ALL,$,N,esc,sum,pct,pl,ST,STC,AREAS,inArea,RIVER,still,TESTS,areaOptions,open,V,start};
})();
