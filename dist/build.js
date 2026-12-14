import {icon} from './icons.js'
import {cue} from './experience.js'
import {viewer} from './viewer.js'
import {timeline} from './motion.js'
import {saveChanged} from './preferences.js'
import {initial,validate} from './shop-data.js'
import {clean,defaults,station} from './works-data.js'
import {fresh,cleanCart,useSide,side,settings,sheets,palettes,cabinet,testFit,nest,estimate,fmt} from './cart-plan.js'
import {assembly,machining,journey,transport} from './cart-scene.js'
import {drawing,stock,calculator,travelMap,faceFile,csv,dxf} from './cart-paper.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const panel=$('#panel'),scroll=$('#scroll'),pull=$('#pull'),paper=$('#paper'),modal=$('#modal')
const SKEY='atlas-workshop-v4',PKEY='atlas-factory-6',small=matchMedia('(max-width:800px)')
const tabs={design:'Design',parts:'Parts',sheet:'Sheet',cnc:'CNC',batch:'Batch'}
const steps=Object.keys(tabs),past=[]
let p=defaults(),s=initial(),readOnly=false,last,changed=false
try{
 last=localStorage.getItem(SKEY)
 if(last)s=validate(JSON.parse(last))
 p=clean(JSON.parse(localStorage.getItem(PKEY)))
}catch{readOnly=true}
const saved=s.cart||fresh(),adopt=s.job===0?useSide(saved,s.dim):saved
let c=adopt||saved,detached=!adopt
let tab='design',mode='use',chosen='right',copy=1,page=0,load=true,focus='',labels=true,close=false
let m,fit,stockPlan,quote,trip,model,visible,timer
const item=()=>m.parts.find(a=>a.key===chosen)
const money=n=>n==null?'—':'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const size=(...arr)=>arr.map(x=>fmt(x,2)).join(' × ')
const toast=t=>{clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',4200)}
const btn=(k,t,cl='',extra='')=>'<button data-do="'+k+'" class="'+cl+'" '+extra+'>'+t+'</button>'
const pick=(k,t,on)=>btn(k,t,'','aria-pressed="'+!!on+'"')
const link=(href,t)=>'<a class="more" href="'+href+'">'+t+icon('chev',15)+'</a>'
const duo=(...els)=>'<div class="inputs">'+els.join('')+'</div>'
const section=(t,v)=>'<section><h3>'+t+'</h3>'+v+'</section>'
const header=(no,t)=>'<div class="kicker">'+no+'</div><h2>'+t+'</h2>'
const text=t=>'<p class="sub">'+t+'</p>'
const note=(t,alert=false)=>'<div class="call'+(alert?' warn':'')+'">'+t+'</div>'
const data=(k,v)=>'<div class="datum"><span>'+k+'</span><b>'+v+'</b></div>'
const stats=(rows)=>'<div class="stats">'+rows.map(([n,v])=>'<div><small>'+n+'</small><strong>'+v+'</strong></div>').join('')+'</div>'
const field=(k,label)=>{const [min,max]=settings[k];return '<label>'+label+'<input type="number" inputmode="decimal" data-key="'+k+'" min="'+min+'" max="'+max+'" required step="'+(k==='count'?1:'any')+'" value="'+c[k]+'"></label>'}
const select=(label,k,options)=>'<label>'+label+'<select data-key="'+k+'">'+options.map(([v,t])=>'<option value="'+v+'" '+(c[k]===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
const count=()=>field('count','Carts in batch')
const margin=()=>field('margin','Clamp edge · mm')
const stockInput=()=>select('Supplier sheet · mm','sheet',Object.entries(sheets).map(([k,d])=>[k,size(...d)]))
const shortage=()=>fit.missing.length?note('<b>Outside your equipment plan</b><br>Needs '+fit.missing.map(id=>station(p,id).title).join(', ')+'. Costs and motion assume those stations are available.',true):''
const unavailable=()=>note('A blank exceeds the trimmed stock. Choose a larger sheet, reduce trim or permit rotation.',true)
const deckFields=()=>duo(field('width','Width'),field('depth','Depth'),field('height','Side height'),field('ply','Plywood'))
const fitLine=()=>note('<b>'+(fit.fit?'Deck fits the footprint':'Deck needs more space')+'</b><br>Side gap '+fmt(fit.gapX,2)+' mm · End gap '+fmt(fit.gapY,2)+' mm.'+(fit.fit?'':' Allow at least '+fmt(fit.minimum,2)+' mm on both axes.'),!fit.fit)+(!fit.fit?btn('resize','Grow deck to fit','outline wide mt'):'')
const missingRouter=()=>fit.router?'':note('Side blank exceeds the usable router travel by '+fmt(fit.excess,2)+' mm. Check the clamp margin in CNC.',true)
function derived(){
 m=cabinet(c);fit=testFit(c,p);stockPlan=nest(c,m);quote=estimate(c,p,s.rate,stockPlan)
 copy=Math.min(copy,c.count)
 if(stockPlan)page=Math.min(page,stockPlan.sheets.length-1)
 else page=0
 trip=tab==='design'&&mode==='trip'?journey(c,s,p,load):null
}
function detachedInfo(){
 const warning=readOnly?note('Changes are local to this visit. Storage is unavailable or the saved plan could not be read.',true):changed?note('Another tab changed your plan. Reload to use the latest values. This draft will stay separate.',true):''
 return warning+(!detached?'':note('Your Workshop side is '+size(...s.dim)+' mm. This draft uses supported dimensions. The original side stays unchanged until you apply this draft.',true)+btn('adopt','Use draft side in Workshop','outline wide mt'))
}
function design(){
 const a=focus&&item()
 if(mode==='trip')return header('01   /   Workshop','Door to bench')+
 (trip.path?stats([['Travel',fmt(trip.path.d,3)+' ft'],['Turns',Math.max(0,trip.path.pts.length-2)],['Width',fmt(trip.clear,2)+' ft']]):note(trip.why,true))+
 text('The orange ring covers every cart orientation, including the pull. The path uses your room, entry and active stations.')+
 (trip.path?btn('follow',close?'See full route':'Follow the cart','solid wide mt'):'')+
 section('Clearance test',data('Cart turning diameter',fmt(trip.physical,3)+' ft')+data('Workshop travel width',s.clear+' ft')+data('Required square',fmt(trip.clear,3)+' ft')+
 text('The path uses the larger width. A 1.5 in grid checks the floor between the inside entrance and the front of the bench. This footprint animation simplifies caster steering. Operator space, headroom and tipping need separate checks.')+link('./','Adjust workshop layout'))+
 section('Try another size · mm',deckFields()+fitLine())
 return header('01   /   Plywood cabinet','Vacuum cart')+
 (a?note('<b>'+a.no+'   '+a.name+'</b><br>'+size(a.x,a.y,a.t)+' mm')+duo(btn('all','Show all','outline'),btn('tab:parts','See drawing','solid')):'')+
 stats([['Panels',11],['Deck height',fmt(m.deck)+' mm'],['Per cart',money(quote.each)]])+
 text('Set the cabinet size, then pull the drawer or separate the assembly. Choose a panel to follow it through the shop.')+
 section('Cabinet · mm',deckFields()+data('Drawer travel',fmt(m.travel)+' mm')+missingRouter())+
 section('Drawer finish','<div class="choices">'+Object.entries(palettes).map(([k,[name,hex]])=>pick('finish:'+k,'<i style="background:'+hex+'"></i>'+name,c.finish===k)).join('')+'</div>')+
 section('Load & clearance · mm',duo(field('span','Widest footprint'),field('rim','Margin per side'))+fitLine()+
 text('Enter the larger measured length or width, including projections. The body and lid are scaled to that span. This square check excludes the hose, restraint, weight and stability.')+link('bench.html#vacuum','Inspect the vacuum'))+
 section('Workshop connection',shortage()+text('The 100 mm caster allowance and drawer hardware are illustrative. Side depth, height and thickness match X, Y and Z in Workshop when the cabinet is selected.')+
 text('This study omits joinery, hardware holes, slide tolerances and structural checks. Verify the design before cutting.')+link('./#materials','Check capabilities'))
}
function parts(){
 const a=item()
 return header('02   /   Panel register',a.no+' · '+a.name)+text(size(a.x,a.y,a.t)+' mm · plywood per cart')+
 (a.slot?note('Through handhold · '+size(a.slot.w,a.slot.h)+' mm.<br>Centered '+fmt(a.slot.x,2)+' mm from the left and '+a.slot.y+' mm below the top. End radius 17 mm.')+duo(field('grip','Grip width · mm'),btn('tab:cnc','Trace on CNC','outline')):'')+
 section('Select a panel','<div class="parts">'+m.parts.map(r=>pick('part:'+r.key,'<span>'+r.no+'</span>'+r.name+'<em>'+size(r.x,r.y)+'</em>',r.key===chosen)).join('')+'</div>')+
 btn('locate','Locate in assembly','outline wide mt')+
 text('Face dimensions in millimeters, thickness at right. CNC handholds are on the two side panels only.')
}
function findCut(){
 if(!stockPlan)return
 const has=r=>r.key===chosen&&r.copy===copy
 page=stockPlan.sheets.findIndex(b=>b.cuts.some(has))
 if(page<0)page=0
 return stockPlan.sheets[page].cuts.find(has)
}
function sheet(){
 const n=stockPlan,b=n?.sheets[page],a=item(),r=b?.cuts.find(k=>k.key===chosen&&k.copy===copy),rem=b?.largest
 return header('03   /   Supplier layout','Sheet plan')+
 (n?stats([['Sheets',n.sheets.length],['Blank yield',fmt(n.yield*100)+'%'],['Stock',money(n.cost)]])+
 (r?note('<b>'+a.no+' · '+a.name+' / Cart '+copy+'</b><br>Top left '+fmt(r.x,2)+', '+fmt(r.y,2)+' mm · '+size(r.w,r.h)+' mm'+(r.flip?' · 90° CW':'')):text('Choose any blank to inspect its position.'))+
 (r?btn('tab:parts','See panel drawing','outline wide mt'):''):unavailable())+
 section('Sheet settings',duo(stockInput(),count(),field('kerf','Saw kerf · mm'),field('trim','Trim each edge · mm'),field('price','USD per sheet'),select('First axis','grain',[[false,'Allow rotation'],[true,'Lock to grain']])))+
 (n?section('Sheet '+(page+1)+' of '+n.sheets.length,data('Blanks on sheet',b.cuts.length)+data('Largest free rectangle',rem?size(rem.w,rem.h)+' mm':'—')+data('Unused across batch',fmt((1-n.yield)*100)+'%')+
 text('Green marks reusable stock. The unused share includes trim, kerf and free space. The layout compares 16 straight-cut strategies. It may be possible to pack more tightly.')+
 text('Use this as a supplier breakdown. The workshop handles pre-cut blanks. Verify grain, tooling and clamp access separately.')+
 btn('dxf','Download this sheet · DXF','outline wide mt')):'')
}
function cnc(){
 const a=item()
 return header('04   /   CNC router','Handhold study')+
 '<div class="choices">'+m.parts.filter(r=>r.slot).map(r=>pick('part:'+r.key,r.no+' '+r.name,r.key===chosen)).join('')+'</div>'+
 (fit.router?'<div class="stats" id="axes">'+['X · mm','Y · mm','Z · mm'].map(t=>'<div><small>'+t+'</small><strong>0</strong></div>').join('')+'</div>'+
 '<div id="phase" class="call"></div>'+duo(btn('seek:0.126','Start cut','outline'),btn('seek:1','Reveal slot','outline')):missingRouter())+
 section('Stock and tool',data('Side blank',size(a.x,a.y,a.t)+' mm')+data('Finished slot',size(a.slot.w,a.slot.h)+' mm')+data('Illustrative cutter','Ø 10 mm')+
 duo(field('grip','Grip width · mm'),margin(),field('depth','Side depth · mm'),field('height','Side height · mm'))+
 data('Nominal travel','609.6 mm square')+data('After clamp allowance',fmt(fit.allowed,2)+' mm square')+
 (fit.router?data('Centerline loop',fmt(model.job.lap,2)+' mm'):'')+
 text('X and Y start at the center of the blank. Z is relative to its top. The slug disappears after retract so you can see through the cut.')+
 text('Motion is compressed into one illustrative pass. No speeds, feeds, safe workholding, cutter reach or collision checks are supplied.')+
 shortage()+link('factory.html#router/operate','Study the router mechanism'))
}
function batch(){
 const q=quote,slow=q.slow,savedMin=slow.time*.2
 const compare=estimate({...c,[slow.key]:c[slow.key]*.8},p,s.rate,stockPlan)
 return header('05   /   One operator','Batch economics')+
 stats([['Per cart',money(q.each)],['Labor',fmt(q.minutes)+' min'],['Batch',fmt(q.kWh,2)+' kWh']])+
 (stockPlan?'':unavailable())+shortage()+missingRouter()+(!fit.fit?note('Check the deck margin before building.',true):'')+
 note('<b>'+slow.title+' takes the most time</b><br>Shortening that step by 20% would save '+fmt(savedMin,2)+' min and '+money(q.labor-compare.labor+q.energy-compare.energy)+' per batch.')+
 section('Cost assumptions · USD',duo(count(),field('wage','Labor per hour'),field('price','Per sheet'),field('hardware','Hardware per cart'))+data('Batch estimate',money(q.total))+data('Shop tariff','$'+fmt(s.rate,4)+' / kWh')+
 text('All purchased sheets are charged to this batch. Hardware is an allowance for casters, slides, pull and fixings. Capital costs, finishing and tax are excluded.'))+
 section('Minutes at each station',duo(...q.steps.map(r=>field(r.key,r.key==='draw'?'CAD · once':r.title+' / cart')))+
 text('One operator works in sequence. The longest task is the first place to test a time saving. Actual throughput depends on staffing, setup and queues.'))+
 section('Electricity by step',q.steps.map(r=>data(r.title,fmt(r.kw,2)+' kW × '+fmt(r.time)+' min')).join('')+
 data('Includes extraction',fmt(q.dust,3)+' kWh')+data('Includes site services',fmt(q.site,3)+' kWh')+
 text('Loads come from your machine plan. Each step includes site services. Extraction runs during the saw and router steps only. Cost assumes grid power throughout.')+link('./#power','Adjust workshop power'))
}


$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const screen=viewer(id=>{
 if(tab!=='design'||mode==='trip')return
 if(!id&&!focus)return
 motion.stop()
 focus=focus===id?'':id
 if(focus)chosen=focus
 screen.aim(focus);inspector()
 if(!small.matches)scroll.scrollTop=0
})
const motion=timeline(pull,{label:'Drawer',from:'Close drawer',to:'Open drawer',apply(f,busy){
 if(focus){focus='';screen.aim('');inspector()}
 screen.spread(f,busy);readout(f)
}})
function readout(f){
 if(!visible)return
 const msg=$('#message')
 let line=''
 if(tab==='cnc'){
  const [x,y,z]=model.rig.values
  $$('#axes strong').forEach((el,i)=>el.textContent=fmt([x,y,z][i]))
  const phrase=f<.068?'Approach the blank':f<.126?'Lower through the stock':f<.884?'Trace the inside edge':f<.965?'Retract the cutter':'Reveal the handhold'
  const phase=$('#phase')
  if(phase&&phase.textContent!==phrase)phase.textContent=phrase
  line='X '+fmt(x)+'   Y '+fmt(y)+'   Z '+fmt(z)+' mm'
 }else if(trip)line=trip.path?fmt(model.distance,2)+' / '+fmt(trip.path.d,3)+' ft':'Route unavailable'
 else if(focus)line=item().no+' · '+item().name+'   /   '+size(item().x,item().y,item().t)+' mm'
 else if(mode==='explode')line=f===0?'Assembled':f<.57?'Drawer & frame':f<1?'Panel separation':'Select any panel'
 else line=f>0?'Drawer travel  ·  '+fmt(m.travel*f)+' mm':size(c.width,c.depth,m.deck)+' mm  /  W × D × H'
 if(msg.textContent!==line)msg.textContent=line
}
function inspector(){
 const top=scroll.scrollTop
 panel.innerHTML=detachedInfo()+({design,parts,sheet,cnc,batch}[tab])()
 const next=steps[(steps.indexOf(tab)+1)%steps.length]
 const primary=({design:'Panel drawings',parts:'Find on sheet',sheet:item().slot?'Route handhold':'Study side 01',cnc:'Batch estimate',batch:'Back to design'})[tab]
 const file=({design:'tab:batch',parts:'svg',sheet:'csv',cnc:'tab:parts',batch:'report'})[tab]
 const caption=({design:'Estimate',parts:'SVG',sheet:'CSV',cnc:'Drawing',batch:'Save CSV'})[tab]
 $('#sticky').innerHTML=btn(file,(['svg','csv','report'].includes(file)?icon('download',16):'')+caption,'outline',file==='csv'&&!stockPlan?'disabled':'')+btn('tab:'+next,primary+icon('chev',15),'solid')
 $('#undo').disabled=!past.length
 scroll.scrollTop=top
 if(visible)readout(motion.value)
}
function render({reset=false,play=false,value=null}={}){
 const old=motion.value
 motion.stop();derived()
 if(tab==='cnc'&&!item().slot)chosen='right'
 if(tab==='sheet'&&reset)findCut()
 const a=item(),isTrip=!!trip,explode=mode==='explode',cn=tab==='cnc'
 visible=tab==='design'||cn&&fit.router
 const movable=visible&&(!isTrip||!!trip.path)
 document.body.classList.toggle('transit',isTrip)
 const title=({design:isTrip?'Workshop run':explode?'Assembly':'Vacuum cart',parts:'Panel '+a.no,sheet:'Cut layout',cnc:'Handhold '+a.no,batch:'Production'})[tab]
 const caption=({design:isTrip?s.w+' × '+s.d+' ft · inside entrance to bench':'Build 01   /   '+palettes[c.finish][0]+' & plywood',parts:a.name+'   /   '+fmt(a.t)+' mm plywood',sheet:'Supplier breakdown   /   '+c.count+' cart'+(c.count>1?'s':''),cnc:a.name+'   /   illustrative toolpath',batch:'One operator   /   '+c.count+' cart'+(c.count>1?'s':'')})[tab]
 $('#sceneTitle').innerHTML='<h1>'+title+'</h1><p>'+caption+'</p>'
 $('#tabs').innerHTML=steps.map(k=>pick('tab:'+k,tabs[k],tab===k)).join('')
 $('#tabs').querySelector('[aria-pressed=true]').setAttribute('aria-current','step')
 document.body.classList.toggle('onPaper',!visible)
 $('#stage').hidden=!visible;paper.hidden=visible;$('#tools').hidden=!visible;pull.hidden=!movable
 $('#message').hidden=!visible
 $('#viewButton').hidden=!visible
 $('#tools [data-do="tags"]').hidden=tab!=='design'||isTrip
 const pageCount=stockPlan?.sheets.length||0
 close=false
 const modes=$('#modes')
 modes.innerHTML=tab==='design'?[['use','Use'],['explode','Explode'],['trip','In shop']].map(([k,v])=>pick('mode:'+k,v,mode===k)).join('')+pick('load',icon('fan',16)+'<span>'+(load?'Loaded':'Empty')+'</span>',load):
 tab==='parts'?btn('previous','‹','', 'aria-label="Previous panel"')+btn('locate','In 3D')+btn('next','›','','aria-label="Next panel"'):
 tab==='sheet'&&pageCount?btn('previous','‹','', 'aria-label="Previous sheet" '+(!page?'disabled':''))+'<span>'+String(page+1)+' / '+pageCount+'</span>'+btn('next','›','','aria-label="Next sheet" '+(page+1===pageCount?'disabled':'')):
 cn&&visible?btn('follow','Close-up'):tab==='batch'?btn('tab:sheet','See sheets'):''
 modes.hidden=!modes.innerHTML
 if(visible){
  const arg=cn?['Toolpath','Rewind cut','Route handhold',6000]:isTrip?['Route','Back to door','Travel to bench',9250]:explode?['Separate','Reassemble','Pull apart',2650]:['Drawer','Close drawer','Open drawer',1700]
  pull.dataset.from=arg[1];pull.dataset.to=arg[2];pull.dataset.duration=arg[3]
  pull.querySelector('span').textContent=arg[0]
  pull.querySelector('input').setAttribute('aria-label',arg[0])
  const start=value??(reset?0:old)
  screen.build('lab','iso',{buildScene:root=>{
   model=cn?machining(root,p,a):isTrip?transport(root,c,p,trip,load):assembly(root,c,explode,load)
   model.spread(start)
   return model
  }},focus)
  screen.labels(labels);motion.set(start,false);screen.spread(start)
  if(cn){close=true;screen.closeUp();modes.querySelector('button').textContent='Full router'}
 }else{
  if(model){
   screen.build('lab','flat',{buildScene:()=>({target:model.target,dir:model.dir,nodes:[],bounds:model.bounds,dims:[]})})
   model=null
  }
  paper.innerHTML=tab==='parts'?drawing(a):tab==='sheet'?(stockPlan?stock(c,stockPlan,page,chosen,copy):'<div class="errorpaper">No layout fits this sheet.</div>'):cn?travelMap(c,fit):calculator(quote,c)
 }
 inspector()
 if(reset){
  scroll.scrollTop=0
  if(small.matches)window.scrollTo(0,0)
 }
 if(play&&movable)motion.run(1,true)
}
function persist(){
 if(changed||readOnly)return
 try{
  if(last!==localStorage.getItem(SKEY)){changed=true;return}
  s.cart=c
  if(s.job===0&&!detached)s.dim=side(c)
  s=validate(s);saveChanged(SKEY,s);last=JSON.stringify(s)
 }catch{readOnly=true}
}
function change(edit,apply=false){
 let next
 try{next=cleanCart({...c,...edit})}catch{toast('This value is outside the design range.');inspector();return}
 if(!apply&&JSON.stringify(c)===JSON.stringify(next))return
 past.push({c,detached,dim:[...s.dim]})
 if(past.length>36)past.shift()
 c=next;if(apply)detached=false
 focus='';persist();cue('place')
 render({value:tab==='cnc'||trip?0:motion.value})
}
function go(k,viaHash=false){
 if(!Object.hasOwn(tabs,k))k='design'
 tab=k;focus=''
 document.body.classList.remove('expanded');expandLabel()
 if(!viaHash)history.replaceState(null,'','#'+k)
 render({reset:true})
}
function expandLabel(){
 const el=$('[data-do="expand"]'),on=document.body.classList.contains('expanded')
 el.innerHTML=icon(on?'collapse':'expand')
 el.title=on?'Exit expanded view':'Expand viewer';el.setAttribute('aria-label',el.title)
}
function download(filename,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a')
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function report(){
 const q=quote,rows=[['Atlas Works','Vacuum cart study'],['Status','Planning estimate only'],['Missing stations',fit.missing.join(' ')||'None'],['Deck fits',fit.fit],['Router XY with margin',fit.router],['Workshop USD per kWh',s.rate],['Sheet count',stockPlan?.sheets.length??'No layout'],['Sheet dimensions mm',...sheets[c.sheet]],['Blank yield percent',stockPlan?fmt(stockPlan.yield*100,3):'N/A'],['Minutes',q.minutes],['Site services kWh',q.site],['Extraction kWh',q.dust],['Total kWh',q.kWh],['Material USD',q.material],['Labor USD',q.labor],['Hardware USD',q.hardware],['Energy USD',q.energy],['Total USD',q.total],['Per cart USD',q.each],[],['Step','Minutes','Average kW with services','kWh'],...q.steps.map(r=>[r.title,r.time,r.kw,r.energy]),[],['Inputs','mm USD or minutes'],...Object.entries(c)]
 return rows.map(row=>row.map(s=>typeof s==='number'?fmt(s,6):s).join(',')).join('\r\n')
}
function action(op){
 const [k,v,num]=op.split(':')
 if(k==='tab')go(v)
 if(k==='finish')change({finish:v})
 if(k==='load'){load=!load;focus='';render({value:trip?0:motion.value})}
 if(k==='mode'){mode=v;focus='';render({reset:true,play:v==='explode'})}
 if(k==='adopt')change({},true)
 if(k==='resize')change({width:Math.max(c.width,fit.minimum),depth:Math.max(c.depth,fit.minimum)})
 if(k==='part'){chosen=v;render({reset:true})}
 if(k==='cut'){chosen=v;copy=+num;render();paper.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
 if(k==='locate'){mode='explode';tab='design';focus=chosen;history.replaceState(null,'','#design');render({reset:true,value:1})}
 if(k==='all'){focus='';screen.aim('');inspector()}
 if(k==='previous'||k==='next'){
  const sign=k==='next'?1:-1
  if(tab==='parts')chosen=m.parts[(m.parts.indexOf(item())+sign+m.parts.length)%m.parts.length].key
  else if(tab==='sheet'&&stockPlan){
   page=Math.max(0,Math.min(page+sign,stockPlan.sheets.length-1))
   const r=stockPlan.sheets[page].cuts[0];chosen=r.key;copy=r.copy
  }
  render()
 }
 if(k==='seek')motion.set(+v)
 if(k==='undo'&&past.length){
  const prev=past.pop();c=prev.c;detached=prev.detached;s.dim=prev.dim;focus=''
  persist();render({value:0})
 }
 if(k==='reset'){focus='';close=false;screen.aim('');inspector();if(tab==='cnc')$('#modes button').textContent='Close-up'}
 if(k==='follow'){
  close=!close
  if(close)screen.closeUp();else screen.reset()
  if(tab==='cnc')$('#modes button').textContent=close?'Full router':'Close-up'
  else inspector()
 }
 if(k==='tags'){labels=!labels;screen.labels(labels);$('[data-do="tags"]').setAttribute('aria-pressed',labels)}
 if(k==='expand'){document.body.classList.toggle('expanded');expandLabel();if(small.matches)window.scrollTo(0,0)}
 if(k==='plus'||k==='minus')screen.zoom(k==='plus'?1.28:1/1.28)
 if(k==='csv'&&stockPlan)download('Atlas-cart-cut-list.csv',csv(c,stockPlan),'text/csv')
 if(k==='dxf'&&stockPlan)download('Atlas-cart-sheet-'+(page+1)+'.dxf',dxf(stockPlan,page),'application/dxf')
 if(k==='report')download('Atlas-cart-estimate.csv',report(),'text/csv')
 if(k==='svg')download('Atlas-cart-'+item().no+'-'+chosen+'.svg',faceFile(item()),'image/svg+xml')
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]')
 if(button&&!button.disabled)action(button.dataset.do)
})
document.addEventListener('keydown',e=>{
 if(e.target.closest('input,select'))return
 if(e.key==='Escape'){
  if(focus)action('all')
  else if(document.body.classList.contains('expanded'))action('expand')
 }
 if(e.target.closest('g[data-do]')&&['Enter',' '].includes(e.key)){
  e.preventDefault();action(e.target.closest('[data-do]').dataset.do)
 }
})
panel.addEventListener('change',e=>{
 const el=e.target,k=el.dataset.key
 if(!k)return
 if(!el.checkValidity()){toast('Enter '+el.min+' to '+el.max+(k==='count'?' in whole carts.':'.'));el.value=c[k];return}
 change({[k]:k==='grain'?el.value==='true':k==='sheet'?el.value:el.valueAsNumber})
})
window.addEventListener('storage',e=>{
 if([SKEY,PKEY,null].includes(e.key)){changed=true;inspector()}
})
window.addEventListener('pageshow',e=>{if(e.persisted&&!changed&&!readOnly)location.reload()})
const route=()=>go(location.hash.slice(1),true)
window.addEventListener('hashchange',route)
route()

