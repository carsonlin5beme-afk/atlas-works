import {foods,ids,schedule,parseBatches,validDay,isPantry,maxBatches,today} from './food.js'
import {guide,sourced,shelfName} from './guide.js'
import {revisions} from '../preferences.js'
import {timeline} from '../motion.js'
import {partLink} from '../records.js'
import {seed,notes,fields,solve,constraints,recommend,pantry} from './plan.js'
import {viewer} from './viewer.js'
import {parts,stl} from './parts.js'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const icons={file:'M3 7h6l2-3h5l2 3h3v13H3z M3 10h18',print:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5m-9 5v10',tag:'M3 3h9l10 10-9 9L3 12z M8 8h.1',reset:'M4 10a8 8 0 1 1 2 8M4 4v6h6',orbit:'M4 6a10 6 0 1 1-1 10M2 12v5h5M12 10v4m-2-2h4',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',pic:'M3 6h4l2-3h6l2 3h4v14H3z M16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0'}
const icon=n=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]}"/></svg>`
$$('i[data-i]').forEach(n=>n.innerHTML=icon(n.dataset.i))
let v={...seed},unit='mm',mode='keep',tab='guide',view='angle',part='collar',focus='',tags=true,plan,timer,edited=false
const key='crisper-studio-v1'
let batches=[],item='',scope='all',removed=null,day=today(),session=false
let revision=revisions(key),recovery=null
function assign(s){if(!s||typeof s.values!=='object'||!s.values||Array.isArray(s.values)||s.version!==1||!Object.keys(seed).some(k=>Number.isFinite(s.values[k])))throw Error('format');batches=parseBatches(s.batches);removed=null;v=constraints(s.values);unit=s.unit==='in'?'in':'mm';mode=s.mode==='refit'?'refit':'keep';edited=Object.keys(v).some(k=>v[k]!==seed[k])}
try{
 const raw=localStorage.getItem(key)
 if(raw!==null){
  try{assign(JSON.parse(raw))}catch{recovery=raw}
 }
}catch{}
const snapshot=()=>({version:1,unit,mode,values:v,batches})
function store(){
 let saved=true
 try{if(recovery!==null)throw Error('recovery');revision.write([[key,snapshot()]]);session=false}catch{saved=false;if(!session)toast('Session only. Export Plan files to keep your edits.');session=true}
 $('#save').textContent=!saved?'Session only':edited?'Saved on this device':'Sample dimensions'
 $('#save').classList.toggle('edited',edited)
}
function toast(m){$('#toast').textContent=m;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3400)}
const fmt=n=>unit==='mm'?Math.round(10*n)/10:Math.round(n*100/25.4)/100
const dim=a=>a.map(fmt).join(' × ')+' '+unit
const field=k=>{
 const [name,mn,mx,u]=fields[k],val=u?v[k]:fmt(v[k])
 return `<label>${name}<span class="num"><input type="number" data-key="${k}" inputmode="decimal" step="any" value="${val}" min="${u?mn:fmt(mn)}" max="${u?mx:fmt(mx)}" aria-label="${name}"><span>${u==='count'?'':u||unit}</span></span></label>`
}
const section=(t,keys,ex='')=>`<h3>${t}</h3><div class="fields">${keys.map(field).join('')}</div>${ex?`<small>${ex}</small>`:''}`
const heading=(t)=>`<div class="between"><h1>${t}</h1><div class="unitbar">${['in','mm'].map(k=>`<button data-unit="${k}" aria-pressed="${unit===k}">${k}</button>`).join('')}</div></div>`
const tagsById={herbs:'#488254',peppers:'#de6b3c',citrus:'#dfb12f',yogurt:'#638bbb',first:'#7fb893',cheese:'#dfb751',water:'#6fa9c4',meat:'#bc6855',leaves:'#88b652',long:'#ce8735',sauces:'#87634a'}
function up(){
 $('#scroll').scrollTop=0
 if(innerWidth<=770&&window.scrollY>60)window.scrollTo({top:61,behavior:'instant'})
}
function pickFood(id){
 item=id
 const zone=foods[id].zone
 if(isPantry(zone))view='pantry'
 else if(zone==='sauces')view='door'
 else if(view==='pantry'||view==='door')view='angle'
 refresh()
 panel()
 up()
}
function showGroup(group){
 scope=group;item=''
 if(group==='dry')view='pantry'
 else if(view==='pantry'||view==='door')view='angle'
 refresh();panel();up()
}
function choose(id){
 if(tab!=='guide')return select(id)
 if(!id||id===focus)return showGroup(scope)
 const next=ids.find(k=>foods[k].zone===id)
 if(next)pickFood(next)
}
let engine=viewer(choose)
const shelves=timeline($('#shelves'),{label:'Pull apart',from:'Reassemble shelves',to:'Separate shelves',duration:1980,apply:(f,playing)=>{
 view=f>0?'open':'angle'
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',view===b.dataset.view))
 engine.spread(f,playing)
}})
function showTimeline(){
 const show=!focus&&tab!=='print'&&['angle','open'].includes(view)
 $('#shelves').hidden=!show
 $('#readout').hidden=show
 if(!show)shelves.stop()
}
function select(id){
 focus=id===focus?'':id;engine.focus(focus);showTimeline()
 if(focus){
 let b=(view==='pantry'?pantry(v):plan).boxes.find(b=>b.id===focus)
 let line=focus==='sauces'?plan.doorCapacity+' width slots':b?dim([b.w,b.d,b.h]):''
 $('#readout').innerHTML=`<div id="info"><button id="unpick" aria-label="Deselect">×</button><strong>${notes[focus][0]}</strong><span>${line}</span><p>${notes[focus][1]}</p></div>`
 if(tab==='guide'&&item){
  const f=foods[item]
  $('#info strong').textContent=f.name
  $('#info p').textContent=shelfName(f,plan)+' · '+f.life
 }
 $('#unpick').onclick=()=>choose('')
 }else $('#readout').innerHTML=`<div id="hint">${icon('orbit')}Drag to orbit <b>·</b> ${tab==='print'?'Pinch to zoom':'Tap a zone to inspect'}</div>`
 $$('[data-zone]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.zone===focus))
}
function refresh(reset=false){
 shelves.set(view==='open'?1:0,false);plan=solve(v,mode);store()
 $('#views').style.visibility=tab==='print'?'hidden':'visible';$('#names').hidden=tab==='print'
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',view===b.dataset.view))
 $$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',tab===b.dataset.tab))
 const f=tab==='guide'&&foods[item],current=view==='pantry'?pantry(v):plan
 const active=f&&(view==='door'?f.zone==='sauces':current.boxes.some(b=>b.id===f.zone))
 $('#studio').classList.toggle('dry',view==='pantry')
 engine.render(v,{...current,...(active?{chosen:item,foodZone:f.zone,foodName:f.name}:{})},view,tab==='print'?part:null,reset)
 focus=''
 select(active?f.zone:'')
}
function summary(){
 if(plan.issues.length)return `<div class="note alert"><b>${plan.issues.length} fit ${plan.issues.length===1?'issue':'issues'}</b>${plan.issues.map(x=>`<p>${x.message}</p>`).join('')}</div>`
 return `<div class="note"><b>${edited?'Preliminary fit':'Sample fit'}</b> · ${v.cups} cups in ${plan.lanes} ${plan.lanes===1?'lane':'lanes'}, ${plan.rows} deep, up to ${plan.levels} high. ${v.bottles} bottles across three door bins.<p>${mode==='keep'?'Retains the humidity drawers and keeps the pitcher low.':'Groups tall items above the produce. Confirm shelf support positions and pitcher reach.'}</p></div>`
}
function better(){
 const best=recommend(v)
 if(!best)return '<div class="note alert"><b>No complete fit</b><p>Review the flagged openings and minimum box sizes. Neither option fits every zone as entered.</p></div>'
 const same=best.mode===mode&&(mode==='keep'||best.split===v.split)
 const other=solve(v,best.mode==='keep'?'refit':'keep')
 const more=other.issues.length?'':Math.round(100*(best.area/other.area-1))
 const title=best.mode==='keep'?'Keep drawers':'Full refit · '+best.split+'% greens'
 return '<div class="best"><div class="kicker">Most produce area · '+(edited?'Current inputs':'Sample')+'</div><b>'+title+'</b>'+
  '<p>'+(more===''?'The other layout has fit issues at its current settings.':more>0?more+'% more tray area than '+(best.mode==='keep'?'the current refit.':'keeping the drawers.'):'Both have similar tray area.')+' Checks box widths at 41 greens allocations. Verify shelf mounts and airflow.</p>'+
  (same?'<small>Selected</small>':'<button data-do="best">Use this layout →</button>')+'</div>'
}
function layout(){
 const options=['keep','refit'].map(m=>{
 let l=solve(v,m)
 return `<button class="option" data-mode="${m}" aria-pressed="${m===mode}"><div class="between"><b>${m==='keep'?'Keep drawers':'Full refit'}</b><span class="radio"></span></div>
 <div class="number">${l.issues.length?'Check fit':unit==='mm'?l.area.toFixed(1)+' <sup>dm²</sup>':Math.round(l.area*10000/645.16)+' <sup>in²</sup>'}</div>
 <small>${l.issues.length?l.issues.length+' fit issue(s)':'Produce tray area'}</small></button>`
 }).join('')
 const boxes=[...plan.boxes].sort((a,b)=>b.y-a.y||a.x-b.x)
 boxes.push({id:'sauces'})
 return `${heading('Storage layout')}<p class="sub">${edited?'Custom inputs · Verify all remaining sizes.':'Example dimensions · Measure before printing.'}</p>
 <div class="chooser">${options}</div>${better()}${summary()}
 <div class="between mt"><h3 style="margin:4px 0">Storage zones</h3><small>W × D × H (${unit})</small></div>
 <div class="mt">${boxes.map(b=>`<button class="zone" data-zone="${b.id}" aria-pressed="false"><span class="swatch" style="background:${tagsById[b.id]}"></span>${notes[b.id][0]}<span>${b.id==='sauces'?'Door · 3 bins':[b.w,b.d,b.h].map(fmt).join(' × ')}</span></button>`).join('')}</div>
 <div class="note"><b>How to read the plan</b><p>Area adds the footprints of the greens, long vegetable, citrus and pepper trays, counting stackable tiers separately. The measure excludes herbs, trim and free shelf area. Individual bin sizes are outside limits. A double tier shows its combined height.</p>
 <p>Clear openings from top to bottom are ${plan.bandHeights.map(fmt).join(' / ')} ${unit}. The full refit redistributes that total with three assumed 12 mm shelves. Only use approved mounting positions. Airflow, door swing, load and food freshness require a physical check.</p></div>
 <button class="linebutton full mt" data-tab="size">Enter measurements</button>`
}
function rackSize(){
 return section('Pantry shelf',['pw','pd','ph'],'Measure inside the posts. The baskets share the clear span 60/40.')+'<div id="rackCheck">'+rackCheck()+'</div>'
}
function rackCheck(){
 const p=pantry(v)
 return '<div class="note'+(p.issues.length?' alert':'')+'">'+p.boxes.map(b=>notes[b.id][0]+' · '+dim([b.w,b.d,b.h])).join('<br>')+p.issues.map(x=>'<p>'+x.message+'</p>').join('')+'</div>'
}
function sizes(){
 return `${heading('Measure')}<p class="sub">Take the narrowest clear span. Exclude trim, rails and the light. Use the closed door position for depth.</p>
 <button class="linebutton full mt" data-do="photo">${icon('pic')} ${photo?'View photo ruler':'Add a reference photo'}</button>
 ${view==='pantry'?rackSize():''}
 ${section('Cabinet',['w','d','back','doors'],'Reserve space for the rear vents. Use the narrowest of the three door bins.')}
 ${section('Clear heights',['top','mid','low','base'],'Measure surface to underside. Measure the lower opening on the pitcher side, then the inside height of a crisper.')}
 ${section('Original drawers',['dw','dd','deli','drop'],'Use the smaller clear size of the two bottom drawers. Enter the full drop of the hanging cheese drawer.')}
 ${view==='pantry'?'':rackSize()}
 <div id="check">${summary()}</div><button class="primary mt full" data-tab="layout">Compare designs</button>`
}
function groceries(){
 return `${heading('Groceries')}<p class="sub">Size the objects you bring home each week. Include handles, lids and rims.</p>
 ${section('Fresh produce',['greens','stalks','veg','split','jar','herb'],'Enter the minimum outside widths of the two produce boxes. Greens share divides the full-refit shelf width. Measure your herb jar across the bottom 20 mm.')}
 ${section('Dairy and sauces',['cups','cup','ch','bottles','bottle'],'Assumes identical stackable cups. Sauce capacity tests width only. Check door clearance and weight separately.')}
 ${section('Water pitcher',['water','wh','wd'],'Measure the full depth, including the handle.')}
 ${section('Meat and catch tray',['mw','md','mh'],'Include the sealed container and secondary tray.')}
 <div id="check">${summary()}</div><button class="primary full mt" data-tab="layout">Compare designs</button>`
}
function sizePart(k){
 const d=+(v.jar+v.slack).toFixed(2)
 if(k==='ring')return 'Ø '+d+' mm opening · 2 mm tall'
 if(k==='collar')return (+(d+24).toFixed(2))+' mm square · 20 mm tall'
 return '44 × 34 × 19 mm · '+(v.panel+v.play).toFixed(2)+' mm slot'
}
function prints(){
 return `<h1>Printable parts</h1><p class="sub">Rotate a part to inspect the same mesh used for its STL. All exports use millimeters.</p><div class="mt">${Object.keys(parts).map(k=>`<button class="piece" data-part="${k}" aria-pressed="${k===part}"><div>${parts[k]}<small>${sizePart(k)}</small></div><span class="tag">× ${k==='foot'?2:1}</span></button>`).join('')}</div>
 ${part==='foot'?section('Divider fit',['panel','play'],'Cut a smooth sheet about '+plan.panel.join(' × ')+' mm. Use one foot near each end. Verify the inside of the actual tray and allow for tapered walls.'):section('Jar fit',['jar','slack'],'Start with a test ring. Set total clearance across the diameter. The jar sits on the shelf through the open base.')}
 <a class="toShop" href="../shop.html?category=print">Compare 3D printers in Shop →</a><div id="partAccess">${partLink(part,v,'../')}</div>
 <button class="primary full mt" data-do="stl">${icon('download')}Download ${parts[part].toLowerCase()} STL</button>
 <a style="display:block;margin-top:15px;text-align:center;font-weight:bold" href="../bench.html?source=factory&station=prusa&part=${part==='foot'?'foot':'collar'}#fit">Check ${part==='foot'?'divider foot':'jar collar'} in the factory</a><div class="note"><b>Prototype only</b><p>Check the footprint with paper first. Print flat side down. Try an empty jar or a short sheet offcut before committing. Keep food in washable, food-contact containers. Printed guides touch only the outside of containers or sealed packages. No structural loads.</p></div>
 ${plan.issues.length?summary():''}<button class="linebutton full mt" data-tab="layout">Return to fridge</button>`
}
function panel(){
 const warning=recovery!==null?'The saved plan could not be loaded. The original is preserved. Download it or load a replacement in Plan files.':session?'Session only. Save a plan file before leaving.':''
 const body=tab==='guide'?guide({v,plan,dim,batches,scope,item,removed}):({layout,size:sizes,stock:groceries,print:prints})[tab]()
 $('#panel').innerHTML=(warning?'<p class="unsafe" role="alert">'+warning+'</p>':'')+body
}
function switchTab(t){
 tab=t;item=''
 if(!['size','guide'].includes(t)&&['pantry','door'].includes(view))view='angle'
 if(t==='guide')scope=view==='pantry'?'dry':'all'
 refresh();panel();up()
}
function changeView(s){
 if(s==='pantry'&&tab!=='size'){tab='guide';showGroup('dry');return}
 if(tab==='guide'&&s==='door'){scope='cold';pickFood('sauces');return}
 if(tab==='guide'&&['pantry','door'].includes(view)){item='';scope='cold';panel();up()}
 if(tab==='size'&&(s==='pantry'||view==='pantry')){view=s;refresh(true);panel();up();return}
 if(tab==='guide'&&item&&['angle','open'].includes(s)){item='';refresh();panel();up()}

 if(['angle','open'].includes(s)&&['angle','open'].includes(view)&&tab!=='print'){
  select('')
  if(s==='open'&&shelves.value===1)shelves.set(0)
  shelves.run(s==='open'?1:-1,true);return
 }
 view=s;refresh(true);if(s==='door')select('sauces')
 if(s==='open'){shelves.set(0);shelves.run(1,true)}
}
function download(data,file,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),25000)}
function files(){
 $('#dialogBody').innerHTML=`<h2>Plan files</h2><p>Edits stay in this browser. Save the measurements and dated batches as a file to use them on another device. Reference photos stay out of exported files.</p>
 ${recovery!==null?'<button class="linebutton" data-do="original">Download unreadable original</button>':''}
 <button class="primary" data-do="save">${icon('download')}Save plan · JSON</button><button class="linebutton" data-do="list">${icon('download')}Export sizes & food · CSV</button><button class="linebutton" data-do="open">Load plan</button><button data-do="reset">Restore example</button>
 <hr class="divider"><p class="small">Keep vents clear and verify 40°F or below with a refrigerator thermometer. Store meat in a covered, leakproof container on the lowest shelf. Verify dimensions before fabricating.</p>
 <a href="https://www.fda.gov/food/buy-store-serve-safe-food/refrigerator-thermometers-cold-facts-about-food-safety" target="_blank" rel="noopener">FDA refrigerator guidance</a> · <a href="https://extension.illinois.edu/food-safety/refrigerator-storage" target="_blank" rel="noopener">Illinois Extension</a>`
 $('#dialog').showModal()
}
function csv(){
 let lines=['Zone,External width mm,External depth mm,External height mm,Bottom above base mm']
 for(const b of plan.boxes)lines.push([notes[b.id][0],...[b.w,b.d,b.h,b.y].map(x=>+x.toFixed(1))].join(','))
 lines.push('','Door rail width mm,'+v.doors,'Door count by width,'+plan.doorCapacity,'Layout,'+mode,'Dimensions,Verify before building','Input,Value,Units')
 for(const [k,a] of Object.entries(fields))lines.push([a[0],v[k],a[3]||'mm'].join(','))
 for(const i of plan.issues)lines.push('Fit issue,"'+i.message+'"')
 lines.push('','Pantry,Width mm,Depth mm,Height mm')
 for(const b of pantry(v).boxes)lines.push([notes[b.id][0],...[b.w,b.d,b.h].map(x=>+x.toFixed(1))].join(','))
 for(const i of pantry(v).issues)lines.push('Fit issue,"'+i.message+'"')
 lines.push('','Food,Zone,Date type,Date,Storage guide')
 for(const {id,date} of batches){
  const f=foods[id]
  lines.push([f.name,shelfName(f,plan),f.date,date,f.life].join(','))
 }
 download(lines.join('\r\n'),'crisper-'+mode+'.csv','text/csv')
}
let photo=null,pts=[],ref=200
function ruler(){
 $('#dialogBody').innerHTML=`<h2>Photo ruler</h2><p class="sub">Use a straight-on photo with a known length in the same plane as the feature. Perspective limits accuracy. Verify by tape.</p>
 <button class="linebutton" data-do="pick">${icon('pic')} ${photo?'Replace photo':'Choose photo'}</button><canvas id="pic" ${photo?'':'hidden'}></canvas><div id="measureTools" ${photo?'':'hidden'}><label class="mt">Known length (${unit})<span class="num"><input id="ref" type="number" min=".01" step="any" value="${fmt(ref)}"></span></label><p class="sub" id="measureResult"></p><button class="linebutton full" data-do="clear">Clear points</button></div>
 <p class="small">The image is only used in this tab. The ruler estimates lengths on one surface. Enter your verified dimensions in Measure.</p>`
 $('#dialog').showModal()
 $('#pic').onclick=e=>{const r=e.target.getBoundingClientRect();if(pts.length===4)pts=pts.slice(0,2);pts.push([(e.clientX-r.left)*e.target.width/r.width,(e.clientY-r.top)*e.target.height/r.height]);mark()}
 $('#ref').oninput=e=>{ref=Math.max(0,+e.target.value)*(unit==='in'?25.4:1);mark()}
 if(photo)mark()
}
function mark(){
 const c=$('#pic'),ctx=c.getContext('2d');c.hidden=false;$('#measureTools').hidden=false
 c.width=900;c.height=Math.round(c.width*photo.naturalHeight/photo.naturalWidth)
 c.style.width=Math.min(100,100*innerHeight*.43*c.width/(c.height*465))+'%';c.style.maxHeight='none';c.style.marginInline='auto'
 ctx.drawImage(photo,0,0,c.width,c.height);ctx.lineWidth=6
 pts.forEach(([x,y],i)=>{ctx.fillStyle=ctx.strokeStyle=i<2?'#dfef74':'#5eeaff';ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();if(i%2){ctx.beginPath();ctx.moveTo(...pts[i-1]);ctx.lineTo(x,y);ctx.stroke()}})
 const len=i=>Math.hypot(pts[i][0]-pts[i+1][0],pts[i][1]-pts[i+1][1])
 $('#measureResult').textContent=pts.length<2?'Tap the two ends of the known length.':len(0)<5||ref<=0?'Reset and enter a positive reference length with distinct endpoints.':pts.length<4?'Tap the two ends of a second span.':'Estimated span ≈ '+fmt(ref*len(2)/len(0))+' '+unit+'. Tap to measure another.'
}
$('#picture').onchange=e=>{
 let f=e.target.files[0];if(!f)return
 const img=new Image(),url=URL.createObjectURL(f)
 img.onload=()=>{URL.revokeObjectURL(url);photo=img;pts=[];ruler();panel()}
 img.onerror=()=>{URL.revokeObjectURL(url);$('#measureTools').hidden=false;$('#measureResult').textContent='Try a JPEG or PNG image.'}
 img.src=url;e.target.value=''
}
$('#load').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>65000)throw Error();assign(JSON.parse(await f.text()));recovery=null;$('#dialog').close();view='angle';switchTab(batches.length?'guide':'layout');if(batches.length)showGroup('list');toast(session?'Loaded for this session only':'Plan loaded')}catch{$('#dialog').close();toast('Choose a valid Crisper plan file.')}e.target.value=''}
const actions={
 original:()=>{if(recovery!==null)download(recovery,'original-recovery.json','application/json')},
 best:()=>{
  const best=recommend(v);if(!best)return
  v={...v,split:best.split};mode=best.mode;view='angle'
  edited=Object.keys(v).some(k=>v[k]!==seed[k]);refresh();panel();up()
 },
 safety:()=>{
  $('#dialogBody').innerHTML='<h2>Cold storage</h2><p>Verify the refrigerator stays at 40°F (4°C) or below with an appliance thermometer. Keep vents open. Separate raw meat and produce.</p><p>Chill perishables and cut produce within 2 hours, or 1 hour above 90°F. Discard them if that time was exceeded. A smell test cannot confirm safety.</p><p>Use or freeze fresh raw chicken and ground meat within 1–2 days. Check elapsed hours, including on day two. The dated list uses calendar days and cannot measure temperature or detect spoilage.</p><p>Produce windows estimate quality under good conditions. Reminders may come earlier to leave time to use an item. Check package instructions.</p>'+sourced('safe')+'<br>'+sourced('meat')
  $('#dialog').showModal()
 },
 undoBatch:()=>{if(removed){batches.splice(removed.i,0,removed.entry);removed=null;store();panel()}},
 photo:ruler,pick:()=>$('#picture').click(),clear:()=>{pts=[];if(photo)mark()},list:csv,save:()=>download(JSON.stringify(snapshot(),null,2),'crisper-plan.json','application/json'),open:()=>$('#load').click(),reset:()=>{$('#dialogBody').innerHTML='<h2>Restore example?</h2><p>Export your plan first to keep the dimensions and food log.</p><button data-do="yes" class="primary">Restore example</button><button data-do="cancel">Cancel</button>'},cancel:()=>$('#dialog').close(),yes:()=>{$('#dialog').close();v={...seed};recovery=null;edited=false;batches=[];removed=null;mode='keep';unit='mm';view='angle';switchTab('layout')},stl:()=>download(stl(v,part),'crisper-'+part+'-mm.stl','model/stl')}
$('#close').onclick=()=>$('#dialog').close()
$('#project').onclick=files;$('#export').onclick=()=>switchTab('print')
$('#home').onclick=()=>{if(tab==='guide'&&item)showGroup(scope);else select('');engine.reset()}
$('#names').onclick=()=>{tags=!tags;$('#names').setAttribute('aria-pressed',tags);engine.labels(tags)}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;const ds=btn.dataset
 if(ds.food)pickFood(ds.food)
 if(ds.scope)showGroup(ds.scope)
 if(ds.back)showGroup(scope)
 if(ds.design){part=ds.design;switchTab('print');return}
 if(ds.used!==undefined){
  const i=Number(ds.used)
  removed={i,entry:batches.splice(i,1)[0]};store();panel();up()
 }
 if(ds.tab)switchTab(ds.tab)
 if(ds.view)changeView(ds.view)
 if(ds.zoom)engine.zoom(Number(ds.zoom))
 if(ds.unit){unit=ds.unit;store();panel();select('')}
 if(ds.mode){mode=ds.mode;view='angle';refresh();panel()}
 if(ds.zone){if(ds.zone==='sauces'&&view!=='door')changeView('door');else{if(ds.zone!=='sauces'&&view==='door')changeView('angle');select(ds.zone)}}
 if(ds.part){part=ds.part;refresh();panel()}
 if(ds.do)actions[ds.do]()
})
$('#panel').addEventListener('change',e=>{
 let el=e.target,k=el.dataset.key;if(!k)return
 let real=+el.value*(unit==='in'&&!fields[k][3]?25.4:1)
 if(el.value===''||!Number.isFinite(real)){el.value=fields[k][3]?v[k]:fmt(v[k]);toast('Enter a number to update the plan.');return}
 let next=constraints({...v,[k]:real})
 if(Math.abs(real-next[k])>0.51)toast('Adjusted to the model range for '+fields[k][0].toLowerCase()+'.')
 v=next;edited=Object.keys(v).some(k=>v[k]!==seed[k]);el.value=fields[k][3]?v[k]:fmt(v[k]);refresh()
 if(tab==='print'){ if(part==='foot')$('#panel .fields+small').textContent='Cut a smooth sheet about '+plan.panel.join(' × ')+' mm. Check tapered walls before cutting. Use one foot near each end.';$('#partAccess').innerHTML=partLink(part,v,'../');$$('[data-part]').forEach(b=>b.querySelector('small').textContent=sizePart(b.dataset.part));if($('#panel .note.alert'))$('#panel .note.alert').remove();if(plan.issues.length)$('#panel').insertAdjacentHTML('beforeend',summary()) }
 if($('#rackCheck'))$('#rackCheck').innerHTML=rackCheck()
 if($('#check'))$('#check').innerHTML=summary()
})
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[type="number"]'))e.target.blur();if(e.key==='Escape'&&!$('#dialog').open){if(item)showGroup(scope);else select('')}})
$('#panel').addEventListener('submit',e=>{
 e.preventDefault()
 const id=e.target.dataset.item,date=e.target.querySelector('input[type=date]')?.value
 if(!foods[id]?.day||!validDay(date)){toast('Choose a valid date up to today.');return}
 if(batches.length>=maxBatches){toast('Remove a finished batch first.');return}
 batches.push({id,date});removed=null;store();showGroup('list')
 toast(session?'Session only. Save a plan file.':foods[id].name+' added to Use first')
})
refresh();panel()

const urlp=new URLSearchParams(location.search)
if(urlp.get('view')==='parts'){
 if(Object.hasOwn(parts,urlp.get('part')))part=urlp.get('part')
 switchTab('print')
}
function reconcile(){
 if(document.hidden)return
 if(!session&&revision.stale()){
  try{assign(JSON.parse(localStorage.getItem(key)));revision=revisions(key);refresh();panel()}catch{}
 }
 if(day!==today()){day=today();if(tab==='guide')panel()}
}
window.addEventListener('pageshow',reconcile)
document.addEventListener('visibilitychange',reconcile)
setInterval(()=>{if(tab==='guide'&&day!==today())reconcile()},60000)
