import {icon} from './icons.js'
import {cue} from './experience.js'
import {revisions} from './preferences.js'
import {clean,defaults,cost,totals} from './works-data.js'
import {validate,initial,layout} from './shop-data.js'
import {list,byId,categories,groupIds,tasks,draft,readDraft,add,toggleItem,balance,capability,money,allowance,usd} from './market-data.js'

const S='atlas-workshop-v4',P='atlas-factory-6',D='atlas-shop-draft-v1'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const saved=revisions(S,P),draftVersion=revisions(D),stack=[]
let p=defaults(),s=initial(),d,issue=false,cartWarn=false,backup=null,filter='all',search='',order='featured',ledger,progress,timer
try{
 const plans=localStorage.getItem(P),shop=localStorage.getItem(S)
 if(plans)p=clean(JSON.parse(plans))
 if(shop)s=validate(JSON.parse(shop))
 d=draft(p,s.budget,!!(plans||shop))
}catch{issue=true}
try{
 const v=localStorage.getItem(D)
 if(v)d=readDraft(JSON.parse(v))
}catch{cartWarn=true}
d??=draft(p,s.budget,false)
const dlg=$('#modal'),body=$('#body'),grid=$('#cards')
if(new URLSearchParams(location.search).get('category')==='print')filter='print'
const tones={wood:'#ae6b36',weld:'#b45134',print:'#257160',metal:'#436783',steel:'#775a8c',setup:'#657e46'}
const filters={all:'All tools',wood:'Wood',weld:'Welding',print:'3D print',metal:'Machining',steel:'Steel',setup:'Setup',picked:'My list'}
const btn=(k,t,cl='',attrs='')=>'<button class="'+cl+'" data-do="'+k+'" '+attrs+'>'+t+'</button>'
const arrow='<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>'
const link=(url,t,cl='source')=>'<a class="'+cl+'" href="'+url.replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer">'+t+arrow+'</a>'
const keyTitle=id=>byId[id].title
const chosen=id=>d.selected.includes(id)
const price=id=>allowance(d,id)
const line=(k,v)=>'<div class="datum"><span>'+k+'</span><b>'+v+'</b></div>'
const note=(v,bad=false)=>'<p class="note'+(bad?' warn':'')+'">'+v+'</p>'
const sub=t=>'<p class="sub">'+t+'</p>'
const notice=t=>{clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',3800)}
const delta=n=>(n<0?'−':'+')+money(Math.abs(n))
const swap=id=>id==='big'&&chosen('meter')?'meter':id==='meter'&&chosen('big')?'big':null
const net=id=>usd(price(id)-(swap(id)?price(swap(id)):0))
const base=id=>byId[id].price*(id==='prusa'?2:1)
const ref=a=>a.price?money(a.price)+(a.id==='prusa'?' each':'')+(a.id==='snow'?' campaign':''):'On request'
const safety='<p class="sub">Equipment coverage is a planning check. Confirm training, fire separation, ventilation and PPE before use. Keep hot work separate from wood dust and powder processes. '+link('https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.252','OSHA welding guidance')+'</p>'
function dialog(title,content){
 $('#dialogTitle').textContent=title;body.innerHTML=content
 if(!dlg.open)dlg.showModal()
 body.scrollTop=0
}
function save(){
 try{draftVersion.write([[D,d]]);cartWarn=false}
 catch{cartWarn=true}
}
function change(next,info,sign='place'){
 const before=d,old=progress
 try{d=readDraft(next)}catch{notice('Use a valid budget or equipment allowance.');return}
 if(JSON.stringify(before)===JSON.stringify(d))return
 stack.push(before);if(stack.length>60)stack.shift()
 save();refresh()
 const gained=progress.states.filter((r,i)=>r.complete&&!old.states[i].complete)
 const lost=old.done+gained.length-progress.done
 const message=gained.length?'Tools covered · '+gained[0].title+(gained.length>1?' + '+(gained.length-1)+' more':''):lost?'List updated · '+lost+' project'+(lost===1?' needs':'s need')+' more tools':info
 if(cartWarn)notice('Draft unavailable to save. Export this list before leaving.')
 else if(message)notice(message)
 cue(gained.length?'snap':sign)
}
function loadWorkshop(){
 if(issue||saved.stale()){notice('Reload to use the latest saved plan.');return}
 change(draft(p,s.budget,true),'Loaded workshop equipment and reserves.')
}
function barHTML(cat){
 return '<button class="skill" data-do="skill:'+cat+'" style="--tone:'+tones[cat]+'"><span class="spread">'+categories[cat]+'<span data-total></span></span><span class="railbar"><i></i><b></b></span><small></small></button>'
}
function meters(root,peek=null){
 for(const [i,b] of progress.bars.entries()){
  const el=root.querySelector('[data-do="skill:'+b.cat+'"]')
  if(!el)continue
  const n=peek?.bars[i]?.pct??b.pct
  el.querySelector('[data-total]').textContent=b.pct+'%'+(n!==b.pct?' → '+n+'%':'')
  el.querySelector('i').style.width=b.pct+'%'
  el.querySelector('.railbar b').style.width=n+'%'
  el.querySelector('small').textContent=b.count+' / '+b.rows.length+' projects equipped'
  el.setAttribute('aria-label',categories[b.cat]+' · '+b.pct+'% coverage · '+b.count+' of '+b.rows.length+' projects equipped')
 }
}
function card(a){
 const id=a.id,added=chosen(id),swapId=swap(id)
 const change=added?-price(id):net(id),over=change>0&&change>ledger.left
 const sold=added?'Remove':swapId?'Swap':'Add'
 return '<article class="product'+(added?' selected':'')+'" data-id="'+id+'" style="--tone:'+tones[a.cat]+'">'+
 '<div class="spread tagline"><span class="tag">'+categories[a.cat]+'</span>'+(added?'<span class="included">'+icon('check',13)+' In list</span>':!a.station?'<span>Budget only</span>':'')+'</div>'+
 btn('detail:'+id,'<img alt="'+a.model+'" width="260" height="165" loading="lazy" src="'+a.photo+'">','photo','aria-label="Details for '+a.title+'"')+
 btn('detail:'+id,a.title,'title')+'<p>'+a.model+'</p>'+
 '<div class="price spread">'+btn('detail:'+id,'<b>'+money(price(id))+'</b><small>'+(swapId?'Net '+delta(change):'Plan cost')+'</small>','quote','aria-label="Edit cost for '+a.title+'"')+
 btn('pick:'+id,icon(added?'minus':swapId?'history':'plus',16)+sold,added?'outline':'solid','aria-label="'+sold+' '+a.title+'" aria-pressed="'+added+'"')+'</div>'+
 '<div class="seller spread">'+link(a.link,a.button)+'<small>'+ref(a)+'</small></div>'+
 (over?'<span class="excess">Would exceed budget by '+money(change-ledger.left)+'</span>':'')+'</article>'
}
function cards(){
 let data=list.filter(a=>(filter==='all'||filter==='picked'&&chosen(a.id)||filter===a.cat)&&[a.title,a.model,a.store,a.summary,categories[a.cat]].join(' ').toLowerCase().includes(search))
 if(order==='low'||order==='high')data.sort((a,b)=>(price(a.id)-price(b.id))*(order==='low'?1:-1))
 if(order==='gain'){
  const gain=a=>chosen(a.id)?-1:capability(add(d,a.id)).done-progress.done
  data.sort((a,b)=>gain(b)-gain(a)||price(a.id)-price(b.id))
 }
 $('#result').textContent=data.length+' of '+list.length+' items · USD'
 for(const btn of $$('#filters button'))btn.setAttribute('aria-pressed',btn.dataset.do==='filter:'+filter)
 const active=document.activeElement?.closest('#cards [data-do]')?.dataset.do
 grid.innerHTML=data.length?data.map(card).join(''):'<div class="empty"><h3>No matching equipment</h3>'+btn('reset','Show every machine','outline mt')+'</div>'
 if(active)grid.querySelector('[data-do="'+active+'"]')?.focus({preventScroll:true})
}
function refresh(){
 ledger=balance(d,p);progress=capability(d)
 const {left,total,equipment,reserved}=ledger
 $('#budget').value=d.budget;$('#targetNumber').textContent=d.budget.toLocaleString('en-US')
 $('#leftover').textContent=money(Math.abs(left))
 $('#remain').textContent=left<0?'Over budget':'Remaining'
 $('#budgetCard').classList.toggle('over',left<0)
 $('#full').checked=d.full
 $('#fill').style.width=(d.budget?Math.min(100,100*total/d.budget):total?100:0)+'%'
 $('#breakdown').innerHTML=line('Equipment',money(equipment))+line('Site & power',d.full?money(reserved):'Excluded')
 $('#compact').innerHTML='<small>'+money(d.budget)+' budget</small><strong>'+money(Math.abs(left))+(left<0?' over':' left')+'</strong>'
 $('#compact').classList.toggle('red',left<0)
 for(const b of progress.bars){
  const el=$('#mini-'+b.cat)
  el.querySelector('i').style.width=b.pct+'%'
  el.querySelector('em').textContent=b.pct+'%'
  el.setAttribute('aria-label','View '+categories[b.cat]+' · '+b.pct+'%')
 }
 $('#count').textContent=d.selected.length
 $('#miniCount').innerHTML='<b>'+progress.done+' / '+tasks.length+'</b> projects'
 $('#opened').innerHTML='<b>'+progress.done+' <span>/ '+tasks.length+'</span></b> projects equipped'
 $('#undo').disabled=!stack.length
 $('#clear').disabled=!d.selected.length
 for(const b of $$('#targets button'))b.setAttribute('aria-pressed',+b.dataset.do.split(':')[1]===d.budget)
 $('#picks').innerHTML=d.selected.length?d.selected.slice().reverse().map(id=>'<div class="pick">'+btn('detail:'+id,keyTitle(id)+'<small>'+money(price(id))+'</small>','name')+btn('pick:'+id,icon('x',15),'','aria-label="Remove '+keyTitle(id)+' from my list"')+'</div>').join(''):sub('Add a machine to see what it lets you build.')
 meters($('#right'));cards()
 const todo=progress.states.filter(r=>!r.complete).sort((a,b)=>Number(b.diff<=left)-Number(a.diff<=left)||b.ratio-a.ratio||a.diff-b.diff)
 const idea=todo.find(t=>t.cat===filter)||todo[0]
 $('#suggest').innerHTML=idea?'<div class="eyebrow">Next project</div><h3>'+idea.title+'</h3>'+sub(idea.missing.map(keyTitle).join(' + '))+btn('skill:'+idea.cat,'See requirements '+icon('chev',14),'link'):
 note('Your list covers every example. Review your layout and site needs.')
}
function detail(id){
 const a=byId[id],other=swap(id),picked=chosen(id),affected=progress.states.filter(r=>r.needs.some(g=>g.includes(id)))
 const priceField=(k,name)=>'<label>'+name+'<input id="cost-'+k+'" type="number" min="0" max="999999" step="0.01" required value="'+d.prices[k]+'"></label>'
 dialog(a.title,'<div class="portrait"><img src="'+a.photo+'" alt="'+a.model+'"></div><h3>'+a.model+'</h3>'+sub(a.summary)+
 '<div class="offer">'+line(a.store,ref(a))+link(a.link,a.button+' · '+a.store,'primaryLink')+'</div>'+
 '<form id="prices" data-id="'+id+'">'+priceField(id,id==='snow'?'Printer allowance · USD':'Plan cost · USD')+(id==='snow'?priceField('finish','Support & finishing · USD'):'')+
 '<div class="spread">'+(a.price?btn('sticker:'+id,'Use '+money(base(id))+(id==='prusa'?' for pair':''),'link','type="button"'):sub('Enter your quoted amount.'))+'<button class="outline" type="submit">Save cost</button></div></form>'+
 (a.station?'':note('Budget only. This item has no 3D station or power schedule yet.'))+
 (other?note('Replaces '+byId[other].model+' · '+delta(net(id))):'')+
 btn((picked?'pick:':'commit:')+id,picked?'Remove from list':(other?'Swap into plan':'Add to list')+' · '+money(price(id)),'solid wide mt','id="addQuote"')+
 '<h3 class="mt">What it supports</h3>'+sub(affected.map(r=>r.title).join(' · '))+
 (a.station?(a.station!=='large'||p.large===id?'<a class="inspect" href="factory.html#'+a.station+'/operate">'+icon('cube')+' Explore in 3D</a>':sub('Apply the selected model in Review to inspect it in your workshop.')):'')+
 (a.cat==='weld'?safety:'')+'<div class="attribution">'+link(a.original,'Reference image · '+a.photoBy)+'</div>')
}
function skill(cat){
 const bar=progress.bars.find(b=>b.cat===cat)
 dialog(categories[cat],'<div class="skillIntro">'+bar.pct+'% coverage · '+bar.count+' of '+bar.rows.length+' projects equipped</div>'+
 sub('Each project below counts equally. Each required tool fills part of that project. Equivalent machines count once.')+
 bar.rows.map(r=>{
  const titles=r.needs.map(group=>{
   const key=group.find(chosen)
   return '<span class="'+(key?'met':'need')+'">'+(key?icon('check',14):icon('plus',14))+(key?keyTitle(key):group.map(keyTitle).join(' or '))+'</span>'
  }).join('')
  const remove=r.missing.map(swap).filter(Boolean)
  return '<section class="recipe"><h3>'+r.title+'</h3><div class="needs">'+titles+'</div>'+
  (r.complete?'<b class="ready">Equipment covered</b>'+(r.url?'<a class="inspect" href="'+r.url+'">Open project →</a>':''):
  (remove.length?note('Replaces '+remove.map(keyTitle).join(', ')):'')+btn('bundle:'+r.code,'Add '+r.missing.length+' missing · '+delta(r.diff),'outline wide')+
  (r.diff>ledger.left?sub('Would leave you '+money(r.diff-ledger.left)+' over budget.'):'') )+'</section>'
 }).join('')+(cat==='weld'?safety:cat==='steel'?note('Metal powder processing requires specialist approval and facilities. The plan includes recovery and finishing allowances.',true):'')+
 btn('filter:'+cat,'Browse '+categories[cat].toLowerCase(),'solid wide mt'))
}
function about(){
 dialog('How the Shop works',sub('Start with a blank list or load your workshop. Add and remove equipment to test combinations. Seller links open outside Atlas. Nothing is purchased here.')+
 '<h3 class="mt">Two different prices</h3>'+sub('Plan cost is an editable allowance for the station. A seller price covers the linked listing only. Select a machine to use its price, enter a quote or review extra costs. Listing snapshots were checked December 2026. Availability can change.')+
 '<h3 class="mt">Progress by project</h3>'+sub('Each project contributes an equal share of its category. Covering half of the required tools earns half of that share. Choosing a second machine for the same role adds no further credit. Bars cover these examples only.')+
 '<h3 class="mt">What stays separate</h3>'+sub('Budget-only purchases are carried into Workshop as a cost. They have no position, electrical demand or 3D model. Site, startup and the current power system are included when you use the full workshop budget. Review shows the total before applying.')+safety)
}


function review(){
 const actual=draft(p,s.budget,true),removed=actual.selected.filter(id=>!chosen(id)),added=d.selected.filter(id=>!actual.selected.includes(id))
 const extras=d.selected.filter(k=>!byId[k].station),conflicts=layout(s,ledger.config).conflicts
 const pending=saved.stale()||draftVersion.stale()||issue
 dialog('Review your list',
 '<div class="spread">'+btn('compare','Compare prices','link')+btn('settings','Budget','link')+btn('csv',icon('download',15)+' Export CSV','link')+'</div>'+
 (d.selected.length?d.selected.map(id=>'<div class="reviewProduct"><img width="45" height="43" src="'+byId[id].photo+'" alt=""><div>'+btn('detail:'+id,keyTitle(id),'link')+'<small>'+money(price(id))+' · '+link(byId[id].link,byId[id].store)+'</small></div>'+btn('drop:'+id,icon('x',16),'square','aria-label="Remove '+keyTitle(id)+' from review"')+'</div>').join(''):sub('Your list is empty. Choose machines to create a workshop.'))+
 '<div class="totals">'+line('Equipment',money(ledger.equipment))+line('Site & utilities',money(cost(p,'site')))+line('Startup pool',money(cost(p,'launch')))+line('Solar & storage',money(ledger.pv+ledger.bank))+line('Full workshop',money(ledger.full))+
 line(d.full?'Budget':'Equipment target',money(d.budget))+line('Shop balance',money(ledger.left))+'</div>'+
 (d.full?'':note('You are comparing equipment only. Workshop includes another '+money(ledger.reserved)+' for the site, startup and power. The existing workshop budget of '+money(s.budget)+' will stay unchanged.'))+
 '<h3 class="mt">If applied to Workshop</h3>'+line('Current total',money(totals(p).total))+line('Projected total',money(ledger.full))+line('Projected balance',money((d.full?d.budget:s.budget)-ledger.full))+
 (added.length?sub('<b>Added</b> · '+added.map(keyTitle).join(', ')):'')+
 (removed.length?note('<b>Removed from Workshop</b><br>'+removed.map(keyTitle).join(', ')+'. Your current equipment selection will be replaced.',true):'')+
 (extras.length?note('<b>Cost only</b> · '+extras.map(keyTitle).join(', ')+'. No floor space or power has been assigned to these items.'):'')+
 (conflicts.length?note('Layout conflicts · '+conflicts.join('. ')+'. Adjust the floor plan before relying on fit.',true):'')+
 ((d.full?d.budget:s.budget)<ledger.full?note('The projected workshop exceeds its budget.',true):'')+
 (d.selected.some(id=>byId[id].cat==='weld')?safety:'')+
 (pending?note('This list or workshop is out of date or unavailable. Export your draft or reload before applying.',true):'')+
 btn('apply',removed.length?'Replace workshop selection':'Apply list to workshop','solid wide mt',pending||!d.selected.length?'disabled':'')+
 (backup?btn('restore','Undo last workshop change','outline wide mt'):'')+
 sub('Only the workshop plan changes. Site settings and station positions stay in place. You can undo this change here until you leave the page.'))
}
function applyPlan(undo=false){
 const old={p,s},next=undo?backup:{p:ledger.config,s:validate({...s,budget:d.full?d.budget:s.budget})}
 if(!next||issue||!d.selected.length&&!undo)return
 if(!undo&&draftVersion.stale()){review();return}
 try{saved.write([[P,next.p],[S,next.s]])}
 catch{dialog('Could not apply list',note('The plan changed elsewhere or saving is unavailable. Export your list and reload to try again.',true));return}
 p=next.p;s=next.s;backup=undo?null:old
 refresh()
 dialog(undo?'Workshop restored':'Workshop updated',line('Workshop total',money(totals(p).total))+line('Remaining',money(s.budget-totals(p).total))+
 sub('Your shopping list is still available on this page.')+'<a class="inspect" href="./">Open my workshop →</a>'+
 (undo?'':btn('restore','Undo workshop change','outline wide mt')))
}
function sellerList(){
 const prices={...d.prices}
 for(const id of d.selected)if(byId[id].price)prices[id]=base(id)
 return {...d,prices}
}
function compare(){
 const next=sellerList(),comparison=balance(next,p)
 const checked=d.selected.filter(id=>byId[id].price),kept=d.selected.filter(id=>!byId[id].price)
 dialog('Compare seller prices',sub('See how listed hardware prices change your budget. The difference can include accessories, support and setup that a base listing leaves out.')+
 (d.selected.length?'<div class="totals">'+line('Current equipment',money(ledger.equipment))+line('With listed prices',money(comparison.equipment))+line('Change in spending',delta(comparison.equipment-ledger.equipment))+line('New balance',money(comparison.left))+'</div>':
 note('Add machines first to compare their prices.'))+
 checked.map(k=>line(keyTitle(k),money(price(k))+' → '+money(allowance(next,k)))).join('')+
 (kept.length?note('Kept at your estimate · '+kept.map(keyTitle).join(', ')):'')+
 (chosen('prusa')?sub('Both desktop printers are included.'):'')+
 (chosen('snow')?sub('The steel campaign price keeps your separate '+money(d.prices.finish)+' support allowance.'):'')+
 (checked.length?sub('The following change affects this shopping list only. Review before applying prices to Workshop.')+
 btn('replacePrices','Use listed prices for '+checked.length+' item'+(checked.length===1?'':'s'),'solid wide mt'):'')+
 btn('close','Keep my prices','outline wide mt'))
}
function settings(){
 dialog('Shopping budget','<form id="set"><label>Budget in dollars<input type="number" required min="0" max="5000000" step="1" id="newTarget" value="'+d.budget+'"></label>'+
 '<label class="option"><input type="checkbox" id="include" '+(d.full?'checked':'')+'> Include site, startup & power</label>'+line('Equipment',money(ledger.equipment))+line('Site, startup & power',money(ledger.reserved))+
 '<button type="submit" class="solid wide mt">Update budget</button></form>'+btn('load','Load my workshop','outline wide mt')+btn('clear','Clear selection','outline wide mt')+btn('compare','Compare seller prices','outline wide mt')+btn('about','How we price stations','link mt'))
}
function exportList(){
 const rows=[['Atlas Works','Shopping plan USD','Price snapshots December 2026'],['Target',d.budget],['Include reserves',d.full],['Equipment',ledger.equipment],['Site',cost(p,'site')],['Startup',cost(p,'launch')],['Power',ledger.pv+ledger.bank],['Shopping balance',ledger.left],['Full workshop',ledger.full],[],['Machine','Model','Plan cost USD','Listing each USD','Listing quantity','Vendor','URL','Scope']]
 for(const id of d.selected){
  const a=byId[id]
  rows.push([a.title,a.model,price(id),a.price??'Quote',id==='prusa'?2:1,a.store,a.link,a.station?'Station':'Budget only'])
 }
 if(chosen('snow'))rows.push(['Steel support included above',d.prices.finish])
 rows.push([],['Category','Example project','Equipment covered','Missing'])
 for(const row of progress.states)rows.push([categories[row.cat],row.title,row.complete,row.missing.map(keyTitle).join(' + ')])
 const esc=t=>'"'+String(typeof t==='number'?Number(t.toFixed(2)):t).replaceAll('"','""')+'"'
 const href=URL.createObjectURL(new Blob([rows.map(row=>row.map(esc).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a')
 a.href=href;a.download='Atlas-machine-shop.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),10000)
}
function setBudget(n,full=d.full){
 if(Number.isInteger(n)&&n>=0&&n<=5000000)change({...d,budget:n,full},'Budget updated')
 else{$('#budget').value=d.budget;notice('Enter a whole dollar amount from $0 to $5,000,000.')}
}
function priceEdit(id){
 const prices={...d.prices,[id]:$('#cost-'+id).valueAsNumber}
 if(id==='snow')prices.finish=$('#cost-finish').valueAsNumber
 return {...d,prices}
}
function previewQuote(){
 const form=$('#prices')
 if(!form)return
 const id=form.dataset.id
 if(chosen(id))return
 const value=allowance(priceEdit(id),id),valid=form.checkValidity()
 $('#addQuote').disabled=!valid
 $('#addQuote').textContent=valid?(swap(id)?'Swap into plan':'Add to list')+' · '+money(value):'Check plan cost'
}
body.addEventListener('input',previewQuote)
function action(op){
 const [k,id]=op.split(':')
 if(k==='close'){dlg.close();return}
 if(k==='about')return about()
 if(k==='skill')return skill(id)
 if(k==='settings')return settings()
 if(k==='compare')return compare()
 if(k==='replacePrices'){dlg.close();change(sellerList(),'Seller prices applied to the list. Undo to restore.');return}
 if(k==='skills'){
  dialog('Your capabilities',groupIds.map(barHTML).join('')+btn('about','How progress works','link mt'));meters(body);return
 }
 if(k==='detail')return detail(id)
 if(k==='review')return review()
 if(k==='csv')return exportList()
 if(k==='sticker'){$('#cost-'+id).value=base(id);previewQuote();return}
 if(k==='commit'){
  if(!$('#prices').reportValidity())return
  const next=add(priceEdit(id),id)
  dlg.close();change(next,keyTitle(id)+' added');return
 }
 if(k==='apply'||k==='restore')return applyPlan(k==='restore')
 if(k==='edit'){$('#budget').focus();$('#budget').select();return}
 if(dlg.open)dlg.close()
 if(k==='bundle'){
  const task=progress.states.find(r=>r.code===id)
  change(task.missing.reduce(add,d),'Added required tools')
 }else if(k==='pick'||k==='drop'){
  const picked=chosen(id)
  change(toggleItem(d,id),keyTitle(id)+(picked?' removed':' added'),picked?'remove':'place')
  if(k==='drop')review()
 }else if(k==='undo'&&stack.length){d=stack.pop();save();refresh();cue('remove');notice('Last list change undone.')}
 else if(k==='budget')setBudget(+id)
 else if(k==='load')loadWorkshop()
 else if(k==='clear')change({...d,selected:[]},'Selection cleared. Undo to restore.','remove')
 else if(k==='filter'||k==='reset'){
  filter=id||'all';search='';$('#query').value='';refresh();window.scrollTo(0,0)
 }
}
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
$('#meters').innerHTML=groupIds.map(barHTML).join('')
$('#miniMeters').innerHTML=groupIds.map(cat=>btn('skill:'+cat,'<span>'+({wood:'Wood',weld:'Weld',print:'3D print',metal:'Machine',steel:'Steel',setup:'Setup'}[cat])+' <em></em></span><b><i></i></b>','','id="mini-'+cat+'" style="--tone:'+tones[cat]+'"')).join('')
$('#filters').innerHTML=Object.entries(filters).map(([k,t])=>btn('filter:'+k,t)).join('')
document.addEventListener('click',e=>{
 const actionButton=e.target.closest('[data-do]')
 if(actionButton&&!actionButton.disabled)action(actionButton.dataset.do)
})
$('#full').onchange=e=>setBudget(d.budget,e.target.checked)
$('#budget').onchange=e=>setBudget(e.target.valueAsNumber)
$('#budget').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
$('#query').oninput=e=>{search=e.target.value.trim().toLowerCase();cards()}
$('#sort').onchange=e=>{order=e.target.value;cards()}
body.addEventListener('submit',ev=>{
 ev.preventDefault()
 const form=ev.target
 if(form.id==='prices'){
  change(priceEdit(form.dataset.id),'Plan cost updated')
 }else if(form.id==='set')setBudget($('#newTarget').valueAsNumber,$('#include').checked)
 dlg.close()
})
grid.addEventListener('pointerover',e=>{
 const b=e.target.closest('[data-do^="pick:"]')
 if(b&&b.getAttribute('aria-pressed')!=='true'&&e.pointerType==='mouse')meters($('#right'),capability(toggleItem(d,b.dataset.do.split(':')[1])))
})
grid.addEventListener('pointerout',e=>{if(e.target.closest('[data-do^="pick:"]'))meters($('#right'))})
window.addEventListener('pageshow',e=>{if(e.persisted&&!cartWarn&&(saved.stale()||draftVersion.stale()))location.reload()})
refresh()
if(issue||cartWarn)notice('Saved plan unavailable. Export your list before leaving.')

