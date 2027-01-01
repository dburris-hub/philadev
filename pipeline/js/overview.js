{
const {D,GONE,$,N,esc,sum,pct,pl,ST,RIVER,TESTS,V}=PH,U=sum(D),of=s=>D.filter(p=>p.s===s);
const real=D.filter(p=>ST.indexOf(p.s)<3),way=D.filter(p=>ST.indexOf(p.s)>1),nod=way.filter(p=>!p.exp),perm=of(ST[3]),nobp=perm.filter(p=>!p.bp),prop=of(ST[4]),pf=prop.filter(p=>p.flag);
$('hPct').textContent=pct(sum(real),U)+'%';
$('hText').textContent=`That is ${N(sum(real))} of ${N(U)} units. The rest is still a permit or a proposal. The list covers ${pl(D.length,'project')} of 50 or more units since January 2024.`;
$('stages').innerHTML=ST.map((s,i)=>`<div class="${i<3?'solid':''}"><span>${s}</span><i style="width:${100*sum(of(s))/sum(of(ST[0]))}%"></i><b>${N(sum(of(s)))}</b></div>`).join('');
// The card stack: the boom first, then two findings worked out from the list
{const B=BOOM,top=Math.max(...B.done.map(d=>d[1])),y=Object.fromEntries(B.done),bar=(t,v,c)=>`<div class="${c}"><b>${N(v)}</b><i style="height:calc((100% - 58px)*${(v/top).toFixed(4)})"></i><span>${t}</span></div>`;
$('aText').textContent=`It finished ${N(y[2026])} by December 22, down from ${N(y[2025])} the year before. Far fewer are lined up behind them: permits fell from ${N(B.permits[2021])} homes in 2021 to ${N(B.permits[2025])} in 2025.`;
$('boom').innerHTML=B.done.map(d=>bar(d[0],d[1],d[0]===2026?'now':'')).join('')+B.est.map(d=>bar(d[0],d[1],'est')).join('');
$('aNote').textContent=`New homes finished each year, in new buildings of every size. Conversions are not included, and the rest of this site covers projects of 50 or more units. 2026 is to December 22. Dashed bars are estimates: ${B.est.map(d=>`${N(d[2])} to ${N(d[3])} in ${d[0]}`).join(', ')}.`;
const hh=a=>CHANGE[a].hh[1],rate=a=>100*sum(D.filter(p=>PH.inArea(p,a)))/hh(a),R=PH.AREAS.map(a=>[a,rate(a)]).sort((p,q)=>q[1]-p[1]),city=100*U/CHANGE.Citywide.hh[1],r=Math.round;
$('bHead').textContent=`${R[0][0]} has ${r(R[0][1])} new homes built or planned for every 100 households`;
$('bText').textContent=`${R[1][0]} is close behind with ${r(R[1][1])}. Across the whole city, the figure is ${r(city)}.`;
$('dense').innerHTML=[...R.slice(0,5),['Citywide',city]].map((x,i)=>`<div class="${i<2?'hot':''}"><span>${esc(x[0])}</span><i style="width:${(100*x[1]/R[0][1]).toFixed(1)}%"></i><b>${r(x[1])}</b></div>`).join('');
const cc=D.filter(p=>p.area==='Center City'),cv=sum(cc.filter(p=>p.conv)),t=sum(cc),q=pct(cv,t);
$('cHead').textContent=`${q}% of Center City’s new and planned homes are conversions`;
$('cSay').textContent=`The list includes offices, a hospital and floors of a department store. Across the whole city, conversions are ${pct(sum(D.filter(p=>p.conv)),U)}% of new units.`;
$('reuse').innerHTML=`<div style="flex:${cv}"><b>${N(cv)}</b>in conversions</div><div style="flex:${t-cv}"><b>${N(t-cv)}</b>in new construction</div>`;
// Turning: the front card tips away and goes to the back of the stack
const K=[...$('deck').children],n=K.length;let at=0,busy=0;
const lay=()=>{K.forEach((c,i)=>{const d=(i-at+n)%n;c.style.setProperty('--d',d);c.style.zIndex=n-d;c.querySelector('.face').inert=d>0;c.querySelector('.tab').tabIndex=d?0:-1;c.classList.toggle('front',!d)});$('dPos').textContent=`Card ${at+1} of ${n}`;$('dPrev').disabled=!at;$('dNext').textContent=at===n-1?'Back to the first':'Next card'};
const to=async i=>{if(busy||i===at)return;const a=K[at],calm=PH.still(),fwd=i>at||i===0;busy=1;
  if(!calm&&fwd)await a.animate([{transform:'none',opacity:1},{transform:'translateY(36px) rotateX(-58deg)',opacity:0}],{duration:300,easing:'ease-in'}).finished;
  at=i;lay();if(!calm&&!fwd)await K[at].animate([{transform:'translateY(36px) rotateX(-58deg)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'ease-out'}).finished;busy=0};
$('dNext').onclick=()=>to((at+1)%n);$('dPrev').onclick=()=>to(Math.max(0,at-1));
K.forEach((c,i)=>c.querySelector('.tab').onclick=()=>to(i));
let sx=null;$('deck').addEventListener('touchstart',e=>{sx=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});
$('deck').addEventListener('touchend',e=>{if(!sx)return;const x=e.changedTouches[0].clientX-sx[0],v=e.changedTouches[0].clientY-sx[1];sx=null;if(Math.abs(x)>50&&Math.abs(x)>2*Math.abs(v))to(x<0?(at+1)%n:Math.max(0,at-1))});
lay()}
// Door pictures, all drawn from real projects
const big=[...D].sort((a,b)=>b.u-a.u),pick=[2,1,4,0,3,6,9,10,5,15,25,40].map(i=>big[i]);
const at=[[4,8,1.5],[33,-9,1.3],[62,16,1.45],[12,52,1.35],[43,44,1.6],[78,58,1.3],[90,2,1.2],[-7,70,1.2],[66,78,1.1],[30,84,1],[88,36,.9],[26,36,.8]];
$('artMint').innerHTML=pick.map((p,i)=>{const r=Math.sqrt(p.u)*2.35*at[i][2]*.98;return`<span class="coin s${ST.indexOf(p.s)}" style="left:${at[i][0]}%;top:${at[i][1]}%;width:${r*2}px;height:${r*2}px;font-size:${r*.6}px">${p.u}</span>`}).join('');
$('artBoard').innerHTML=['EARLY 2029','  SPRING 2028','NO DATE','NO DATE','NO DATE'].map(t=>`<div class="${t==='NO DATE'?'fg nd':'fg'}" style="font-stretch:75%;font-weight:600;--c:21px">${t.trim().padEnd(11).split('').map(c=>`<span class="fc">${c}</span>`).join('')}</div>`).join('');
// Flat projection of the same shapes the model uses
const iso=(x,y,z=0)=>[x*44+y*13+215,-y*27+x*7-z*52+130].map(v=>v.toFixed(1)).join(' ');
const col={0:['#f6f2e8','#cfc8b6','#aba48f'],2:['#e8a92c','#bd851a','#94660d'],3:['#dd5a2f','#ae401b','#82300f'],4:['#8fd0d8','#68adb6','#4a8b94']};
let g='';for(const k in GEO)for(const r of GEO[k].rings)g+=`<path d="M${r.map(([x,y])=>iso(x,y)).join('L')}Z" fill="${k==='Park'?'#6f9a6b':'#d9b88a'}" stroke="#1b5a61" stroke-width="1.2"/>`;
const bl=[];for(const k in GEO)for(const[id,x,y]of GEO[k].pos)if(id<1000)bl.push([PH.D[id],x,y]);
bl.sort((a,b)=>b[2]-a[2]||a[1]-b[1]);const w=.075;
for(const[p,x,y]of bl){const i=ST.indexOf(p.s),c=col[i===1?0:i],h=p.u*.0024,q=(a,b,z)=>iso(x+a*w,y+b*w,z);
 g+=`<path d="M${q(-1,-1,0)}L${q(1,-1,0)}L${q(1,-1,h)}L${q(-1,-1,h)}Z" fill="${c[1]}"/><path d="M${q(1,-1,0)}L${q(1,1,0)}L${q(1,1,h)}L${q(1,-1,h)}Z" fill="${c[2]}"/><path d="M${q(-1,-1,h)}L${q(1,-1,h)}L${q(1,1,h)}L${q(-1,1,h)}Z" fill="${c[0]}"/>`}
$('artFlip').innerHTML=`<svg viewBox="20 0 380 270" preserveAspectRatio="xMidYMid slice">${g}</svg>`;
// Findings
const riv=D.filter(p=>RIVER.includes(p.area)),share=a=>{const l=D.filter(p=>a.includes(p.area));return pct(sum(l.filter(p=>ST.indexOf(p.s)>2)),sum(l))};
const cc=D.filter(p=>p.area==='Center City'),cv=cc.filter(p=>p.conv),yr=y=>D.filter(p=>p.year===y),b3=D.filter(p=>p.u>=300);
const F=[
 [N(sum(nobp)),`units are called permitted or financed but show no confirmed building permit. That is ${pct(sum(nobp),sum(perm))}% of the group.`,'mint-permit','Test it in the Mint'],
 [pct(sum(pf),sum(prop))+'%',`of proposed units sit in ${pl(pf.length,'flagged project')}. One needs a zoning change for 807 units, and one replaces about 500 older homes.`,'board-flag','See the flagged projects'],
 [`${nod.length} of ${way.length}`,`projects not yet open have no finish date in the sources. They hold ${N(sum(nod))} units.`,'board-nodate','See them on the Big Board'],
 [N(sum(yr(2026))),`units finished in 2026, down from ${N(sum(yr(2025)))} in 2025. Each project counts in full in its finish year, which for some is read from permits or leasing notes.`,'board-done2026','See what finished in 2026'],
 [share(RIVER)+'%',`of units in Fishtown, Northern Liberties and South Kensington have yet to start. The share is ${share(['Northwest'])}% in the Northwest and ${share(['South Philadelphia'])}% in South Philadelphia.`,'flip-proposed','Turn over the city'],
 [pct(sum(cv),sum(cc))+'%',`of Center City’s units are conversions of offices, hospitals and other buildings, not new construction.`,'board-conv','See the conversions'],
 [b3.length,`projects of 300 or more units hold ${pct(sum(b3),U)}% of the total, so a few decisions move the whole market.`,'board-big','See the biggest'],
 [N(sum(GONE)),`units were planned in ${pl(GONE.length,'project')} that stalled, were dropped or show no activity. They are not in any total here.`,'flip-gone','See what stalled']];
$('finds').innerHTML=F.map(f=>`<div class="find"><b>${f[0]}</b><div><p>${f[1]}</p><a href="#${f[2]}">${f[3]}</a></div></div>`).join('');
const no=k=>D.filter(p=>!p[k]).length,one=D.filter(p=>p.conf==='One source');
$('gaps').textContent=`Some facts could not be found: affordable units for ${no('aff')} projects and the bedroom mix for ${no('beds')}. ${one.length} projects, with ${N(sum(one))} units, rest on one source. For ${D.filter(p=>p.open).length} projects the unit count is still in question.`;
V.overview={show(){}};
}
