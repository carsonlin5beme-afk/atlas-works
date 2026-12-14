import {cue} from './experience.js'
import {study,readings} from './gravity.js'
import {saveChanged} from './preferences.js'
import {icon} from './icons.js'
import {viewer} from './viewer.js'
import {timeline} from './motion.js'
import {clean,active,station} from './works-data.js'
import {initialLot,valid,takeoff,connected,finishes,lotScene,gravityScene,fall} from './lot.js'
const $=q=>document.querySelector(q),store='atlas-lot-v1'
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
let p=initialLot(),factory=clean(),history=[],future=[],height=4,mode=location.hash==='#gravity'?'gravity':'room',tab=mode==='gravity'?'Gravity':'Plot',timeout,prior=''
try{const saved=JSON.parse(localStorage.getItem(store));if(valid(saved))p=saved;factory=clean(JSON.parse(localStorage.getItem('atlas-factory-6')))}catch{}
const btn=(op,t,cls='',on=null)=>'<button class="'+cls+'" data-do="'+op+'" '+(on===null?'':'aria-pressed="'+on+'"')+'>'+t+'</button>'
const choices=(k,opts,v)=>'<div class="optiongrid" style="--n:'+opts.length+'">'+opts.map(([x,t])=>btn(k+':'+x,t,'',x===v)).join('')+'</div>'
const h=t=>'<h3>'+t+'</h3>',sub=t=>'<p class="sub">'+t+'</p>',rule='<div class="rule"></div>',fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:1})
const tip=(a,t)=>'<div class="tip"><h4>'+a+'</h4>'+sub(t)+'</div>'
const note=t=>{clearTimeout(timeout);$('#toast').textContent=t;timeout=setTimeout(()=>$('#toast').textContent='',3500)}
const show=viewer(id=>{if(id&&mode!=='panel')toggle(+id.slice(4))})
const motion=timeline($('#pull'),{label:'Pull apart',from:'Reassemble',to:'Pull apart',apply:(f,busy)=>{
 show.spread(f,busy)
 if(mode==='gravity')readings(p,height,f)
}})
window.addEventListener('pageshow',e=>{if(e.persisted){try{factory=clean(JSON.parse(localStorage.getItem('atlas-factory-6')));draw()}catch{}}})
const record=()=>{future.length=0;history.push(structuredClone(p));if(history.length>60)history.shift()}
function toggle(n){
 const tiles=p.tiles.includes(n)?p.tiles.filter(t=>t!==n):[...p.tiles,n]
 if(!connected(tiles,p)){cue('reject');return note('Keep one room connected along its edges.')}
 const add=tiles.length>p.tiles.length
 record();p.tiles=tiles;cue(add?'place':'remove');draw()
 if(add)show.seat('tile'+n)
}
const stats=entries=>'<div class="stats">'+entries.map(([title,value])=>'<div><small>'+title+'</small><strong>'+value+'</strong></div>').join('')+'</div>'
function floor(){
 return '<h2>Garden room</h2>'+sub('Tap the grass next to the room to add a 4 × 4 ft tile. Tap a floor tile to remove it. Switch to Plan to reach hidden tiles.')+
 stats([['Floor',p.tiles.length*16+' ft²'],['Perimeter',takeoff(p).perimeter+' ft'],['Wall bays',takeoff(p).edges.length]])+
 '<div class="lotGrid" style="--cols:'+p.cols+'">'+Array.from({length:p.rows*p.cols},(_,i)=>btn('tile:'+i,p.tiles.includes(i)?icon('check',15):'+','',p.tiles.includes(i)).replace('<button','<button aria-label="Plot tile '+(i+1)+'"')).join('')+'</div>'+
 h('Plot width')+choices('cols',[4,5,6].map(i=>[i,i*4+' ft']),p.cols)+
 '<h3 class="mt">Plot depth</h3>'+choices('rows',[3,4,5].map(i=>[i,i*4+' ft']),p.rows)+
 '<div class="row mt">'+btn('undo',icon('history',16)+' Undo','outline wide')+btn('redo','Redo','outline wide')+'</div>'+
 tip('Concept plot','The border is decorative. The room uses 8 ft walls, a 3 × 7 ft door opening and a 3 × 3 ft window. Their locations follow the footprint. Cutaway mode lowers the two nearest wall directions. No site setbacks, roof design or load checks are applied.')
}
function materials(){
 return '<h2>Material study</h2>'+sub('Pull the panel apart to inspect the cladding, frame, inner lining and metal fixings.')+
 '<div class="swatches">'+finishes.map(([n,c,kg],i)=>btn('finish:'+i,'<em style="background:'+c+'"></em>'+n+'<small>'+kg+' kg/m²</small>','',i===p.finish)).join('')+'</div>'+
 sub(finishes[p.finish][3])+rule+h('Corner hardware')+
 choices('fix',[[1,'Metal plates'],[0,'Hide plates']],+p.fix)+
 sub('Two illustrative plates per wall bay. Connection type, fastener count and design capacity are unresolved.')+rule+
 h('What does the skin weigh?')+
 '<label class="editval">Surface mass · kg/m²<input id="density" type="number" min=".1" max="200" step=".1" value="'+p.kg+'"></label>'+
 sub('Starting values are examples. Substitute a supplier’s sheet weight divided by its area.')+
 stats([['One solid bay',fmt(32*.3048**2*p.kg)+' kg'],['All faces',fmt(takeoff(p).mass)+' kg'],['Weight',fmt(takeoff(p).weight/1000)+' kN']])+
 tip('A first physics check','Net exterior area × surface mass gives kilograms. Gravity adds about 9.81 newtons per kilogram. Only the outer finish is counted. Wind, uplift, bending, joint slip and foundation loads are outside this study.')
}
function shop(){
 const q=takeoff(p)
 const tool=(id,task)=>'<a class="version-link" href="./#'+id+'">'+icon(station(factory,id).icon||'tool')+'<span>'+station(factory,id).title+' · '+(active(factory,id)?'In plan':'Outside')+'<small>'+task+'</small></span>'+icon('chev')+'</a>'
 return '<h2>From plot to shop</h2>'+sub('This list follows your current factory plan. All quantities describe the digital sketch.')+
 stats([['Floor tiles',p.tiles.length],['Wall bays',q.edges.length],['Metal plates',q.plates]])+
 h(fmt(q.wall)+' ft² of '+finishes[p.finish][0].toLowerCase())+sub('Net exterior area before cutting waste. '+q.edges.length+' bays × 32 ft² minus 21 ft² of door and 9 ft² of glazing.')+
 tool('cad','Check a full-size 4 × 8 ft wall bay against delivery, tool travel and workspace.')+
 tool('prusa','Make a small fit sample, spacer or mock-up. Keep printed parts out of structural joints.')+
 (p.finish===2?tip('Order the skins','Folded panels exceed this shop’s metalworking envelope. Get a cut-and-fold quote from a sheet supplier.'):tool('saw','Order rough sizes. Use the track saw for straight trim cuts on supported stock.'))+
 tool('router','A 2 × 2 ft work area fits a hardware jig. The 4 × 8 ft panel exceeds it.')+
 (p.fix?tool('mill','Trial a gauge on scrap stock. Source rated connectors and matching fasteners to a reviewed design.'):'')+
 tool('bench','Check one small mock-up. Full panel assembly needs a larger work surface and handling space.')+
 tip('Future engineering work','Each joint needs a specified connector, loads and tested behavior. A future solver would need material grades, support conditions, soil, wind and a benchmark against real tests before giving design guidance.')+
 '<a href="./" class="version-link">'+icon('factory')+'Open factory</a>'
}
function draw(){
 const focused=document.activeElement?.dataset?.do
 const q=takeoff(p),plan=mode==='plan',detail=mode==='panel',gravity=mode==='gravity'
 try{saveChanged(store,p)}catch{if(!prior)note('Room edits last only for this visit.')}
 document.body.classList.toggle('gravity',gravity)
 const title=gravity?'Gravity lab':detail?'Wall panel':'Room builder'
 const caption=gravity?'Three skins  ·  '+height+' ft release':detail?'4 × 8 ft  ·  Finish study':p.cols*4+' × '+p.rows*4+' ft plot  ·  '+q.area+' ft² room'
 $('#sceneTitle').innerHTML='<h1>'+title+'</h1><p>'+caption+'</p>'
 $('#tabs').innerHTML=['Plot','Materials','Gravity','Workshop'].map(k=>btn('tab:'+k,k,'',k===tab)).join('')
 $('#modes').innerHTML=gravity?btn('tab:Materials','Wall panel','',false)+btn('tab:Gravity','Gravity','',true):[['room','Cutaway'],['closed','Roof'],['plan','Plan'],['panel','Panel']].map(([v,t])=>btn('mode:'+v,t,'',mode===v)).join('')
 $('#panel').innerHTML=gravity?study(p,height):tab==='Plot'?floor():tab==='Materials'?materials():shop()
 const next=tab==='Plot'?'Materials':tab==='Materials'?'Gravity':'Plot'
 $('#sticky').innerHTML=gravity?btn('tab:Workshop','Workshop','outline')+btn('release',icon('play',15)+' Release all','solid wide'):btn('tab:'+next,(next==='Plot'?'Edit plot':next==='Materials'?'Choose materials':'Open Gravity lab'),'solid wide')
 for(const [name,stack] of [['undo',history],['redo',future]])for(let button of document.querySelectorAll('[data-do="'+name+'"]')){button.disabled=!stack.length;button.hidden=gravity}
 const pull=$('#pull')
 pull.hidden=plan
 pull.dataset.physical=String(gravity);pull.dataset.duration=gravity?fall(height,1,p.kg).duration*1000:2300
 pull.dataset.from=gravity?'Rewind fall':'Reassemble';pull.dataset.to=gravity?'Release panels':'Pull apart'
 const label=gravity?'Fall time':'Pull apart'
 pull.querySelector('span').textContent=label;pull.querySelector('input').setAttribute('aria-label',label)
 $('#help').textContent=gravity?'Ideal fall':detail?'Orbit to inspect':'Tap to place · Drag to orbit'
 const k=JSON.stringify(gravity?[mode,height]:[mode,p.tiles,p.cols,p.rows,p.finish,p.fix])
 if(k!==prior){
  const old=motion.value,params=prior&&JSON.parse(prior),same=params&&params[0]===mode
  const retain=same&&!gravity&&(detail||params[2]===p.cols&&params[3]===p.rows)
  motion.stop();show.build(detail?'lab':plan?'factory':'lab',plan?'flat':'iso',{retain,buildScene:root=>gravity?gravityScene(root,height):lotScene(root,p,mode)},'',false)
  motion.set(same&&!gravity?old:0)
  if(detail&&!same)motion.run(1,true)
  prior=k
 }else if(gravity)readings(p,height,motion.value)
 if(focused&&!document.activeElement?.dataset?.do)document.querySelector('[data-do="'+focused+'"]')?.focus({preventScroll:true})
}
function download(){
 const q=takeoff(p),csv=[['Room study','Quantity','Unit'],['Plot width',p.cols*4,'ft'],['Plot depth',p.rows*4,'ft'],['Tiles',p.tiles.length,'4 x 4 ft'],['Tile IDs starting at zero',p.tiles.join(' / '),'row major'],['Floor',q.area,'ft²'],['Perimeter',q.perimeter,'ft'],['Wall bays',q.edges.length,'4 x 8 ft'],['Door',1,'3 x 7 ft'],['Window',1,'3 x 3 ft'],['Net '+finishes[p.finish][0],q.wall,'ft²'],['Surface mass assumption',p.kg,'kg/m²'],['Skin mass only',q.mass.toFixed(2),'kg'],['Illustrative connectors',q.plates,'each'],['Concept only. No structural verification or waste allowance.']]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));a.download='Atlas-Room-study.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-do]')?.dataset.do
 if(!action)return
 const [k,v]=action.split(':')
 switch(k){
 case 'tab':tab=v;mode=v==='Materials'?'panel':v==='Gravity'?'gravity':'room'
  window.history.replaceState(null,'',location.pathname+location.search+(mode==='gravity'?'#gravity':''))
  $('#scroll').scrollTop=0;if(matchMedia('(max-width:800px)').matches)window.scrollTo(0,0);break
 case 'mode':mode=v;if(mode==='panel'&&tab==='Plot')tab='Materials';break
 case 'height':height=+v;break
 case 'release':cue('place');motion.set(0);motion.run(1);return
 case 'tile':return toggle(+v)
 case 'cols':case 'rows':{
  const xy=p.tiles.map(i=>[i%p.cols,Math.floor(i/p.cols)])
  const w=k==='cols'?+v:p.cols,d=k==='rows'?+v:p.rows
  if(xy.some(([x,z])=>x>=w||z>=d)){cue('reject');return note('Remove edge tiles before shrinking the plot.')}
  if(p[k]===+v)return
  cue('snap')
  record();p.tiles=xy.map(([x,z])=>z*w+x);p[k]=+v;break
 }
 case 'finish':record();p.finish=+v;p.kg=finishes[p.finish][2];break
 case 'fix':record();p.fix=!!+v;break
 case 'undo':if(history.length){future.push(p);p=history.pop();cue('remove')}break
 case 'redo':if(future.length){history.push(p);p=future.pop();cue('place')}break
 case 'download':return download()
 case 'reset':return show.reset()
 case 'expand':{const wide=document.body.classList.toggle('expanded');const button=$('[data-do=expand]');button.innerHTML=icon(wide?'collapse':'expand');button.setAttribute('aria-label',wide?'Restore viewer':'Expand viewer');if(matchMedia('(max-width:800px)').matches)window.scrollTo(0,0);return}
 case 'plus':case 'minus':return show.zoom(k==='plus'?1.2:1/1.2)
 case 'index':location.href='bench.html#index';return
 }
 draw()
})
window.addEventListener('hashchange',()=>{
 const next=location.hash==='#gravity'?'Gravity':'Plot'
 if(tab!==next)document.querySelector('[data-do="tab:'+next+'"]')?.click()
})
document.addEventListener('keydown',e=>{
 if(mode==='gravity'||!(e.metaKey||e.ctrlKey)||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return
 const k=e.key.toLowerCase()
 if(k==='z'||k==='y'){e.preventDefault();document.querySelector('[data-do="'+(k==='y'||e.shiftKey?'redo':'undo')+'"]')?.click()}
})
document.addEventListener('change',e=>{if(e.target.id==='density'){if(e.target.value&&e.target.checkValidity()){record();p.kg=+e.target.value}draw()}})
draw()
