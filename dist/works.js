import {extras,extraTotal} from './extra-tools.js'
import {photographs} from './photos.js'
import {revisions} from './preferences.js'
import {viewer} from './viewer.js'
import {icon} from './icons.js'
import {timeline} from './motion.js'
import {workshop,machineView,energyView} from './works-scene.js'
import {sources,rooms,phases,catalog,equipment,station,key,defaults,active,cost,load,totals,modelDay,schedule,hour,months,clean,factoryFitLink} from './works-data.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const storageKey='atlas-factory-6',panel=$('#panel'),modal=$('#modal'),foot=$('#sticky'),pull=$('#pull'),small=matchMedia('(max-width:800px)')
const version=revisions(storageKey)
let p=defaults(),tab='Rooms',only=-1,stage=6,flat=false,selected='',demo=false,tags=true,tour=-1,saveOK=true,day,time=12,previous='',timer
try{p=clean(JSON.parse(localStorage.getItem(storageKey)))}catch{}
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}),cash=v=>usd.format(v)
const digits=[]
const num=(v,d=1)=>(digits[d]??=new Intl.NumberFormat('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})).format(Math.abs(v)<.0001?0:v)
let scheduleCache
function scenario(){
 const {prices,perW,perKwh,...inputs}=p
 const k=JSON.stringify(inputs)
 if(scheduleCache?.k!==k)scheduleCache={k,result:schedule(p)}
 return scheduleCache.result
}
const btn=(doit,label,cls='',props='')=>'<button data-do="'+doit+'" class="'+cls+'" '+props+'>'+label+'</button>'
const pair=(a,b,c='')=>'<div class="split '+c+'">'+a+b+'</div>'
const rule='<div class="rule"></div>'
const kicker=t=>'<div class="kicker">'+t+'</div>'
const h=t=>'<h3>'+t+'</h3>'
const sub=t=>'<p class="sub">'+t+'</p>'
const tip=(title,t,w=false)=>'<div class="tip'+(w?' warn':'')+'"><h4>'+title+'</h4><p>'+t+'</p></div>'
const arrow=icon('chev',16)
const link=(url,t)=>'<a href="'+url+'" rel="noopener" target="_blank">'+t+' ↗</a>'
const bad=t=>'<strong class="debit">'+t+'</strong>'
const note=t=>{clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',4300)}
function save(){try{version.write([[storageKey,p]])}catch(err){if(saveOK)note(err.message==='stale'?'Plan changed in another tab. Reload to edit the new version.':'Changes apply to this session. Your browser blocked saving.');saveOK=false}}
const dialog=(t,v)=>{$('#dialogTitle').textContent=t;$('#body').innerHTML=v;if(!modal.open)modal.showModal();$('#body').scrollTop=0}
const sourceList=keys=>keys.map(k=>{let [title,url,desc]=sources[k];return '<div class="citation">'+link(url,title)+sub(desc)+'</div>'}).join('')
const references=keys=>'<details class="refs"><summary>Sources & specifications</summary>'+sourceList(keys)+'</details>'
const item=(doit,ic,name,desc,value='',color='')=>btn(doit,'<span class="medal" '+(color?'style="--tone:'+color+'"':'')+'>'+ic+'</span><span class="entry">'+name+(desc?'<small>'+desc+'</small>':'')+'</span>'+(value?'<b>'+value+'</b>':'')+arrow,'station')
const choices=(k,options)=>'<div class="optiongrid" style="--n:'+options.length+'">'+options.map(([v,name])=>btn('opt:'+k+':'+v,name,'','aria-pressed="'+(v===p[k])+'"')).join('')+'</div>'
const input=(k,title,val,max=999999,step=1,min=0)=>'<label class="editval"><span>'+title+'</span><input aria-label="'+title+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" data-input="'+k+'"></label>'
const select=(k,options)=>'<label class="select"><select aria-label="'+k+'" data-input="'+k+'">'+options.map((x,i)=>'<option value="'+i+'" '+(i===p[k]?'selected':'')+'>'+x+'</option>').join('')+'</select>'+icon('down',15)+'</label>'
const price=id=>input('price:'+key(p,id),station(p,id).title+' · USD',cost(p,id))
const badges=items=>'<div class="stats" style="--n:'+items.length+'">'+items.map(([name,v])=>'<div><small>'+name+'</small><strong>'+v+'</strong></div>').join('')+'</div>'
function budget(){
 let {total,free,stages}=totals(p)
 return pair(kicker('Factory budget'),btn('quotes',icon('sliders',15)+' Edit costs','plain'))+
 '<div class="money">'+cash(total)+' <small>of $200,000</small></div><div class="barcost">'+stages.map((s,i)=>'<span title="'+phases[i][0]+' · '+cash(s)+'" style="width:'+s/Math.max(total,200000)*100+'%"></span>').join('')+'</div>'+
 pair(free>=0?'<strong>'+cash(free)+' free</strong>':bad(cash(-free)+' over'),'<span>Includes power system</span>','underbar')+
 (p.addons?sub(cash(extraTotal(p))+' in additional Shop tools is included in cost only.'):'' )+
 (free<20000?tip('Reserve under 10%','Keep at least $20,000 open for quotes. Defer the lathe, one battery or the steel room first.',true):'')
}
const machineItem=id=>{let a=station(p,id);return item('select:'+id,icon(a.icon,19),a.title,a.model,active(p,id)?cash(cost(p,id)):'Optional',rooms[a.room][3])}
const back=(cmd,t)=>btn(cmd,'<span class="flip">'+arrow+'</span>'+t,'plain back')
function roomsPane(){
 if(only>=0){
  const [title,size,area,color,info]=rooms[only]
  return back('floor','All rooms')+kicker('Room 0'+(only+1)+'  /  '+size+' ft  ·  '+area+' ft²')+'<h2>'+title+'</h2><p>'+info+'</p>'+rule+h('Equipment')+Object.keys(equipment).filter(k=>equipment[k].room===only).map(machineItem).join('')+
  tip('Check the real clearances','Dimensions are gross allocations. Check wall thickness, doors, service access, ventilation, egress and manufacturer setbacks against a measured plan.')+btn('flat','View floor plan','outline wide mt')
 }
 return budget()+rule+pair(h('Five work areas'),'<span class="tag">480 ft²</span>')+
 '<div class="roomlist">'+rooms.map(([title,size,area,color],i)=>item('room:'+i,'0'+(i+1),title,size+' ft',area+' ft²',color)).join('')+'</div>'+
 sub('Existing detached shell. Low walls reveal the rooms. Final partitions, independent air handling and safe access need site review.')+
 '<a href="room.html" class="version-link">'+icon('house')+'<span>Room builder<small>Place floor tiles and explore real materials</small></span>'+arrow+'</a>'+rule+h('What would you build?')+routes.map((v,i)=>item('route:'+i,icon(v[1]),v[0],v[2].length+' steps')).join('')+
 '<a class="version-link" href="bench.html#factory">'+icon('plan')+'<span>Single-room planner<small>Separate 240, 320 and 480 ft² comparisons</small></span>'+arrow+'</a>'+
 btn('sources','Sources & planning assumptions','outline wide mt')
}
function library(){
 return kicker('Station guide')+'<h2>Explore the machines</h2>'+sub('Choose a station to zoom in. Pull it apart or run its mechanism to see how it works.')+
 rooms.map(([name],i)=>'<div class="section mt">'+h(name)+Object.keys(equipment).filter(k=>equipment[k].room===i).map(machineItem).join('')+'</div>').join('')
}
function policy(id){
 if(id==='large')return '<div class="config">'+h('Polymer printer')+choices('large',[['none','Defer'],['big','BIG-60'],['meter','Meter']])+sub('The BIG-60 starts with a $10,500 allocation. The meter plan starts at $23,500.')+'</div>'
 if(id==='lathe')return '<div class="config">'+h('Round parts')+choices('lathe',[[false,'Outsource'],[true,'Add lathe']])+'</div>'
 if(['snow','finish'].includes(id))return '<div class="config">'+h('Steel printing')+choices('steel',[[false,'Outsource'],[true,'Reserve both']])+sub('Plan '+cash(cost(p,'snow'))+' for equipment and '+cash(cost(p,'finish'))+' for site-specific controls and outside finishing. Confirm the generator, taxes and support in writing.')+'</div>'
 return ''
}
function machinePane(){
 const id=selected,a=station(p,id),[kw,hrs]=load(p,id),inside=active(p,id)
 const method='Inspect'
 return back('all','All machines')+kicker('0'+(a.room+1)+'  /  '+rooms[a.room][0]+'  ·  Stage '+a.phase)+'<h2>'+a.title+'</h2><p class="sub modelname">'+a.model+'</p>'+
 ((demo||!inside)?'<section id="study"></section>':'')+
 badges([['Allowance',cash(cost(p,id))],['Avg. draw',num(kw,2)+' kW'],['Workday',num(hrs*kw,2)+' kWh']])+
 (!inside?tip('Outside this plan','This example is available to explore. Its price and energy are excluded until you add it.'):'')+
 (demo||!inside?'':btn('demo',icon('layers')+method+' in 3D','solid wide mt'))+
 (['router','saw','bench','cad','stock','dust'].includes(id)?'<a class="cart-example" href="build.html#'+({router:'cnc',saw:'sheet',stock:'sheet',dust:'batch'}[id]||'design')+'">'+icon('cube')+' Build a vacuum cart '+arrow+'</a>':'')+
 '<section class="lesson">'+h('What it unlocks')+'<p>'+a.action+'</p>'+h('First build')+'<p>'+a.make+'</p>'+h('What limits it')+'<p>'+a.limit+'</p></section>'+
 (id==='snow'?tip('Buying decision','The sponsored video discusses a sub-$10,000 target. The SnowX Standard Kit is listed at $5,299 during crowdfunding. A listing alone cannot establish US availability, an installed price or site approval.',true):'')+
 policy(id)+price(id)+(kw>0||id!=='stock'?loadRow(id):'')+
 sub('Average demand and hours are editable scenario inputs. Do not size a circuit from this estimate.')+
 (['large','prusa'].includes(id)?'<a class="version-link" href="'+factoryFitLink(p,id)+'">'+icon('print')+'Check print volume'+arrow+'</a>':'')+
 references(a.links)
}
function phasePane(){
 const a=phases[stage-1],tot=totals(p),sum=tot.stages.slice(0,stage).reduce((s,v)=>s+v,0)
 const items=Object.keys(catalog).filter(id=>catalog[id].phase===stage)
 return (tour<0?budget()+rule:'')+pair(kicker('Build sequence'),'<span class="tag">0'+stage+' / 06</span>')+
 '<div class="ticks">'+phases.map(([t],i)=>btn('stage:'+(i+1),i+1,'','title="'+t+'" aria-label="Stage '+(i+1)+'" aria-pressed="'+(stage===i+1)+'"')).join('')+'</div>'+
 '<h2>'+a[0]+'</h2>'+badges([['This stage','+'+cash(tot.stages[stage-1])],['To date',cash(sum)]])+
 (tour>=0?h(a[1]):'')+'<p>'+a[2]+'</p>'+
 items.map(id=>equipment[id]?machineItem(id):'<div class="provision">'+price(id)+sub(catalog[id].model)+'</div>').join('')+
 Object.entries(p.addons||{}).filter(([id])=>extras[id][2]===stage).map(([k,v])=>'<div class="provision">'+pair(h(extras[k][0]),'<b>'+cash(v)+'</b>')+sub('Budget only · no placement or power demand included')+'<a href="shop.html">View Shop</a></div>').join('')+
 (stage===3?policy('lathe'):stage===4?policy('large'):stage===5?policy('snow')+references(['video','snow','quote','powder','nitrogen']):stage===6?energyChoice():'')+
 tip('Before proceeding',a[3])+rule+h('Full purchase order')+phases.map(([name],i)=>btn('stage:'+(i+1),'<span>0'+(i+1)+' &nbsp; '+name+'</span><b>'+cash(tot.stages[i])+'</b>','phasecost','aria-pressed="'+(i+1===stage)+'"')).join('')+
 btn('download',icon('download')+' Save plan & energy data','outline wide mt')+btn('sources','Assumptions & sources','plain wide mt')
}
const routes=[
 ['Rolling vacuum cart','fan',[['cad','Measure the bucket rim, handle sweep and hose diameter. Define service space around the bought powerhead.'],['prusa','Print a short hose-rest coupon. Compare two clearances in Parts.'],['saw','Cut the plywood base and uprights to fit the measured bucket.'],['router','Repeat the handle slots and recesses with one template.'],['bench','Fit purchased locking casters. Check clearance and stability with the appliance unplugged. Use rated vacuum components.']],'build.html','Design the cabinet'],
 ['Custom drawer system','house',[['stock','Select pre-cut plywood and matching runners. Reserve a kit per drawer.'],['saw','Use one reference edge for paired sides. Dry-fit a square box.'],['router','Make a hardware template and check it on offcuts before committing the drawer fronts.'],['prusa','Fit a removable divider foot. Test clearances before printing a set.'],['bench','Verify slide travel, gaps and repeatability. Record the result against the drawing.']],'parts.html?part=foot','Test the divider foot'],
 ['Replacement housing','cube',[['cad','Capture the appliance mounting pattern and two reference surfaces. Keep bought safety components intact.'],['prusa','Make one corner with its mounting features. Fit it to the unpowered assembly.'],['large','Print the full shell only if a service seam is impractical. Test the assembled envelope.'],['mill','Machine the loaded mounting interface as a separate aluminum plate.'],['bench','Inspect dimensions, remove sharp edges and confirm service access. Have any functional electrical assembly reviewed.']],'housing-fit','Open print envelope'],
 ['Stainless cabinet pull','layers',[['prusa','Test three grip shapes in plastic against an actual drawer.'],['snow','Compare a bureau sample with a machined version. Keep the part and supports inside the qualified build envelope.'],['finish','Outsource finish work and check fit, surfaces and dimensional results.'],['bench','Fit the approved sample to a test front and check finger clearance.']],'parts.html','Open Parts']
]
let route=-1,step=0
function routePane(){
 const [title,ic,seq,url,cta]=routes[route],id=seq[step][0]
 return back('floor','All projects')+kicker('Project  /  Step '+(step+1)+' of '+seq.length)+'<h2>'+title+'</h2>'+tip(station(p,id).title,seq[step][1])+
 (active(p,id)?'':tip('Outsourced step','This station is excluded from your price. Its model demonstrates the supplier’s role.'))+
 btn('select:'+id,icon('book')+' Machine details','outline wide mt')+rule+h('Build sequence')+seq.map(([k],i)=>item('step:'+i,String(i+1),station(p,k).title,i===step?'In view':'','',i===step?'#d94e17':'#51647b')).join('')+'<a class="version-link" href="'+(url==='housing-fit'?factoryFitLink(p,id==='prusa'?'prusa':'large','shell'):url)+'">'+icon(ic)+cta+arrow+'</a>'
}

function loadRow(id){
 const [kw,hrs,start]=load(p,id),nm=station(p,id).title
 return '<div class="loadrow">'+pair('<strong>'+nm+'</strong>','<span>'+num(kw*hrs,2)+' kWh</span>')+'<div class="edits">'+input('kw:'+id,'Avg. kW',kw,99,.01)+input('hrs:'+id,'Hours',hrs,24)+input('start:'+id,'Start (0–23)',start,23)+'</div></div>'
}
const summaryEnergy=()=>badges([['Demand',num(day.load)],['Solar',num(day.solar)],['Grid import',num(day.grid,2)]])
function energyChoice(){
 let t=totals(p)
 const cells=p.solar*2.5
 return '<div class="config">'+pair(h('Solar array'),'<strong>'+cash(t.pv)+'</strong>')+
 choices('solar',[[0,'Grid'],[4,'4 kW'],[8,'8 kW'],[12,'12 kW']])+
 sub(cells?cells+' × 400 W panels · '+(cells*21)+' ft² before spacing · '+num(1569*p.solar,0)+' kWh/yr at reference yield.':'Use utility power. No on-site generation.')+
 pair(h('Battery capacity'),'<strong>'+cash(t.bank)+'</strong>','mt')+
 choices('batteries',[[0,'None'],[1,'13.5 kWh'],[2,'27 kWh']])+
 sub('Installed planning rates before incentives. Extra capacity shares the same inverter limit.')+(tab==='Energy'&&p.batteries>0?tip('What storage changes','This workday draws '+num(modelDay({...p,batteries:0}).grid,2)+' kWh without storage and '+num(day.grid,2)+' kWh with this battery. '+(p.batteries===1?'Doubling storage would bring imports to '+num(modelDay({...p,batteries:2}).grid,2)+' kWh.':'')):'')+'</div>'
}
function plot(){
 const max=Math.max(1,day.peak,day.maxPV)
 const line=k=>day.rows.map((r,i)=>(i?'L':'M')+(i*12+6)+' '+(90-80*r[k]/max)).join(' ')
 return '<div class="chartbox"><div class="legend"><span>Demand</span><span>Solar</span><span>Grid</span></div>'+
 '<svg class="schedule" viewBox="0 0 288 108" role="img" aria-label="Hourly power usage in kilowatts">'+
 [10,30,50,70,90].map(y=>'<path d="M0 '+y+'h288" stroke="#dce3e8" stroke-width=".8"/>').join('')+
 day.rows.map((r,i)=>'<rect x="'+(12*i+1)+'" y="'+(90-80*r.grid/max)+'" width="10" height="'+80*r.grid/max+'" fill="#beace3"/>').join('')+
 '<path d="'+line('solar')+' L282 90H6Z" fill="#ffc34a45"/><path d="'+line('solar')+'" fill="none" stroke="#e99800" stroke-width="2.3"/><path d="'+line('load')+'" fill="none" stroke="#24445d" stroke-width="2.1"/>'+
 '<line id="needle" x1="150" x2="150" y1="4" y2="91" stroke="#e54618" stroke-width="1.7"/>'+
 [0,6,12,18,23].map(h=>'<text x="'+(h*12+6)+'" y="104" text-anchor="middle" fill="#586777" font-size="10" font-family="Mono">'+h+'</text>').join('')+
 '<text x="0" y="8" fill="#526373" font-size="9" font-family="Mono">'+num(max)+' kW</text></svg></div>'
}
function hourly(f){
 time=Math.min(23,Math.floor(f*24))
 const r=day.rows[time],at=$('#clock'),marker=$('#needle')
 if(!at||at.dataset.hour===String(time))return
 at.dataset.hour=time
 const state=r.charge>.001?'Charging '+num(r.charge,2)+' kW':r.out>.001?'Discharging '+num(r.out,2)+' kW':day.store?'Battery idle':'No battery'
 const text=hour(time)+'  /  '+num(r.load,2)+' kW shop  ·  '+num(r.solar,2)+' kW solar'
 at.textContent=text
 $('#clockSub').textContent=state+'  ·  '+num(r.grid,2)+' kW from grid'+(r.spill>.01?'  ·  '+num(r.spill,2)+' kW surplus':'')
 $('#clockLive').textContent=r.on.map(id=>station(p,id).title).join(' · ')||'No scheduled work'
 $('#store').textContent=day.store?num(r.soc,2)+' kWh above reserve at hour end':'No stored energy'
 marker.setAttribute('x1',time*12+6);marker.setAttribute('x2',time*12+6)
 $('#sceneTitle p').textContent=hour(time)+'  ·  '+num(r.solar,1)+' kW solar  ·  '+num(r.load,1)+' kW load'
}
let shiftBackup=null
function coverage(){
 const labels=[...new Set(day.gaps.map(g=>g.label))]
 return tip('Support hours missing',labels.map(k=>k+' at '+hour(day.gaps.find(g=>g.label===k).h)).join(' · ')+'. Edit the workday to cover every active job and any required extra time. The planner checks time overlap only.',true)
}
function propose(){
 const {base,best,changes,tested}=scenario()
 const intro=base.short?coverage():
  sub('Compared '+tested+' schedules for the mill and polymer printers. New runs must fit between 08:00 and 18:00. Duration and kW stay fixed. Shifts must stay within site utility hours. The search minimizes grid imports on repeating days without raising your scheduled hourly peak. Each schedule starts and ends with the same battery charge.')
 const details=changes.length?changes.map(({id,t,s})=>pair('<b>'+station(p,id).title+'</b>','<span>'+hour(t)+' → '+hour(s)+'</span>','mt')).join('')+tip('Trade-off','Review staffing, job dependencies and ventilation before accepting a shift. This schedule changes energy timing only.'):(base.short?'':tip('Keep your schedule','No tested alternative reduced imports or peak with your current settings.'))
 const delta=base.grid-best.grid
 const savings=base.grid>.005&&delta>.005?tip('Repeat-day savings',num(delta,2)+' kWh less grid energy per day ('+num(100*delta/base.grid,1)+'%). No change to total workday demand.'):''
 dialog('Shift flexible jobs',intro+badges([['Now · kWh',num(base.grid,2)],['After · kWh',num(best.grid,2)],['Peak · kW',num(best.peak,2)]])+savings+details+
 '<div class="dock">'+btn('close','Close','outline')+(changes.length?btn('shift','Apply hours','solid'):'')+(shiftBackup?btn('undoshift','Undo shift','outline'):'')+'</div>')
}
function energyPane(){
 const first=modelDay(p,6,{repeat:false}),t=totals(p),peak=day.rows.find(r=>r.load===day.peak)
 const pvOptions=[0,4,8,12].map(s=>{const a=modelDay({...p,solar:s});return btn('opt:solar:'+s,'<b>'+s+' kW</b><span>'+num(a.solar)+'</span><span>'+num(a.grid)+'</span><span>'+num(a.spill)+'</span>','comp','aria-pressed="'+(p.solar===s)+'"')}).join('')
 return pair(kicker('Repeat day  /  kWh'),btn('propose',icon('chart',16)+' Optimize hours','plain'))+
 summaryEnergy()+plot()+'<div class="hourly"><strong id="clock"></strong><small id="clockSub"></small><small id="store"></small><small id="clockLive"></small></div>'+
 sub('Move the time slider to see energy flow. Amber shows solar and reserve, teal shows stored energy, orange feeds tools and purple connects the grid.')+
 (day.store?tip('Battery carryover','This model repeats the same weather and jobs. Each day starts and ends with '+num(day.start,2)+' kWh above reserve. A first day starting at reserve would import '+num(first.grid,2)+' kWh.'): '')+
 (day.short?coverage():'')+energyChoice()+
 pair(h('Total project'),t.free<0?bad(cash(t.total)):'<strong>'+cash(t.total)+'</strong>','mt')+sub(cash(Math.abs(t.free))+(t.free<0?' over budget.':' remaining.'))+
 (p.solar>=8?tip('Check usable roof area','A 480 ft² roof may fall short after access paths, edges, shade and orientation. Consider the home roof or a separate canopy. The model shows a separate array. Structural work is extra.'):'')+
 rule+h('Tampa solar conditions')+sub('Regional scenario. Choose a monthly average, then reduce output to stress-test cloudy days.')+
 '<div class="mt">'+select('month',months)+'</div>'+choices('weather',[[25,'25%'],[50,'50%'],[75,'75%'],[100,'100%']])+
 '<div class="mt">'+h('Compare repeating days in kWh')+sub('With the selected battery and work schedule')+'</div>'+
 '<div class="comp legendrow"><span>Array</span><span>Solar</span><span>Import</span><span>Spare</span></div>'+pvOptions+
 tip('Where the energy goes',num(day.direct,2)+' kWh goes directly to work. '+num(day.charge,2)+' kWh goes to storage, which returns '+num(day.out,2)+' kWh to loads. '+num(day.spill,2)+' kWh remains for export or curtailment. No export credit is assumed.')+
 rule+h('What stays on in an outage?')+sub('kW measures power at one moment. kWh measures energy over time. A steady 1 kW for four hours uses 4 kWh. The battery must meet both requirements. Controls below use a Powerwall 3 as the rating example.')+
 input('essential','Critical load · kW',p.essential,25,.1,.1)+
 '<h4 class="mt">Minimum charge to protect</h4>'+choices('reserve',[10,20,30,40].map(v=>[v,v+'%']))+
 '<h4 class="mt">Example inverter limit · kW</h4>'+choices('limit',[5.8,7.6,10,11.5].map(v=>[v,v]))+
 tip(!day.store?'Grid only during production':day.runtime?num(day.runtime)+' h from full at '+num(p.essential)+' kW':'Load exceeds inverter limit',
 (day.store?'With '+num(day.usable)+' kWh above reserve and modeled discharge losses. ':'No battery backup is modeled. ')+
 'The scheduled hourly peak is '+num(day.peak,2)+' kW at '+hour(peak.h)+'. '+(day.store&&day.peak>p.limit?'Shed loads before attempting backup. ':'')+'Preserve protective ventilation and safe shutdown loads. Verify starting current, transfer equipment and circuit limits with the installer.',!!day.store&&(!day.runtime||day.peak>p.limit))+
 rule+h('What consumes the most?')+sub('Ranked by daily kWh. Select any row to adjust hours or draw.')+
 [...day.ids].sort((a,b)=>{let u=load(p,a),v=load(p,b);return v[0]*v[1]-u[0]*u[1]}).map(id=>{let [w,t]=load(p,id);return btn('editday:'+id,'<span>'+station(p,id).title+'<small>'+num(w,2)+' kW × '+t+' h</small></span><b>'+num(w*t,2)+'</b>','phasecost')}).join('')+
 tip('How to use the estimate','An example busy day, excluding household loads. Change each input to match a meter log. Move flexible jobs into solar hours and avoid overlapping large loads. Reserve grid capacity for safety systems.')+
 '<details class="refs"><summary>Dispatch assumptions</summary>'+sub('The model repeats the same 24 hours until the battery finishes at its starting charge. The first-day comparison starts at the reserve floor. Solar meets demand first, charges storage up to 5 kW, then spills. The grid covers shortages after discharge. Storage assumes a Powerwall 3 reference at 89% round-trip efficiency with equal loss factors. Backup hours assume a separate full battery, no sun and no idle loss. With no panels, the model never charges from the grid.')+
 sub('The AC yield already includes modeled system losses. An illustrative daylight curve runs from 06:00 to 18:00 with no hourly weather forecasts. Panel area uses 21 ft² each. This calculation omits startup transients, tariffs, standby and building loads outside the entered schedule. It cannot validate equipment or guarantee outage operation.')+'</details>'+
 references(['sun','pv','cells','tesla','storage'])+btn('download',icon('download')+' Export workday CSV','outline wide mt')
}
function editLoads(focus){
 dialog('Workday schedule',sub('Enter average input during each active hour and a start hour. Runs may cross midnight. Set duration to zero for idle stations. Include cooling, ventilation and ancillary equipment. The desktop pair uses one combined draw.')+
 '<div id="loadlist">'+Object.keys(catalog).filter(k=>active(p,k)&&load(p,k)&&k!=='stock').map(id=>'<div id="load-'+id+'">'+loadRow(id)+'</div>').join('')+'</div>'+sub('A support allowance is a placeholder until the vendor confirms the generator, filtration and other loads.')+
 '<div class="dock">'+btn('resetloads','Default hours','outline')+btn('close','Done','solid')+'</div>')
 if(focus)$('#load-'+focus)?.scrollIntoView({block:'center'})
}
function quotes(){
 dialog('Equipment & site costs',sub('The six stages use planning allowances in USD for an existing detached building. Enter actual package quotes as they arrive. Exclude duplicate freight or tax from the startup pool.')+
 Object.keys(catalog).filter(id=>active(p,id)).map(id=>price(id)+(catalog[id].model&&['site','launch'].includes(id)?sub(catalog[id].model):'')).join('')+rule+h('Power system')+input('perW','Installed solar · USD / W',p.perW,50,.01)+input('perKwh','Installed storage · USD / kWh',p.perKwh,5000,.1)+
 '<div class="dock">'+btn('resetprices','Reset costs','outline')+btn('close','Done','solid')+'</div>')
}
function download(){
 const t=totals(p),d=modelDay(p)
 const rows=[['Atlas Works','USD','24 x 20 ft existing shell','Concept assumptions only'],['Budget',200000],['Plan',t.total],['Unallocated',t.free],[],['Stage','Name','Allowance USD','Model','Avg kW','Hours','Start','kWh']]
 for(let n=1;n<=5;n++)for(const id of Object.keys(catalog).filter(k=>active(p,k)&&catalog[k].phase===n)){
  const a=station(p,id),l=load(p,id);rows.push([n,a.title,cost(p,id),a.model,...(l?[...l,l[0]*l[1]]:[])])
 }
 for(const [k,v] of Object.entries(p.addons||{}))rows.push([extras[k][2],extras[k][0],v,'Shop · budget only'])
 rows.push([6,'Solar',t.pv,p.solar+' kW'],[6,'Storage',t.bank,d.store+' kWh'],[],['Room','ft','gross ft²','Use'],...rooms.map(([title,ft,area,c,info])=>[title,ft,area,info]),[],['Battery kWh above reserve','Beginning',d.start.toFixed(4),'End',d.end.toFixed(4)],['Repeating workday',months[p.month],p.weather+'% weather','Reserve '+p.reserve+'%','Inverter '+p.limit+' kW'],['Hour','Load kW','Solar kW','Direct','Grid import','Charge','Discharge','Surplus','Stored above reserve kWh','Stations'])
 for(const r of d.rows)rows.push([hour(r.h),...[r.load,r.solar,r.direct,r.grid,r.charge,r.out,r.spill,r.soc].map(x=>x.toFixed(4)),r.on.map(k=>station(p,k).title).join(' / ')])
 rows.push([],['Day kWh',d.load.toFixed(2),d.solar.toFixed(2),d.direct.toFixed(2),d.grid.toFixed(2),d.charge.toFixed(2),d.out.toFixed(2),d.spill.toFixed(2)],[],['Sources'],...Object.values(sources))
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Atlas-Works-Factory.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

let context=false,study,track='exterior',solo='',viewTrack='exterior',focused=false
const modesForStudy=[['exterior','Built'],['operate','Operate'],['explode','Explode']]
const tracks=()=>modesForStudy.map(([id,title])=>btn('track:'+id,title,'','aria-pressed="'+(viewTrack===id)+'"')).join('')
const actions=()=>study.nodes.map((n,i)=>btn('piece:'+n.id,'<small>'+String(i+1).padStart(2,'0')+'</small>'+n.label,'','aria-pressed="'+(n.id===solo)+'"')).join('')
function describe(f){
 if(!study)return
 const n=study.nodes.find(o=>o.id===solo)
 const title=n?n.label:viewTrack==='operate'?'In motion':viewTrack==='explode'?'Assembly sequence':'Explore the model'
 const msg=n?n.description:viewTrack==='operate'?study.rig.line.filter(step=>step.at<=f).at(-1)?.msg:viewTrack==='explode'?
 (f<.14?'Scrub to separate the assemblies.':f<.94?'Follow each assembly as it separates. Select a part to isolate it.':'Select a label or a part to see what it does.'):'Drag to orbit. Select a part for a closer look, or choose Operate to see the mechanism.'
 for(const [sel,text] of [['#studyHeading',title],['#studyText',msg],['#caption',n?n.label:msg]]){
  const el=$(sel)
  if(el&&el.textContent!==text)el.textContent=text
 }
 if(viewTrack==='operate'&&study.rig.metrics&&$('#axisRow')){
  $('#axisRow').hidden=!!n
  const values=study.rig.values
  $$('#axisRow output').forEach((el,i)=>{
   const v=(Math.abs(values[i])<.05?0:values[i]).toFixed(1)
   if(el.textContent!==v)el.textContent=v
  })
 }
 const jump=$('#chapters')
 if(jump){
  const at=study.rig.line.findLastIndex(ch=>ch.at<=f)
  if(jump.dataset.active!==String(at)){
   jump.dataset.active=at
   Array.from(jump.children).forEach((el,i)=>el.setAttribute('aria-pressed',at===i))
  }
 }
 const ghost=$('#ghost')
 if(ghost){
  ghost.hidden=!solo
  ghost.setAttribute('aria-pressed',context)
  const label=context?'Isolate part':'See in context'
  if(ghost.textContent!==label)ghost.textContent=label
 }
 const badge=$('#returnStudy')
 if(badge)badge.hidden=!solo
}
function displayStudy(){
 const target=$('#study')
 if(!target)return
 const refs=photographs(selected,p)
 const limited=['snow','finish','dust'].includes(selected)
 const desc=limited?'Conceptual internals and motion. No site or process qualification.':'Illustrative geometry and motion. Timing and clearances are approximate.'
 target.innerHTML='<div class="readout" aria-live="polite"><b id="studyHeading"></b><p id="studyText"></p></div>'+
 (viewTrack==='operate'&&study.rig.metrics?'<div id="axisRow"><small>Simulated travel</small><div>'+study.rig.metrics.map(k=>'<span>'+k+'<output></output></span>').join('')+'</div></div>':'')+
 btn('context','See in context','outline wide','id="ghost" hidden')+
 (viewTrack==='operate'?'<div id="chapters" role="group" aria-label="Jump to a motion phase">'+study.rig.line.map(({at,msg},i)=>btn('seek:'+i,'<b>'+String(i+1).padStart(2,'0')+'</b>'+Math.round(at*100)+'%','','aria-label="Phase '+(i+1)+' · '+msg+'" title="'+msg+'"')).join('')+'</div>':'')+
 '<div class="partlist">'+actions()+'</div>'+
 (refs.length?btn('photo','<img alt="" src="'+refs[0].photo+'"><span>Reference '+(refs.length>1?'photos':'photo')+'<small>'+refs[0].name+'</small></span>'+arrow,'picture-button'):'')+
 '<p class="modelnote">'+desc+'</p>'
 describe(motion.value)
}
function pickPart(id,pause=true){
 if(!study)return
 if(pause)motion.stop()
 solo=solo===id?'':id
 focused=false
 if(!solo)context=false
 screen.isolate(solo,context)
 $$('#study .partlist button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.do==='piece:'+solo))
 document.body.classList.toggle('isolated',!!solo)
 describe(motion.value)
 $('#detailMode').textContent='Close-up'
 if($('#study')&&pause){if(small.matches)window.scrollTo(0,0);else $('#scroll').scrollTop=0}
}
function openPhoto(){
 motion.set(motion.value,false);screen.spread(motion.value)
 const photos=photographs(selected,p)
 dialog('Reference '+(photos.length>1?'photos':'photo'),photos.map(({by,photo,url,name,hint})=>'<figure class="sourcephoto"><img src="'+photo+'" alt="'+name+'"><figcaption><b>'+name+'</b><p>'+hint+'</p><a target="_blank" rel="noopener noreferrer" href="'+url.replaceAll('&','&amp;')+'">Photo · '+by+' ↗</a></figcaption></figure>').join('')+sub('Study models simplify hidden parts, travel and materials. Use the manufacturer’s drawings for dimensions and service.'))
}

const screen=viewer(id=>{
 if(study){
  if(id?.startsWith('part-')||solo)pickPart(id||'')
  return
 }
 if(route>=0||tour>=0)return
 if(id)pick(id)
 else if(selected)go('Rooms')
})
const motion=timeline(pull,{label:'Pull apart',from:'Reassemble',to:'Pull apart',duration:2900,apply(f,busy){
 if(study&&solo&&!context)pickPart('',false)
 screen.spread(f,busy)
 if(study)describe(f)
 if(tab==='Energy')hourly(f)
}})
function pick(id){
 if(!equipment[id])return
 route=tour=-1;tab='Machines';only=-1;selected=id;stage=6;flat=false;demo=true;track='exterior'
 document.body.classList.remove('expanded')
 render()
}
function go(v,phase){
 tab=v;stage=phase??(v==='Stages'?1:6);flat=false;selected='';demo=false;only=route=tour=-1
 document.body.classList.remove('expanded');render()
}
function render(keep=false){
 const energy=tab==='Energy',journey=route>=0,walk=tour>=0,ph=tab==='Stages',phase=ph?stage:6
 const hit=journey?routes[route][2][step][0]:selected
 const inspect=!!hit&&(demo||journey||!active(p,hit)),moving=inspect||energy,was=previous
 viewTrack=journey?(['saw','router','lathe','prusa','large','dust','finish','snow','mill'].includes(hit)?'operate':'explode'):track
 document.body.classList.toggle('assembled',inspect&&viewTrack==='exterior')
 const {perW,perKwh,prices,...powerInputs}=p
 const keyDay=energy&&JSON.stringify(powerInputs)
 if(energy&&day?.key!==keyDay){day=modelDay(p);day.key=keyDay}
 if(!keep){$('#scroll').scrollTop=0;if(small.matches)window.scrollTo(0,0)}
 document.body.classList.toggle('moving',moving)
 document.body.classList.toggle('power',energy)
 document.body.classList.toggle('spot',inspect)
 $('#present').innerHTML=icon(walk?'x':'play',16)+(walk?'End tour':'Present')
 $('#tabs').innerHTML=['Rooms','Machines','Stages','Energy'].map(t=>btn('tab:'+t,t,'','aria-pressed="'+(tab===t)+'"')).join('')
 let modes=energy?'':inspect?btn(journey?'floor':active(p,hit)?'exit':'all',icon('cube',16)+(journey?'Factory':active(p,hit)?'In room':'Machines')):hit?btn('floor',icon('plan',16)+'All rooms')+btn('demo',icon('layers',16)+'Isolate','','aria-pressed="true"'):btn('iso',icon('cube',16)+'3D view','','aria-pressed="'+!flat+'"')+btn('flat',icon('plan',16)+'Floor plan','','aria-pressed="'+flat+'"')
 if(inspect&&!journey)modes=tracks()
 $('#modes').innerHTML=modes;$('#modes').hidden=!modes
 $('#sceneTitle').innerHTML='<h1>'+(energy?'Power flow':hit?station(p,hit).title:only>=0?rooms[only][0]:'Five-room reference')+'</h1><p>'+(energy?'Tampa · Solar and storage':inspect?station(p,hit).model:hit?'Station  /  '+rooms[station(p,hit).room][0]:ph?'Stage 0'+stage+'  /  '+phases[stage-1][0]:only>=0?rooms[only][1]+' ft  ·  '+rooms[only][2]+' ft²':'24 × 20 ft  ·  '+Object.keys(equipment).filter(id=>active(p,id)).length+' stations  ·  5 rooms')+'</p>'
 $('#help').textContent=flat?'Select a station to inspect':'Drag to orbit · Select a station'
 $('[data-do=tags]').hidden=moving&&viewTrack!=='explode'||energy
 if(journey){
  panel.innerHTML=routePane()
  foot.innerHTML=btn(step===0?'floor':'step:'+(step-1),step?'Back':'Exit','outline')+btn(step+1<routes[route][2].length?'step:'+(step+1):'floor',step+1<routes[route][2].length?'Next step '+arrow:'Finish','solid wide')
 }else if(energy){
  panel.innerHTML=energyPane()
  foot.innerHTML=btn('editday',icon('sliders',16)+' Edit workday','outline wide')+btn('quotes',cash(totals(p).total),'solid wide')
 }else if(ph){
  panel.innerHTML=phasePane()
  foot.innerHTML=btn(stage===1?'floor':'stage:'+(stage-1),stage===1?'Exit':'Back','outline')+btn(stage===6?'tab:Energy':'stage:'+(stage+1),stage===6?'Explore energy '+arrow:'Stage 0'+(stage+1)+' '+arrow,'solid wide')
 }else if(hit){
  panel.innerHTML=machinePane()
  foot.innerHTML=btn('all',icon('grid',16)+' Machines','outline')+btn(inspect?(active(p,hit)?'exit':'floor'):'demo',inspect?'Back to floor':'Inspect in 3D '+arrow,'solid wide')
 }else{
  panel.innerHTML=tab==='Machines'?library():roomsPane()
  foot.innerHTML=btn('sources',icon('book',18),'outline','aria-label="Sources and assumptions" title="Sources and assumptions"')+btn('tab:Stages','Walk the six stages '+arrow,'solid wide')
 }
 pull.hidden=!moving||inspect&&viewTrack==="exterior"
 const marker=JSON.stringify(moving?[energy?'energy':hit,p.large,keyDay,inspect&&viewTrack]:[flat,phase,only,p.large,p.steel,p.lathe,p.omit])
 const changed=marker!==was
 if(changed){
  motion.stop();study=null;context=false;solo='';focused=false
  document.body.classList.remove('isolated')
  $('#detailMode').textContent='Close-up'
  $('#returnStudy').hidden=true
 }
 if(moving){
  const run=viewTrack==='operate',name=energy?'Time of day':run?'Cycle':'Explode'
  pull.dataset.clock=String(energy);pull.dataset.duration=energy?14800:run?8900:3400
  pull.dataset.from=energy?'Rewind day':run?'Rewind cycle':'Reassemble'
  pull.dataset.to=energy?'Play day':run?'Run cycle':'Pull apart'
  pull.querySelector('span').textContent=name;pull.querySelector('input').setAttribute('aria-label',name)
  if(changed){
   screen.build('lab','iso',{retain:energy&&was?.startsWith('["energy"'),buildScene:root=>energy?energyView(root,p,day):(study=machineView(root,p,hit,viewTrack))})
   motion.set(energy?(time+.5)/24:0)
   if(!energy&&viewTrack!=='exterior')motion.run(1,true)
  }
  if(energy)hourly(motion.value)
  else{if(!journey)displayStudy();describe(motion.value)}
 }else{
  if(changed)screen.build('factory',flat?'flat':'iso',{buildScene:root=>workshop(root,p,phase,flat,only)})
  if(!keep&&(hit||!changed)||changed&&hit)screen.aim(hit)
 }
 previous=marker
 $('#tools [data-do="expand"]').innerHTML=icon(document.body.classList.contains('expanded')?'collapse':'expand')
}
panel.addEventListener('pointerdown',e=>{
 const plot=e.target.closest('.schedule')
 if(plot){const box=plot.getBoundingClientRect();motion.set((e.clientX-box.left)/box.width)}
})
function handle(op){
 const [doit,a,b]=op.split(':')
 switch(doit){
 case 'floor':go('Rooms');break
 case 'room':only=+a;flat=true;render();break
 case 'select':pick(a);break
 case 'tab':go(a);break
 case 'track':
  track=a;demo=true;render()
  if(history.replaceState)history.replaceState(null,'','#'+selected+(track==='exterior'?'':'/'+track))
  break
 case 'seek':
  if(study?.rig.line[+a]){
   if(solo&&!context)pickPart('',false)
   motion.set(study.rig.line[+a].at)
  }
  break
 case 'context':
  if(study&&solo){context=!context;screen.isolate(solo,context);describe(motion.value)}
  break
 case 'photo':openPhoto();break
 case 'piece':pickPart(a||'');break
 case 'detail':
  if(!study)break
  if(solo)pickPart('')
  focused=!focused
  if(focused)screen.closeUp();else screen.reset()
  $('#detailMode').textContent=focused?'Full view':'Close-up'
  break
 case 'demo':demo=true;track='exterior';render();break
 case 'exit':demo=false;render();break
 case 'all':go('Machines');break
 case 'flat':case 'iso':flat=doit==='flat';render(true);break
 case 'stage':stage=+a;render();break
 case 'route':step=0;route=+a;render();break
 case 'step':step=+a;render();break
 case 'tour':if(tour>=0)go('Rooms');else{go('Stages');tour=1;render()}break
 case 'index':location.href='bench.html#index';break
 case 'opt':p[a]=typeof p[a]==='boolean'?b==='true':a==='large'?b:+b;save();render(true);break
 case 'editday':editLoads(a);break
 case 'propose':propose();break
 case 'shift':{
  const {changes}=scenario();shiftBackup=structuredClone(p.loads)
  for(const {id,s} of changes){const [w,h]=load(p,id);p.loads[key(p,id)]=[w,h,s]}
  save();modal.close();render();note('Workday changed. Undo from Optimize hours.');break
 }
 case 'undoshift':p.loads=shiftBackup;shiftBackup=null;save();modal.close();render();break
 case 'quotes':quotes();break
 case 'resetprices':p.prices={};p.perW=2.02;p.perKwh=889;save();render(true);quotes();break
 case 'resetloads':shiftBackup=null;p.loads={};save();render(true);editLoads();break
 case 'sources':dialog('Evidence & limits',sub('Planning model for an existing 24 × 20 ft detached building. Excludes land, construction of the shell, structural alterations, paid labor to run the shop, permits beyond the allowances, and separate canopy construction. Room sizes are gross. Machines and internal mechanisms are illustrative. Obtain site-specific quotes and professional approvals before committing funds.')+tip('What the numbers mean','Equipment allowances include accessories. Hours and average kW are editable examples. Safety and utility sizing require actual equipment data. The projections assume no credits or tax incentives.')+sourceList(['video','quote','snow','powder','nitrogen','dust','air','aisle','guard','fluid','prusa','meter','big','router','mill','lathed','lathe','sun','pv','cells','tesla','storage']));break
 case 'download':download();break
 case 'close':modal.close();break
 case 'tags':tags=!tags;screen.labels(tags);$('[data-do=tags]').setAttribute('aria-pressed',tags);break
 case 'reset':if(solo)pickPart('');else screen.reset();focused=false;$('#detailMode').textContent='Close-up';break
 case 'expand':{const expanded=document.body.classList.toggle('expanded'),el=$('[data-do=expand]');el.innerHTML=icon(expanded?'collapse':'expand');el.setAttribute('aria-label',expanded?'Restore viewer':'Expand viewer');if(small.matches)window.scrollTo(0,0);break}
 case 'plus':case 'minus':screen.zoom(doit==='plus'?1.22:1/1.22);break
 }
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-do]');if(button)handle(button.dataset.do)})
document.addEventListener('keydown',e=>{
 if(modal.open||e.target.matches('input,select'))return
 if(e.key==='Escape'){if(solo)pickPart('');else if(document.body.classList.contains('expanded'))handle('expand');else if(demo&&active(p,selected))handle('exit');else go('Rooms')}
 if(tour>=0&&e.target.tagName!=='CANVAS'&&['ArrowRight','ArrowLeft'].includes(e.key))handle('stage:'+Math.max(1,Math.min(6,stage+(e.key==='ArrowRight'?1:-1))))
})
document.addEventListener('change',e=>{
 const el=e.target
 if(!el.dataset.input)return
 const [k,id]=el.dataset.input.split(':'),n=+el.value
 if(!el.checkValidity()||el.value===''){el.value=el.defaultValue;note('Use a value from '+el.min+' to '+el.max+' in steps of '+el.step);return}
 if(k==='price')p.prices[id]=n
 else if(['kw','hrs','start'].includes(k)){
  shiftBackup=null;const arr=[...load(p,id)];arr[['kw','hrs','start'].indexOf(k)]=n;p.loads[key(p,id)]=arr
  if(el.closest('.loadrow'))el.closest('.loadrow').querySelector('.split span').textContent=num(arr[0]*arr[1],2)+' kWh'
 }else p[k]=n
 save();render(true)
})
// Use fragment links to share specific views without carrying local quotes.
function routeByHash(){
 const [k,studyTrack]=location.hash.slice(1).split('/')
 if(k==='energy')go('Energy')
 else if(k==='stages')go('Stages')
 else if(Object.hasOwn(equipment,k)){track=modesForStudy.some(([key])=>key===studyTrack)?studyTrack:'exterior';selected=k;demo=true;tab='Machines';tour=route=-1;render()}
 else go('Rooms')
}
window.addEventListener('hashchange',routeByHash)
routeByHash()

window.addEventListener('pageshow',e=>{if(e.persisted&&saveOK&&version.stale())location.reload()})
