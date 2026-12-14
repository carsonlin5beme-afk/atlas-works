import {foods,ids,isPantry,today,schedule,references} from './food.js'
import {notes,pantry} from './plan.js'

const colors={onion:'#b56c28',garlic:'#a28a58',long:'#5c9756',leaves:'#528741',peppers:'#d76637',citrus:'#84a331',cheese:'#c38a2b',meat:'#a04a3c',water:'#4d84a2',sauces:'#945534',herbs:'#42835b',yogurt:'#5a7498',first:'#936096'}
const place=f=>isPantry(f.zone)?'Pantry':f.zone==='sauces'?'Door':'Fridge'
export const sourced=key=>'<a href="'+references[key][1]+'" target="_blank" rel="noopener noreferrer">'+references[key][0]+' ↗</a>'
const dayLabel=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const batch=(r,summary=false)=>{
 const f=foods[r.id]
 return '<div class="batch'+(r.urgent?' soon':'')+'"><button data-food="'+r.id+'" data-batch="'+r.i+'"><b>'+f.name+'</b><small>'+f.date+' '+dayLabel(r.date)+' · '+r.status+'</small></button>'+
 (summary?'<button data-scope="list">See all →</button>':'<button class="linebutton" aria-label="Remove '+f.name+' dated '+r.date+'" data-used="'+r.i+'">Remove</button>')+'</div>'
}
export function shelfName(f,plan){
 if(isPantry(f.zone))return 'Pantry · '+(f.zone==='onion'?'Left basket':'Right basket')
 if(f.zone==='sauces')return 'Door · 3 rails'
 const b=plan.boxes.find(b=>b.id===f.zone)
 if(!b)return 'Missing tray · check layout'
 const name=['Base','Lower','Middle','Top'][plan.shelves.filter(y=>b.y>=y).length]
 return name+' · '+notes[f.zone][0]
}
function detail(id,{v,plan,dim,queue}){
 const f=foods[id],dry=isPantry(f.zone),p=dry?pantry(v):plan,b=p.boxes.find(k=>k.id===f.zone)
 const fault=p.issues.find(k=>k.id===f.zone)
 const peers=ids.filter(i=>foods[i].zone===f.zone)
 const row=queue.filter(r=>r.id===id)
 return '<article class="detail'+(dry?' warm':'')+'"><div class="between"><div class="kicker">'+shelfName(f,plan)+'</div><button data-back="1" aria-label="Back to food list">×</button></div>'+
 '<h2>'+f.name+'</h2><div class="lifeline"><b>'+f.life+'</b><span>'+(f.zone==='meat'?'Cold storage limit':f.day?'Typical storage':'Care')+'</span></div>'+
 '<p>'+f.tip+'</p>'+
 (b?'<small class="dimensions">Zone size · '+dim([b.w,b.d,b.h])+'</small>':'')+
 (fault?'<p class="unsafe">'+fault.message+'</p>':p.issues.length?'<p class="unsafe">Fit unresolved. Check '+(dry?'Measure':'Layout')+'.</p>':'')+
 '<div class="how">'+sourced(f.src)+'<button data-tab="'+(dry?'size':'layout')+'">'+(dry?'Size rack':'Check fit')+' →</button></div>'+
 (f.part?(f.part==='foot'?'<small class="partWarning">Printed guides touch sealed packaging only.</small>':'')+'<button class="linebutton full" data-design="'+f.part+'">Design '+(f.part==='foot'?'divider feet':'a jar collar')+' →</button>':'')+
 (f.day?'<form class="logform" data-item="'+id+'"><label>'+f.date+' on<input type="date" aria-label="'+f.date+' on" min="1900-01-01" max="'+today()+'" value="'+today()+'" required></label><button class="primary" type="submit">Log batch</button></form>':'')+
 (f.zone==='meat'?'<p class="unsafe">Use actual elapsed hours. Discard after 48 hours in the refrigerator or sooner if temperature control was lost.</p>':'')+
 '</article>'+row.map(r=>batch(r)).join('')+
 (peers.length>1?'<div class="morefood">'+peers.map(i=>'<button data-food="'+i+'" aria-pressed="'+(id===i)+'">'+foods[i].name+'</button>').join('')+'</div>':'')+
 '<button class="linebutton full mt" data-back="1">← Back to list</button>'
}
export function guide({v,plan,dim,batches,scope,item,removed}){
 const queue=schedule(batches),next=queue[0]
 const controls='<div class="aisles">'+[['all','All food'],['cold','Fridge'],['dry','Pantry'],['list','Use first · '+queue.length]].map(([key,label])=>'<button data-scope="'+key+'" aria-pressed="'+(scope===key)+'">'+label+'</button>').join('')+'</div>'
 const intro='<div class="between"><h1>Keep it fresh</h1><button class="temp" data-do="safety">≤ 40°F · 4°C</button></div>'
 const footer='<p class="guideNote">Food models illustrate placement. Produce times are quality estimates. Review dates are reminders. Follow labels and actual storage conditions. <button data-do="safety">Storage rules</button></p>'
 const undo=removed?'<div class="batch"><span>Batch removed</span><button data-do="undoBatch">Undo</button></div>':''
 if(item)return intro+controls+undo+detail(item,{v,plan,dim,queue})+footer
 if(scope==='list')return intro+controls+undo+
 (next?'<p class="sub">Earliest checks first. Keep raw meat in its own tray. Tap a batch to see its bin.</p>'+queue.map(r=>batch(r)).join(''):'<div class="note"><b>No batches yet</b><p>Pick a food and enter the date for that batch. Log a new one each time you restock.</p><button class="primary mt" data-scope="all">Choose a food →</button></div>')+
 '<p class="guideNote">Dates use local calendar days. Check actual hours for meat. Discard raw chicken or ground meat after 48 hours refrigerated. Logs track age only. Edit quantity and package sizes in Sizes.</p>'+footer
 const dry=scope==='dry',issues=dry?pantry(v).issues:plan.issues
 let html=intro+'<p class="sub">Tap a food to find its bin and track a batch.</p>'+controls+undo
 if(next)html+=batch(next,true)
 if(dry)html+='<section class="dryInfo"><b>Open baskets</b><p>Keep bulbs cool, dry and away from steam. Let air circulate through the sides.</p><button data-tab="size">Measure the pantry rack →</button></section>'
 if(issues.length)html+='<button class="unsafe" data-tab="'+(dry?'size':'layout')+'">'+issues.length+' fit issue'+(issues.length>1?'s':'')+' · Review →</button>'
 html+='<div class="foodRows">'+ids.filter(id=>scope==='all'||dry===isPantry(foods[id].zone)).map(id=>{
  const f=foods[id]
  return '<button data-food="'+id+'"><i style="background:'+colors[f.zone]+'"></i><span>'+f.name+'<small>'+place(f)+' · '+(f.zone==='sauces'?'Rails':notes[f.zone][0])+'</small></span><strong>'+f.life+'</strong><b>›</b></button>'
 }).join('')+'</div>'
 return html+footer
}
