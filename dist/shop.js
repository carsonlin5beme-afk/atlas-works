import {extras} from './extra-tools.js'
import {fresh,side,useSide} from './cart-plan.js'
import {icon} from './icons.js'
import {cue,setupDeck} from './experience.js'
import {revisions} from './preferences.js'
import {equipment,active,load,key,cost,clean,defaults,modelDay,totals,station,hour,sources} from './works-data.js'
import {initial,ids,movable,special,shape,fit,level,tierLimits,address,arrange,envelope,allocations,catalogJobs as jobs,validate,parsePlan,toggle,clamp,quarter,layout} from './shop-data.js'
import {analyze,improve,place} from './routes.js'
import {drawing,locator,powerGraph,flowColors,flowNames} from './drawing.js'
import {createView} from './walk.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],panel=$('#panel'),modal=$('#modal'),stage=$('#stage'),paper=$('#drawing'),canvas=$('#render')
const small=matchMedia('(max-width:800px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const tags={layout:'Layout',storage:'Storage',flow:'Flow',materials:'Make',power:'Power'}
const price=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const cash=n=>price.format(n),num=(n,d=1)=>Number(n.toFixed(d)),esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ico=(x,n=16)=>icon(x,n),btn=(action,t,cls='',args='')=>'<button data-a="'+action+'" class="'+cls+'" '+args+'>'+t+'</button>',press=(b)=>'aria-pressed="'+!!b+'"'
const tool=(a,k,title,extra='')=>btn(a,ico(k,18),'','title="'+title+'" aria-label="'+title+'" '+extra)
const link=(href,t,cls='textlink')=>'<a class="'+cls+'" href="'+href+'">'+t+ico('chev',14)+'</a>'
const title=t=>'<h3>'+t+'</h3>',text=x=>'<p class="sub">'+x+'</p>',head=(h,k)=>'<div class="over">'+k+'</div><h2>'+h+'</h2>',split=(a,b)=>'<div class="split">'+a+b+'</div>'
const section=(t,html)=>'<section class="block">'+(t?title(t):'')+html+'</section>',note=(t,w=false)=>'<div class="callout'+(w?' alert':'')+'">'+t+'</div>',fields=(...els)=>'<div class="fields">'+els.join('')+'</div>'
const field=(label,k,v,min,max,step=1)=>'<label>'+label+'<input type="number" inputmode="decimal" data-v="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" required value="'+v+'"></label>'
const pick=(label,k,v,opts)=>'<label>'+label+'<select data-v="'+k+'">'+opts.map(a=>{const [val,t]=Array.isArray(a)?a:[a,a];return '<option value="'+val+'" '+(val===v?'selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select></label>'
const row=(x,y)=>'<div class="datum"><span>'+x+'</span><b>'+y+'</b></div>'
const PKEY='atlas-factory-6',SKEY='atlas-workshop-v4'
const version=revisions(SKEY,PKEY)
let s=initial(),p=defaults(),saveOK=true
try{
 const stored=localStorage.getItem(SKEY)
 if(stored)s=validate(JSON.parse(stored))
}catch{saveOK=false}
try{
 p=clean(JSON.parse(localStorage.getItem(PKEY)))
}catch{saveOK=false}
let sel='stock',bin=8,tab='layout',mode='iso',labels=true,a,day,byTool,budget,geoKey,powerKey,proposal=null,t=12,loadID='mill',clock=0,timer,proposalMode,walkStep=-1
const past=[],future=[]
const name=id=>({entry:'Entrance',cell:'Steel bay',site:'Site & utilities'})[id]||station(p,id).title
const brief=id=>({entry:'Entrance',cell:'Steel bay',site:'Site'})[id]||station(p,id).label
const moods={day:'Daylight',dusk:'Golden hour',night:'Evening'}
const lightIcon='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/></svg>'
function lighting(){
 dialog('Interior & light',text('Warm light on fluted wood sets off the work surfaces. High glazing keeps the wall below free for storage.')+
 '<div class="lamps">'+Object.entries(moods).map(([k,x])=>btn('mood:'+k,'<i class="'+k+'"></i>'+x,'',press(s.mood===k))).join('')+'</div>'+
 section('Wall finish',fields(btn('timber:oak','Honey oak','outline',press(s.wood==='oak')),btn('timber:walnut','Walnut','outline',press(s.wood==='walnut')))+
 text('Limestone tones on the floor, bronze inlays and deep green cabinetry. Recessed light strips wash the walls. Look up in Walk to see the ceiling rails.')+
 note('These scenes illustrate the design. Power includes an editable site allowance. Verify task lighting, material ratings and dust control before fitting out the space.'))+
 (mode==='plan'?btn('reveal','View interior','solid wide'):btn('close','Done','solid wide')))
}
const positions=['South','East','North','West']
const data=()=>({atlas:4,p,s}),status=id=>active(p,id),dims=id=>envelope(s,p,id).slice(0,3).map(x=>num(x,2)).join(' × ')
const jobMenu=()=>pick('Project','job',s.job,jobs.map((j,i)=>[i,j.name]))
const eyeField=()=>field('Eye height · in','eye',s.eye,36,78)
const widthField=()=>pick('Travel width','clear',s.clear,[1.5,2,2.5,3,3.5,4].map(x=>[x,x+' ft']))
const steelNote='Steel requires its own entrance, air handling and professional review. The reserved 9.2 × 6 ft bay is a placeholder.'
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',3900)}
function dialog(h,v){view.stop();pause();$('#dialogTitle').textContent=h;$('#body').innerHTML=v;if(!modal.open)modal.showModal();$('#body').scrollTop=0}
function save(){
 try{version.write([[PKEY,p],[SKEY,s]]);saveOK=true}catch(err){saveOK=false;toast(err.message==='stale'?'Another tab changed the plan. Download your draft or reload before editing.':'Browser storage unavailable. Download the plan to keep it.')}
}
function commit(fn,msg,reset=false){
 const before=JSON.stringify(data())
 try{fn();s=validate(s);p=clean(p)}catch(err){
  const back=JSON.parse(before);s=back.s;p=back.p;toast('That value is outside the planning range.');render();return
 }
 if(before!==JSON.stringify(data())){
  past.push(before);if(past.length>40)past.shift()
  future.length=0;save();cue('place')
 }
 proposal=null;walkStep=-1
 render(reset);if(msg&&saveOK)toast(msg)
}
function travel(from,to){
 if(!from.length)return
 to.push(JSON.stringify(data()))
 const prev=JSON.parse(from.pop());s=prev.s;p=prev.p;proposal=null;walkStep=-1;save();render()
}
function calculate(){
 const identity=[p.large,p.lathe,p.steel,p.omit]
 const g=JSON.stringify([...identity,s.w,s.d,s.pos,s.clear,s.job,s.rack.w,s.rack.h,s.rack.d])
 if(g!==geoKey){a=analyze(s,p);geoKey=g}
 const {prices,perW,perKwh,...cfg}=p
 const k=JSON.stringify(cfg)
 if(k!==powerKey){day=modelDay(p);byTool=allocations(p,day);powerKey=k}
 budget=totals(p)
 if(!status(sel)&&tab!=='storage'&&tab!=='materials')sel=a.l.racks[0]?.id||'stock'
 if(!status(loadID)||loadID==='stock')loadID=day.ids.find(x=>x!=='site')||'site'
 bin=clamp(bin,0,s.rack.n*4-1)
 if(!Object.values(a.g.ok).some(Boolean)&&mode==='walk'){mode='plan';toast('Clear an access point before walking inside.')}
}
function problems(){
 const v=[...a.l.conflicts]
 if(a.blocked.length)v.push('No connected approach for '+a.blocked.map(brief).join(', '))
 if(!p.steel&&s.w<10&&s.d<10)v.push('Check space for staging and stock outside.')
 if((status('saw')||status('router'))&&!status('dust'))v.push('Wood process lacks extraction.')
 if(v.length)return note('<b>Check the layout</b><br>'+v.map(esc).join('<br>'),true)
 return ''
}
function rail(){
 const remain=s.budget-budget.total
 const metric=(action,k,n,bad=false)=>btn(action,'<small>'+k+'</small><b>'+n+'</b>',bad?'warn':'')
 $('#summary').innerHTML=metric('room','Floor area',s.w*s.d+' ft²',a.l.bad.size)+metric('finance',remain<0?'Over budget':'Budget left',cash(Math.abs(remain)),remain<0)+metric('tab:flow','Round trip',a.length===null?'Check':a.length+' ft',a.length===null)+metric('tab:power','Daily use',num(day.load,2)+' kWh',day.short)
}
function proposalCard(){
 if(!proposal)return ''
 const {id,pose,orig,score,route}=proposal
 return '<div class="offer"><b>'+brief(id)+' · '+(orig==null?'New placement':orig+' → '+score+' ft')+'</b>'+text((proposalMode==='pick'?'Shelf to station. ':'Full trip. ')+proposal.checked+' positions tested. Green shows the proposed route. Center '+pose[0]+', '+pose[1]+' ft facing '+positions[pose[2]].toLowerCase()+'.'+(proposalMode==='pick'?' New round trip '+(route==null?'unavailable':route+' ft')+'.':''))+fields(btn('apply','Apply move','solid'),btn('cancel','Keep layout','outline'))+'</div>'
}
function placement(id){
 if(!status(id))return btn('toggle:'+id,'Add '+brief(id),'solid wide')
 if(special(id))return note(steelNote,true)
 const [x,z,turn]=s.pos[id],ok=a.g.ok[id]
 return fields(field('From left · ft','x',x,0,s.w,.25),field('From back · ft','z',z,0,s.d,.25))+
 split('<small>Center · facing '+positions[turn].toLowerCase()+'</small>',btn('rotate',ico('orbit')+'Turn 90°','quiet'))+
 (!ok?note('The front approach is blocked at '+s.clear+' ft width.',true):'')+
 fields(btn('focus',ico('cube')+'Close-up','outline'),btn('walk:'+id,ico('human')+'Stand here','outline',!ok?'disabled':''))+
 (id==='stock'?btn('tab:storage',ico('stock')+'Edit shelves & bins','softline wide'):'')
}
const projectLink=()=>link('build.html',ico('cube',18)+'Design a vacuum cart','solid cta inspect-link cart-link')
function layoutPanel(){
 const x=station(p,sel)
 return head('Shop floor','01  /  Plan')+projectLink()+
 '<div class="shellrow">'+btn('room',ico('plan',19)+'<span>'+s.w+' × '+s.d+' ft<small>Room & access</small></span>')+
 btn('catalog',ico('plus',19)+'<span>'+ids.filter(status).length+' stations<small>Add or remove</small></span>')+'</div>'+
 (mode==='walk'?fields(eyeField(),widthField())+text('Drag to look. Walk with the arrows or W A S D. Turn with ← and →.'+(p.steel?' Select the framed project study to choose materials.':'')):text(mode==='plan'?'Drag a station in quarter-foot steps. A white bar marks its front. Red means the footprint or approach needs attention.':'Select a machine to explore it. Switch to Plan to move it, or Walk to see it at eye level.'))+
 problems()+section('',pick('Selected station','sel',sel,(status(sel)?ids.filter(status):[sel]).map(id=>[id,name(id)]))+
 (status(sel)?'<div class="meta">'+dims(sel)+' ft · '+cash(cost(p,sel))+'</div>':'')+
 link('factory.html#'+sel,ico('cube')+'Inspect in 3D','solid cta inspect-link')+placement(sel))+
 section('What it adds',text(x.action)+text(x.make))+
 section('Placement limits',text(x.limit)+text('Boxes cover the illustrated machine and its nominal footprint. Access checks use a square travel width. Confirm stock feed, doors, utilities, dust separation and clearances on site.'))+
 (p.steel?note(steelNote):'')+section('Explore',link('factory.html','Five-room reference & purchase stages')+text('Equipment and cost settings carry over. The tour has its own fixed walls and placements.')+link('update.html','15 upgrades and 15 optimizations'))
}
function binInfo(){
 const r=s.rack,item=r.bins[bin],y=level(r,bin),to=item.to,trip=a.g.path('stock',to),low=r.bins.slice(0,r.n*4).filter(v=>v.qty<v.min)
 let slots=''
 for(let i=r.n-1;i>=0;i--){
  slots+='<div class="shelf"><span>'+level(r,i*4)+'″</span>'
  for(let j=0;j<4;j++){
   const k=i*4+j,b=r.bins[k]
   slots+=btn('bin:'+k,'<b>'+address(k)+'</b><small>'+esc(b.name)+'</small>',b.qty<b.min?'low':'','title="'+esc(b.name)+' · '+b.qty+'" '+press(k===bin))
  }
  slots+='</div>'
 }
 return head('Parts rack','02  /  Storage')+(!status('stock')?note('The rack is outside this plan. Your bin list is still saved.',true)+btn('toggle:stock','Add rack','solid wide'):'')+
 '<div class="meta">'+r.w+' × '+r.d+' × '+r.h+' ft · '+r.n*4+' bins · '+low.length+' below minimum</div>'+
 '<div class="rack">'+slots+'</div>'+
 '<small>Bottom to top in inches. Orange marks low stock.</small>'+
 section('',split('<h3>Bin '+address(bin)+'</h3>','<span class="tag">'+y+'″ high</span>')+
 '<label>Contents<input data-v="name" required maxlength="30" value="'+esc(item.name)+'"></label>'+
 fields(field('In stock','qty',item.qty,0,9999),field('Minimum','min',item.min,0,9999))+
 fields(field('Tier '+address(bin)[0]+' · in from floor','tier',y,...tierLimits(r,bin)),btn('equal','Even spacing','outline','title="Reset all shelf levels"'))+
 '<small>Adjust this whole row from '+tierLimits(r,bin).join(' to ')+' inches above the floor.</small>'+
 fields(pick('Handling','usage',item.usage,[['heavy','Heavy'],['often','Frequent'],['rare','Occasional']]),pick('Used at','to',to,movable.filter(k=>k!=='stock').map(k=>[k,brief(k)])))+
 (y>s.eye?note('Above your eye line. Reserve this tier for light, infrequent items.',true):item.usage==='heavy'&&y>36?note('Move this heavy kit lower. Confirm load rating and handling.',true):'')+
 row('One way to '+brief(to),trip&&!a.l.bad.size?trip.d+' ft':!status(to)?'Station absent':'Check path')+
 (proposal?proposalCard():fields(btn('suggest:pick','Shorten pick','outline'),btn('walk:stock','Visit shelf','outline',a.g.ok.stock?'':'disabled'))))+
 section('Rack dimensions',fields(field('Width · ft','rack.w',r.w,3,6,.5),field('Depth · ft','rack.d',r.d,1,2.5,.25))+fields(field('Height · ft','rack.h',r.h,5.5,7.5,.5),field('Levels','rack.n',r.n,3,6))+
 text('Four bins per level. Changing height or level count resets spacing. Removed levels remain in reserve.')+
 pick('Move near a corner','corner','',[['','Choose a corner'],['0','Back left'],['1','Back right'],['2','Front left'],['3','Front right']])+
 text('Search starts beside the selected corner. Existing tools stay in place. Check aisle changes in Plan.')+
 btn('sort','Reorder for reach','outline wide')+text('Heavy kits go low. Frequent items get priority near 39 inches. This target is adjustable by moving kits between bins.'))+
 section('Move this kit',pick('Exchange with','swap',bin,r.bins.slice(0,r.n*4).map((b,i)=>[i,address(i)+' · '+b.name]))+text('Confirm wall anchoring, hardware, shelf load and lifting needs separately. Keep hazardous materials out of this rack.'))+
 (low.length?section('Replenish',low.map(b=>row(esc(b.name),b.min-b.qty+' needed')).join('')):'')+problems()
}
function flowPanel(){
 const j=a.job,flow=a.length!=null,f=fit(p,j,s.dim)
 const legMap=new Map(a.legs.filter(Boolean).map(l=>[l.to,l]))
 let rows=['entry',...j.path,'entry'].map((id,i)=>{
  const step=i===0?'Arrive':i===j.path.length+1?'Return to entrance':j.steps[i-1],leg=legMap.get(id),external=special(id)
  const length=i===0?'Start':external?'External':leg?leg.d+' ft':'Blocked'
  return btn('stop:'+i,'<span class="disc">'+(i||'•')+'</span><span>'+name(id)+'<small>'+step+'</small></span><em>'+length+'</em>','stationRow',press(i===walkStep))
 }).join('')
 const longest=flow?[...a.legs].sort((a,b)=>b.d-a.d)[0]:null
 return head('Follow a part','03  /  Production')+jobMenu()+(s.job===0?projectLink():'')+
 '<div class="bigline"><b>'+(flow?a.length+' ft':'Incomplete')+'</b><span>round trip</span></div>'+
 (longest?text('Longest leg · '+brief(longest.from)+' to '+brief(longest.to)+' at '+longest.d+' ft.'):problems()||note('Add missing stations to complete this route.',true))+
 (f.missing.length||f.ok===false?btn('tab:materials','Review process gaps','softline wide'):'')+
 '<div class="stationlist">'+rows+'</div>'+
 fields(btn('prev','Back','outline',walkStep<=0?'disabled':''),btn('next',walkStep<0?'Walk route':walkStep===j.path.length+1?'Start over':'Next station','solid'))+
 section('Test a better position',pick('Move one station','move',moveChoice(),j.path.filter(id=>status(id)&&!special(id)).map(id=>[id,brief(id)]))+
 (proposal?proposalCard():btn('suggest:route','Find a shorter route','solid wide')))+
 section('How distance works',widthField()+text('Half-foot grid with right-angle turns and a square travel envelope. Distances connect usable fronts. All other stations stay fixed during a search. A shorter route may still need more staging room.')+
 (j.id==='snow'?note('Handoff and return outside the workshop are excluded. Steel specialists use a separate entrance.'):text('The trip tracks the operator. Feed lengths, multiple trips and carrying a sheet around a corner are separate checks.')))
}
let moveItem='stock'
function moveChoice(){const opts=a.job.path.filter(id=>status(id)&&!special(id));return opts.includes(moveItem)?moveItem:opts[0]}

function materialsPanel(){
 const j=a.job,f=fit(p,j,s.dim)
 const verdict=f.missing.length?'Missing equipment':!f.ok&&f.ok!==null?'Exceeds nominal limits':j.id==='snow'?'Specialist review':f.ok===null?'Check turning setup':'Nominal fit'
 const format=arr=>arr.map(x=>num(x,2)).join(' × ')+' mm'
 return head('What can I make?','04  /  Capabilities')+
 '<div class="swatches">'+jobs.map((k,i)=>{
  const r=fit(p,k,i===s.job?s.dim:k.dim)
  return btn('job:'+i,'<i class="chip chip'+i+'"></i>'+k.material+'<span>'+(r.missing.length||r.ok===false?'–':r.ok===null||k.id==='snow'?'?':'✓')+'</span>','',press(i===s.job))
 }).join('')+'</div><small>✓ Nominal fit　– Gap　? Review · Other cards use sample sizes.</small>'+
 section(j.name,(s.job===0?projectLink()+text('Side panel in Make · nominal travel only. Open the cart to check the extra clamping margin.'):'' )+fields(...s.dim.map((v,i)=>field(['X · mm','Y · mm','Z · mm'][i],'dim'+i,v,1,5000,'any')))+
 note('<b>'+verdict+'</b><br>'+station(p,j.id).model+(f.limits?'<br>'+format(f.limits)+(j.id==='router'?' · XY only':''):'')+(f.pose&&f.pose.join()!==s.dim.join()?'<br>Rotate to '+format(f.pose):''),!!f.missing.length||f.ok===false||j.id==='snow')+
 (f.ok===false?text(j.id==='large'&&p.large==='big'&&fit({...p,large:'meter'},j,s.dim).ok?'This part fits the larger BIG-Meter envelope. Compare it in Equipment.':j.id==='prusa'&&fit(p,jobs[2],s.dim).ok?'Check the large printer with a qualified filament profile, or split the design.':'Split the part, change orientation or seek a larger outside process.'):'')+
 text(j.tip)+text('Axis-aligned check. The mill and router keep thickness vertical. Print checks include all six axis orders.'))+
 section('Process & support',[...j.path,...j.support].map(id=>split(status(id)?btn('inspect:'+id,ico(station(p,id).icon)+brief(id),'quiet'):link('factory.html#'+id,brief(id)),status(id)?'<small>In plan</small>':btn('toggle:'+id,'Add · '+cash(addCost(id)),'outline add'))).join('')+
 btn('tab:flow','Follow project route','solid wide'))+
 section('Check the source',text('The envelope is a first filter. Verify fixtures, process settings and the real part before committing materials.')+link('factory.html#'+j.id,'Inspect '+name(j.id))+
 (station(p,j.id).links||[]).filter(k=>sources[k]).map(k=>link(sources[k][1],sources[k][0])).join(''))
}
function addCost(id){return special(id)?cost(p,'snow')+cost(p,'finish'):cost(p,id)}
function timeStrip(){
 const h=day.rows[t]
 return '<div class="split"><div class="hourly">'+hour(t)+'<small>Hour starting</small></div>'+btn('clock',clock?'Pause day':ico('play')+'Play day','outline')+'</div>'+
 '<div class="spark">'+day.rows.map((r,i)=>btn('hour:'+i,'<span style="height:'+Math.max(4,r.load/(day.peak||1)*100)+'%;background:'+ (r.load?'linear-gradient(to top,#d8890a 0 '+100*r.direct/r.load+'%,#138a76 '+100*r.direct/r.load+'% '+100*(r.direct+r.out)/r.load+'%,#7964c8 '+100*(r.direct+r.out)/r.load+'%)':'#b3c0c7')+'"></span>','','aria-label="'+hour(i)+' · '+r.load.toFixed(2)+' kW" '+press(t===i))).join('')+'</div>'+
 '<input type="range" id="hour" aria-label="Hour of day" min="0" max="23" value="'+t+'"><div class="split axis"><small>00</small><small>06</small><small>12</small><small>18</small><small>23</small></div>'+
 '<div id="hourlyDetail">'+meter(h)+'</div>'
}
function meter(h){
 return powerGraph(h)+
 '<small>'+h.solar.toFixed(2)+' kW solar generated · '+h.charge.toFixed(2)+' charging · '+h.spill.toFixed(2)+' unused. '+h.soc.toFixed(2)+' kWh above reserve at hour end.</small>'+
 '<div class="liveTools">'+(h.on.map(k=>btn('load:'+k,brief(k)+' '+load(p,k)[0]+' kW','',press(k===loadID))).join('')||'<small>No active loads</small>')+'</div>'
}
function powerPanel(){
 const [kw,hrs,start]=load(p,loadID),m=byTool[loadID]||{direct:0,out:0,grid:0,load:0}
 return head('Energy in motion','05  /  Power')+'<div id="timeBox">'+timeStrip()+'</div>'+
 (day.short?note('Support missing at '+hour(day.gaps[0].h)+' · '+day.gaps[0].label+'. Check the schedule.',true):'')+
 section('One workday',row('Energy consumed',day.load.toFixed(2)+' kWh')+row('Peak hourly demand',day.peak.toFixed(2)+' kW')+row('Grid energy',day.grid.toFixed(2)+' kWh · $'+(day.grid*s.rate).toFixed(2))+
 fields(pick('Solar · kW','solar',p.solar,[0,4,8,12]),pick('Batteries','batteries',p.batteries,[0,1,2]),field('Grid $/kWh','rate',s.rate,0,5,'any'))+
 text('Tampa solar estimate · '+p.weather+'% yield · '+p.batteries*13.5+' kWh nominal storage. Grid cost covers energy only.'))+
 section('Trace a load',pick('Station','loadID',loadID,[...new Set(['site',...ids.filter(id=>status(id)&&id!=='stock')])].map(id=>[id,name(id)]))+
 fields(field('Draw · kW','kw',kw,0,99,'any'),field('Hours','hrs',hrs,0,24),field('Start · h','start',start,0,23))+
 row(kw+' kW × '+hrs+' h',m.load.toFixed(2)+' kWh')+
 ['direct','out','grid'].map((k,i)=>row('<i class="dot" style="background:'+flowColors[i]+'"></i>'+flowNames[i],m[k].toFixed(2)+' kWh')).join('')+
 text('Each tool gets the same source mix as the shop in each active hour. This is proportional accounting using modeled schedules. It excludes startup surges and measured circuit data.'))+
 section('Largest daily loads',Object.entries(byTool).sort((a,b)=>b[1].load-a[1].load).map(([id,v])=>btn('load:'+id,'<span>'+brief(id)+'</span><i style="width:'+100*v.load/(day.load||1)+'%"></i><em>'+v.load.toFixed(2)+' kWh</em>','usage',press(id===loadID))).join(''))+
 section('Assumptions',text('kW describes power at a moment or averaged over an interval. kWh adds that power over time. The floor overlay shows allocation from a virtual hub, including site loads. Surplus has no export credit.')+
 link('factory.html#energy','Solar, battery & shift simulator')+link('https://www.eia.gov/energyexplained/electricity/measuring-electricity.php','EIA · Measuring electricity'))
}
function finance(){
 const z=budget
 dialog('Project budget',field('Target · USD','budget',s.budget,0,5000000)+row('Planned total',cash(z.total))+row('Remaining',cash(s.budget-z.total))+
 section('Equipment allowances',ids.filter(status).map(id=>row(brief(id),cash(cost(p,id)))).join(''))+
 (p.addons?section('Budget only',Object.entries(p.addons).map(([k,v])=>row(extras[k][0],cash(v))).join('')+text('Additional tools have no footprint or energy schedule yet.')):'')+
 link('shop.html','Shop machines & compare capabilities')+
 section('Infrastructure',row('Site & utilities',cash(cost(p,'site')))+row('Startup pool',cash(cost(p,'launch')))+row('PV panels',cash(z.pv))+row('Battery bank',cash(z.bank)))+
 text('Equipment and site allowances are editable planning figures. Get current quotes. The reference tour uses its own $200,000 target.')+link('factory.html#stages','Edit stages and quote assumptions'))
}
function roomDialog(){
 dialog('Room & access',fields(field('Width · ft','w',s.w,8,48,.5),field('Depth · ft','d',s.d,8,48,.5))+
 fields(eyeField(),widthField())+text('Walls are 8 ft high. Changing dimensions holds station centers fixed. The steel bay stays in the back right. The 4 ft entrance follows the front wall.')+
 row('Floor area',s.w*s.d+' ft²')+row('Equipment + reserved bay',num(a.l.area)+' ft²')+
 row('Unallocated floor',a.l.bad.size?'Resolve conflicts':num(s.w*s.d-a.l.area)+' ft²')+
 text('Unallocated floor includes aisles and the entry. Travel width represents the person or cart. It is a planning input, never a code or safety clearance.')+
 section('Start from a preset',fields(btn('preset:shop','24 × 20 ft','outline'),btn('preset:garage','8 × 10 ft','outline'),btn('preset:empty','Clear floor','outline'))+
 text('A preset replaces equipment and positions. Undo restores your previous plan. Clearing the floor keeps the room, utilities and energy settings. Small garage starts with a bench and storage.'))+
 btn('done','View plan','solid wide'))
}
function inventory(){
 dialog('Equipment',link('shop.html','Shop machines & compare capabilities')+text('Choose tools to include in your model, budget and daily power estimate. Check access in Plan after each change.')+row('Remaining',cash(s.budget-budget.total))+
 ids.filter(id=>id!=='finish').map(id=>'<div class="inv">'+ico(station(p,id).icon,19)+'<span><b>'+(id==='snow'?'Steel + support':name(id))+'</b><small>'+cash(addCost(id))+' · '+(id==='snow'?'dedicated bay':dims(id)+' ft')+'</small></span>'+btn('toggle:'+id,status(id)?'Remove':'Add',status(id)?'outline':'solid')+'</div>').join('')+
 pick('Large printer','large',p.large,[['none','Defer'],['big','Modix BIG-60'],['meter','Modix BIG-Meter']])+problems()+
 note('Include dedicated wood extraction for the saw and router. '+steelNote,true)+btn('done','View plan','solid wide'))
}
function files(){
 dialog('Plan file',text(saveOK?'Edits save in this browser. Download a copy to move between devices.':'Browser storage is unavailable. Export the plan before leaving.')+
 fields(btn('export',ico('download')+'Save JSON','solid'),btn('import','Open JSON','outline'))+
 btn('csv',ico('download')+'Equipment, bins & route · CSV','outline wide')+
 section('This design',row('Workshop',s.w+' × '+s.d+' ft')+row('Stations',ids.filter(status).length)+row('Project',a.job.name)+row('Total',cash(budget.total)))+
 fields(btn('undo','Undo','outline',past.length?'':'disabled'),btn('redo','Redo','outline',future.length?'':'disabled'))+
 link('update.html','Release guide · 15 + 15')+link('changes.html','Earlier studio improvements'))
}
function download(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a')
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
function exportCsv(){
 const f=fit(p,a.job,s.dim),rows=[['Atlas Works','Planning estimate'],['Room ft',s.w,s.d],['Travel width ft',s.clear],['Target USD',s.budget],['Total USD',budget.total],['Unresolved layout',...a.l.conflicts,...a.blocked.map(brief)],['Process gaps',...f.missing.map(brief)],['Job',a.job.name,a.job.material,...s.dim,'mm'],['Nominal fit',f.ok??'review'],['Energy per day kWh',day.load],['Daily grid kWh',day.grid],['Grid rate',s.rate],[],['Station','Type','X center ft','Z center ft','Front','Local W ft','D ft','H ft','USD','kW','Hours','Start','PV kWh','Battery kWh','Grid kWh']]
 for(const id of ids.filter(status)){
  const b=shape(s,p,id),m=byTool[id]
  rows.push([name(id),station(p,id).model,b.x,b.z,positions[b.t],...envelope(s,p,id).slice(0,3),cost(p,id),...load(p,id),m?.direct||0,m?.out||0,m?.grid||0])
 }
 for(const [k,v] of Object.entries(p.addons||{}))rows.push([extras[k][0],'Budget only','','','','','','',v])
 rows.push(['Site & utilities','','','','','','','',cost(p,'site'),...load(p,'site'),...['direct','out','grid'].map(k=>byTool.site?.[k]||0)],['Startup','','','','','','','',cost(p,'launch')],['PV','','','','','','','',budget.pv],['Battery','','','','','','','',budget.bank],[],['Bin','Shelf in','Contents','Qty','Minimum','Usage','Assigned','Status'])
 s.rack.bins.forEach((b,i)=>rows.push([address(i),i<s.rack.n*4?level(s.rack,i):'',b.name,b.qty,b.min,b.usage,brief(b.to),i<s.rack.n*4&&status('stock')?'Planned':'Reserve']))
 rows.push([],['From','To','Distance ft'],...a.legs.map((r,i)=>[brief(a.stops[i]),brief(a.stops[i+1]),r?.d??'Unavailable']),['Total','',a.length??'Invalid'],['Specialist trips excluded. Check feed, servicing, ventilation and loads separately.'])
 const cell=x=>{let str=String(x);if(typeof x==='string'&&/^\s*[=+@-]/.test(str))str="'"+str;return '"'+str.replaceAll('"','""')+'"'}
 download('Atlas-works.csv','\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}

let lastOverlay
function overlay(v){
 lastOverlay=v
 if(v.mode==='walk'){
  if(!v.walk)return
  $('#you')?.setAttribute('transform','translate('+v.walk.join(' ')+') rotate('+(-v.yaw*180/Math.PI)+')')
  $('#walkinfo').textContent='Eye '+s.eye+'″  ·  '+v.walk[0].toFixed(1)+' × '+v.walk[1].toFixed(1)+' ft'
  return
 }
 const r=$('#ruler'),l=$('#labels')
 const units=v.ft>100?1:v.ft>33?2:5
 r.textContent=units+' ft';r.style.width=units*v.ft+'px'
 const used=[],shown=new Set()
 if(labels||tab==='power'){
  const order=[...new Set([sel,'bench','mill','large','router','cad','prusa','stock','saw','dust','lathe','snow','finish'])]
  for(const id of order){
   if(!status(id)||v.w<490&&sel!==id&&tab!=='power')continue
   const energy=tab==='power'
   if(energy&&!day.rows[t].on.includes(id))continue
   const b=shape(s,p,id),[x,y]=v.project(b.x,b.h+.45,b.z),labelId='pin-'+id
   const title=brief(id)+(energy?' · '+load(p,id)[0]+' kW':'')
   const span=title.length*3.5+17
   if(x<span||x>v.w-span||y<15||y>v.h-18||used.some(([u,z,k])=>Math.abs(x-u)<k+span&&Math.abs(y-z)<34))continue
   let el=document.getElementById(labelId)
   if(!el){
    el=document.createElement('button');el.id=labelId;el.dataset.a='inspect:'+id;l.append(el)
   }
   el.className='pin'+(id===sel?' selected':'')
   if(el.textContent!==title)el.textContent=title
   el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px'
   used.push([x,y,span]);shown.add(labelId)
   if(used.length>=6&&!energy)break
  }
 }
 for(const child of [...l.children])if(!shown.has(child.id))child.remove()
}
const view=createView(canvas,(id,b)=>{
 if(id==='inspiration'){proposal=null;walkStep=-1;pause();tab='materials';render(true);return}
 if(b!==undefined){proposal=null;walkStep=-1;bin=b;sel='stock';tab='storage';pause();render(true);return}
 inspect(id)
},overlay)
setupDeck({apply:look=>view.style(look)})
$('#viewDeck .looks').insertAdjacentHTML('afterend','<div class="deck-label">Workshop angle</div><div class="views-grid">'+['3/4','Front','Side','Top'].map((name,i)=>btn('angle:'+i,name)).join('')+'</div>')
$$('[data-i]').forEach(x=>x.innerHTML=ico(x.dataset.i,18))
$('#pad').innerHTML=[['turnL','↶','Turn left'],['forward','↑','Forward'],['turnR','↷','Turn right'],['left','←','Step left'],['back','↓','Backward'],['right','→','Step right']].map(([k,x,t])=>'<button aria-label="'+t+'" data-step="'+k+'">'+x+'</button>').join('')
function map(){
 if(mode==='plan')paper.innerHTML=drawing(s,p,a,sel,tab,day.rows[t],proposal,bin)
}
function controls(){
 $('#modes').innerHTML=[['iso','cube','3D'],['plan','plan','Plan'],['walk','human','Walk']].map(([m,k,t])=>btn('mode:'+m,ico(k)+t,'',press(mode===m))).join('')
 $('#tabs').innerHTML=Object.entries(tags).map(([k,title])=>btn('tab:'+k,title,'',press(tab===k))).join('')
 $('#sceneTitle h1').textContent=({layout:'My workshop',flow:'Production flow',materials:'Material studio',storage:'Parts storage',power:'Power flow'})[tab]
 $('#caption').textContent=mode==='walk'?'Drag to look · arrows to move':tab==='flow'?a.job.name:tab==='power'?hour(t)+'  /  '+day.rows[t].load.toFixed(2)+' kW · estimated':s.w+' × '+s.d+' ft  /  '+ids.filter(status).length+' stations'
 const group=buttons=>'<div class="toolgroup">'+buttons+'</div>'
 $('#toolstrip').innerHTML=group(btn('light',lightIcon+'<span>'+moods[s.mood]+'</span>','ambience','aria-label="Interior and lighting" title="Interior and lighting"')+tool('undo','history','Undo',!past.length?'disabled':'')+tool('redo','history','Redo',!future.length?'disabled':''))+
 '<span>'+(mode==='walk'?'Drag to look · W A S D':mode==='plan'?tab==='power'?'Modeled supply to active loads':'½ ft route grid · ¼ ft station snap':'Drag to orbit · Pick a station')+'</span>'+
 group((mode==='iso'?tool('labels','tag','Station labels',press(labels))+tool('reset','reset','Reset camera')+tool('minus','minus','Zoom out')+tool('plus','plus','Zoom in'):mode==='walk'?tool('walk:entry','reset','Return to entrance'):tool('room','sliders','Room settings'))+tool('expand',document.body.classList.contains('expanded')?'collapse':'expand','Expand or restore view'))
 const sticky=$('#sticky')
 sticky.innerHTML=tab==='layout'?btn('catalog',ico('plus')+'Equipment','outline')+btn(mode==='plan'?'mode:iso':'mode:plan',ico(mode==='plan'?'cube':'plan')+(mode==='plan'?'View in 3D':'Edit layout'),'solid'):
 tab==='storage'?btn('mode:plan','Floor plan','outline')+btn('focus','See rack in 3D','solid'):tab==='materials'?btn('catalog','Equipment','outline')+btn('tab:flow','View route','solid'):
 tab==='flow'?btn('mode:plan','Route map','outline')+btn('next',walkStep<0?'Walk route':walkStep===a.job.path.length+1?'Start over':'Next station','solid'):btn('mode:plan','Power map','outline')+link('factory.html#energy','Solar simulator','solid cta')
}
function render(reset=false){
 calculate()
 document.body.dataset.mood=s.mood;document.body.dataset.mode=mode
 paper.hidden=mode!=='plan';canvas.hidden=mode==='plan'
 $('#labels').hidden=$('#ruler').hidden=mode!=='iso'
 for(const x of ['pad','walkinfo','locator'])$('#'+x).hidden=mode!=='walk'
 if(mode==='walk')$('#locator').innerHTML=locator(s,a)
 controls();rail();map()
 view.set(s,p,a,sel,mode,tab,bin)
 const y=$('#scroll').scrollTop
 panel.innerHTML=({layout:layoutPanel,storage:binInfo,flow:flowPanel,materials:materialsPanel,power:powerPanel})[tab]()
 $('#scroll').scrollTop=reset?0:y
 if(reset&&small.matches)window.scrollTo(0,0)
 const hash=mode==='walk'&&tab==='layout'?'walk':tab
 if(location.hash!=='#'+hash)history.replaceState(null,'','#'+hash)
}
function switchTab(k){
 pause();proposal=null;walkStep=-1;tab=k
 if(k==='storage'){sel='stock';if(mode!=='walk')mode='iso'}
 if(k==='flow'||k==='power')mode='plan'
 if(k==='materials'&&status(a.job.id)){sel=a.job.id;mode='iso'}
 render(true)
 if(k==='storage'&&status('stock')){
  if(mode==='walk'){if(!view.jump('stock'))toast('Rack approach is blocked.')}
  else view.focus('stock')
 }
 if(k==='materials'&&status(a.job.id))view.focus(sel)
}
function inspect(id){
 proposal=null;sel=id
 if(tab==='power'&&id!=='stock'){
  pause()
  loadID=id;render();$('#panel .block:nth-last-child(3)')?.scrollIntoView({block:'nearest'});return
 }
 pause();tab='layout';render(true)
}
function visit(id){
 if(!a.g.ok[id]){toast(special(id)?'Specialist handoff only. Use the dedicated bay tour.':'This approach is blocked or missing. Check Plan.');return}
 if(id!=='entry')sel=id
 mode='walk';render();view.jump(id)
 if(small.matches)window.scrollTo(0,0)
}
function step(index){
 const route=['entry',...a.job.path,'entry']
 if(index>=route.length)index=0
 const id=route[index]
 walkStep=index
 if(special(id)){
  mode='plan';sel=id;render()
  toast('Separate steel bay. External handoff distance excluded.');return
 }
 visit(id)
}
function recommend(type){
 const id=type==='pick'?'stock':moveChoice(),target=s.rack.bins[bin].to
 if(!id||!status(id)||type==='pick'&&!status(target)){toast('Add the required stations first.');return}
 proposal=improve(s,p,id,type,target)
 if(!proposal){toast('No shorter clear position found. Resolve any missing stations or blocked paths.');return}
 proposalMode=type;proposal.box=shape(s,p,id,proposal.pose)
 proposal.preview=analyze({...s,pos:{...s.pos,[id]:proposal.pose}},p)
 sel=id;mode='plan';render()
 $('.offer')?.scrollIntoView({block:'nearest'})
}
function refreshHour(){
 const q=$('#timeBox')
 if(!q)return
 q.querySelector('#hour').value=t
 q.querySelector('.hourly').firstChild.nodeValue=hour(t)
 q.querySelector('.spark [aria-pressed=true]')?.setAttribute('aria-pressed','false')
 q.querySelector('.spark').children[t].setAttribute('aria-pressed','true')
 $('#hourlyDetail').innerHTML=meter(day.rows[t])
 $('#caption').textContent=hour(t)+'  /  '+day.rows[t].load.toFixed(2)+' kW · estimated'
 map()
 if(mode==='iso'&&lastOverlay?.mode==='iso')overlay(lastOverlay)
}
function pause(){
 clearInterval(clock);clock=0
 const b=$('[data-a=clock]');if(b)b.innerHTML=ico('play')+'Play day'
}
function preset(type){
 if(type==='empty'){
  p.omit=movable.filter(id=>!['large','lathe'].includes(id))
  p.steel=p.lathe=false;p.large='none'
 }else {
  const opt=initial()
  s.w=opt.w;s.d=opt.d;s.pos=opt.pos
  delete p.omit;p.steel=true;p.lathe=false;p.large='meter'
  if(type==='garage'){
   p.steel=false;p.large='none';s.w=8;s.d=10
   p.omit=movable.filter(id=>!['large','lathe','bench','stock'].includes(id))
   s.pos.bench=[2.5,1.75,0];s.pos.stock=[7,4.75,3]
  }
 }
}
function applyToggle(id){
 const inDialog=modal.open
 commit(()=>{
  toggle(p,id)
  if(status(id)){
   sel=id
   if(!special(id)&&!place(s,p,id)){s.pos[id]=[quarter(s.w/2),quarter(s.d/2),0]}
  }
 })
 if(inDialog)inventory()
}
function action(op){
 const [k,id]=op.split(':')
 if(k==='mode'){
  if(id==='walk')return visit('entry')
  mode=id;render();if(mode==='iso')view.reset();return
 }
 if(k==='tab')switchTab(id)
 if(k==='inspect')inspect(id)
 if(k==='walk')visit(id)
 if(k==='stop')step(+id)
 if(k==='next')step(walkStep+1)
 if(k==='prev')step(Math.max(0,walkStep-1))
 if(k==='catalog')inventory()
 if(k==='room')roomDialog()
 if(k==='finance')finance()
 if(k==='files')files()
 if(k==='light')lighting()
 if(k==='mood'||k==='timber'){
  if(mode==='plan')mode='iso'
  commit(()=>s[k==='mood'?'mood':'wood']=id)
  modal.close()
 }
 if(k==='reveal'){modal.close();mode='iso';render()}
 if(k==='angle'){$('#viewButton').click();mode='iso';render();view.reset(+id)}
 if(k==='close')modal.close()
 if(k==='done'){modal.close();mode='plan';render(true)}
 if(k==='toggle')applyToggle(id)
 if(k==='preset'){mode='plan';modal.close();tab='layout';commit(()=>preset(id),'Preset applied. Undo restores the previous layout.',true)}
 if(k==='rotate')commit(()=>s.pos[sel][2]=(s.pos[sel][2]+1)%4)
 if(k==='focus'){mode='iso';render();view.focus(sel);if(small.matches)window.scrollTo(0,0)}
 if(k==='undo'||k==='redo'){if(modal.open)modal.close();k==='undo'?travel(past,future):travel(future,past)}
 if(k==='labels'){labels=!labels;controls();view.request()}
 if(k==='plus'||k==='minus')view.zoom(k==='plus'?1.23:1/1.23)
 if(k==='reset')view.reset()
 if(k==='expand'){document.body.classList.toggle('expanded');controls();if(small.matches)window.scrollTo(0,0)}
 if(k==='bin'){bin=+id;proposal=null;render()}
 if(k==='equal')commit(()=>delete s.rack.levels,'Reset all tiers to even spacing.')
 if(k==='sort')commit(()=>{const item=s.rack.bins[bin];arrange(s);bin=s.rack.bins.indexOf(item)},'Heavy kits low. Frequent picks near the middle.')
 if(k==='suggest')recommend(id)
 if(k==='cancel'){proposal=null;render()}
 if(k==='apply'&&proposal)commit(()=>{s.pos[proposal.id]=proposal.pose},'Position updated. Undo to compare.')
 if(k==='job')changeJob(+id)
 if(k==='load'){loadID=id;sel=id==='site'?sel:id;pause();render()}
 if(k==='hour'){pause();t=+id;refreshHour()}
 if(k==='clock'){
  if(clock)pause()
  else{clock=setInterval(()=>{t=(t+1)%24;refreshHour()},1250);$('[data-a=clock]').textContent='Pause day'}
 }
 if(k==='export')download('Atlas-workshop.json',JSON.stringify(data(),null,2),'application/json')
 if(k==='csv')exportCsv()
 if(k==='import')$('#upload').click()
}
function changeJob(i){
 if(i===s.job)return
 commit(()=>{s.job=i;s.dim=i===0&&s.cart?side(s.cart):[...jobs[i].dim];if(status(jobs[i].id))sel=jobs[i].id})
 if(tab==='materials'&&status(jobs[i].id))view.focus(sel)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]')
 if(b&&!b.disabled)action(b.dataset.a)
})
document.addEventListener('input',e=>{
 if(e.target.id==='hour'){pause();t=+e.target.value;refreshHour()}
})
$('#upload').onchange=async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return
 try{
  if(f.size>120000)throw Error()
  const plan=parsePlan(await f.text())
  modal.close();mode='plan';tab='layout'
  commit(()=>{p=plan.p;s=plan.s},'Plan loaded. Undo to restore the previous layout.',true)
 }catch{dialog('Import stopped',text('This file is not a valid Atlas Works v4 plan. Your workshop is unchanged.')+btn('files','Back to files','solid'))}
}
document.addEventListener('change',e=>{
 const el=e.target,k=el.dataset.v
 if(!k)return
 const raw=el.value.trim(),n=Number(raw),inDialog=modal.open
 if(!el.checkValidity()||!raw){
  if(k!=='corner'){el.reportValidity();toast('Check this value. The existing plan is unchanged.')}
  render();if(inDialog)k==='budget'?finance():roomDialog();return
 }
 if(k==='sel'){sel=raw;render();return}
 if(k==='loadID'){loadID=raw;pause();render();return}
 if(k==='move'){moveItem=raw;sel=raw;proposal=null;render();return}
 if(k==='job'){changeJob(n);return}
 pause()
 commit(()=>{
  const item=s.rack.bins[bin]
  if(k==='x'||k==='z')s.pos[sel][k==='x'?0:1]=n
  else if(k==='large'){p.large=raw;if(raw!=='none')place(s,p,'large')}
  else if(k==='solar'||k==='batteries')p[k]=n
  else if(['kw','hrs','start'].includes(k)){
   const val=[...load(p,loadID)];val[['kw','hrs','start'].indexOf(k)]=n;p.loads[key(p,loadID)]=val
  }else if(k==='corner'){
   mode='plan'
   if(!status('stock'))toggle(p,'stock')
   const preferred=[[0,0,0],[1,0,0],[0,1,2],[1,1,2]][n]
   if(!place(s,p,'stock',preferred))toast('No clear front found. Adjust the room or remove a station.')
  }else if(k==='swap'){s.rack.bins[bin]=s.rack.bins[n];s.rack.bins[n]=item;bin=n}
  else if(k==='tier'){
   s.rack.levels=Array.from({length:s.rack.n},(_,i)=>level(s.rack,4*i));s.rack.levels[Math.floor(bin/4)]=n
  }else if(k.startsWith('rack.')){
   if(k==='rack.n'||k==='rack.h')delete s.rack.levels
   s.rack[k.slice(5)]=n
  }
  else if(['name','to','usage'].includes(k))item[k]=raw
  else if(k==='qty'||k==='min')item[k]=n
  else if(k.startsWith('dim')){s.dim[+k.at(-1)]=n;if(s.job===0){const v=useSide(s.cart||fresh(),s.dim);if(v)s.cart=v}}
  else s[k]=n
 })
 if(inDialog)k==='budget'?finance():k==='large'?inventory():roomDialog()
})
document.addEventListener('keydown',e=>{
 if(modal.open||e.target.closest('input,select,textarea'))return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();action(e.shiftKey?'redo':'undo')}
 if(e.key==='Escape'&&document.body.classList.contains('expanded'))action('expand')
})
let drag,paint
function position(e){
 const point=new DOMPoint(e.clientX,e.clientY).matrixTransform($('#map').getScreenCTM().inverse())
 return [point.x,point.y]
}
paper.addEventListener('pointerdown',e=>{
 const node=e.target.closest('[data-pick]');if(!node||e.button!==0)return
 const id=node.dataset.pick
 drag={id,node,pointer:e.pointerId,base:position(e),pose:s.pos[id],next:null}
 paper.setPointerCapture(e.pointerId)
})
function preview(e){
 if(!drag||drag.pointer!==e.pointerId||!drag.pose||tab==='power')return
 const [x,z]=position(e),[u,v]=drag.base,[cx,cz,t]=drag.pose
 if(Math.hypot(x-u,z-v)<.19&&!drag.next)return
 const px=quarter(clamp(cx+x-u,0,s.w)),pz=quarter(clamp(cz+z-v,0,s.d))
 drag.next=[px,pz,t]
 if(!paint)paint=requestAnimationFrame(()=>{
  paint=0;if(!drag?.next)return
  const [x,z]=drag.next
  drag.node.setAttribute('transform','translate('+(x-cx)+' '+(z-cz)+')')
  const draft=layout({...s,pos:{...s.pos,[drag.id]:drag.next}},p)
  drag.node.classList.toggle('invalid',draft.bad.has(drag.id))
  $('#caption').textContent=brief(drag.id)+' · '+x+', '+z+' ft'+(draft.bad.has(drag.id)?' · conflict':'')
 })
}
paper.addEventListener('pointermove',preview)
paper.addEventListener('pointerup',e=>{
 if(!drag||drag.pointer!==e.pointerId)return
 preview(e);const {id,next}=drag;drag=null
 if(next){sel=id;if(tab==='storage'&&sel!=='stock')tab='layout';commit(()=>s.pos[id]=next)}
 else if(tab==='flow'&&a.job.path.includes(id))step(a.job.path.indexOf(id)+1)
 else inspect(id)
})
paper.addEventListener('lostpointercapture',()=>{if(drag){drag=null;map()}})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function route(){
 let k=location.hash.slice(1)
 if(k==='walk'){tab='layout';mode='walk';render()}
 else switchTab(Object.hasOwn(tags,k)?k:'layout')
}
window.addEventListener('hashchange',route)
const openMood=new URLSearchParams(location.search).get('light')
if(Object.hasOwn(moods,openMood)){
 s.mood=openMood
 const url=new URL(location.href);url.searchParams.delete('light');history.replaceState(null,'',url)
}
calculate();route()

window.addEventListener('pageshow',e=>{if(e.persisted&&saveOK&&version.stale())location.reload()})
