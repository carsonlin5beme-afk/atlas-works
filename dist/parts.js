import {viewer} from './viewer.js'
import {timeline} from './motion.js'
import {assembly,partFile,envelope} from './assembly.js'
import {icon} from './icons.js'
import {catalog,round,pick,opening,equal,fits,current,applied,useRevision,journal,appendRevision,appendTrial,mergeJournal,blank} from './records.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const esc=x=>String(x??'').replace(/[&<>"']/g,i=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[i])
const params=new URLSearchParams(location.search)
const k=Object.hasOwn(catalog,params.get('part'))?params.get('part'):'collar',spec=catalog[k]
const panel=$('#panel'),sticky=$('#sticky'),dialog=$('#modal'),rail=$('#rail')
const model=viewer(()=>{},f=>{if(f===undefined)return lift.value;lift.set(f)})
const lift=timeline($('#lift'),{label:spec.lift,from:'Seat part',to:spec.lift,duration:1650,apply:(v,b)=>model.spread(v,b)})
lift.set(.75,false)
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const stamp=d=>new Date(d).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})
const act=(key,label,ic='',cls='outline',value='',args='')=>'<button class="'+cls+'" data-act="'+key+'" data-val="'+esc(value)+'" '+args+'>'+(ic?icon(ic):'')+label+'</button>'
const pressed=b=>'aria-pressed="'+b+'"'
const opts=(list,value)=>list.map(([x,t])=>'<option value="'+esc(x)+'" '+(x===value?'selected':'')+'>'+esc(t)+'</option>').join('')
const selectBox=(id,title,options,value)=>'<label class="field">'+title+'<span class="select"><select aria-label="'+title+'" id="'+id+'">'+opts(options,value)+'</select>'+icon('down')+'</span></label>'
const divider='<div class="rule"></div>'
let data=blank(),rev=null,edit=current(k),parent=null,compare=null,tab='history',mode='single',sample=false,trial=null,entry={},photoView=false,busy=false,hasDB=true,clock
const countTrials=r=>{const n=data.trials.filter(t=>t.rev===r.id).length;return n+(n===1?' trial':' trials')}
const forRev=()=>data.trials.filter(t=>t.rev===rev?.id).slice().reverse()
const selected=()=>rev?'Rev '+rev.name:'Draft'
const trialInfo=()=>trial||entry
const find=id=>data.revisions.find(r=>r.id===id)
const mean=v=>opening(k,v)+' mm'
const project=k==='rest'?'./bench.html#part':'fridge/?view=parts&part='+k
const printer='./bench.html?source=factory&station=prusa&part='+k+'#fit'
function toast(s){clearTimeout(clock);$('#toast').textContent=s;clock=setTimeout(()=>$('#toast').textContent='',3650)}
function modal(title,s){$('#dialogTitle').textContent=title;$('#body').innerHTML=s;dialog.showModal()}
function download(data,filename,type){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type}));link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),20000)
}
function chooseRev(r,source){
 rev=r||null;edit=rev?{...r.values}:source?{...source}:current(k);parent=rev?.id||null
 compare=find(r?.parent)||data.revisions.filter(t=>t.id!==r?.id).at(-1)||null
 mode=compare?'overlay':'single';sample=false;tab='history';trial=null;entry={};photoView=false
}
function newDraft(src){
 const old=rev
 chooseRev(null,src)
 parent=old?.id||null;compare=old||compare;mode=compare?'overlay':'single'
}
function showTrial(t){
 trial=t||null;tab='trials';mode='single'
 entry={target:spec.sample?'sample':'full',notes:'',printer:'',material:'',result:'',measured:null,photo:null,point:null}
 sample=trialInfo().target==='sample';photoView=!!trialInfo().photo
}
function resetScroll(){
 $('#scroll').scrollTop=0
 if(innerWidth<=800&&scrollY>103)scrollTo({top:103,behavior:'instant'})
}
function updateURL(){
 const path=new URL(location.href)
 path.search='';path.searchParams.set('part',k)
 if(rev)path.searchParams.set('rev',rev.id)
 else path.searchParams.set('source','plan')
 if(tab==='trials')path.searchParams.set('tab','trials')
 if(trial)path.searchParams.set('trial',trial.id)
 history.replaceState(null,'',path)
}
let lastScene,lastKind
function draw(){
 const isPhoto=tab==='trials'&&photoView&&trialInfo().photo
 $('#evidence').hidden=!isPhoto
 $('#stage').style.visibility=isPhoto?'hidden':''
 $('.labControls').hidden=!!isPhoto
 $('#photoHelp').hidden=!isPhoto
 const title=tab==='history'?'Part history':'Fit trials'
 document.title=title+' · '+spec.name+' · Atlas Works'
 $('#sceneTitle').innerHTML='<h1>'+title+'</h1><p>'+(sample?spec.sample:spec.name)+' · '+selected()+'</p>'
 let options=[]
 if(tab==='history'&&compare)options=[['single','Single','cube'],['overlay','Overlay','layers'],['split','Split','split']]
 else if(tab==='trials'&&trialInfo().photo)options=[['single','3D','cube'],['photo','Photo','photo']]
 else if(tab==='history'&&spec.sample)options=[['full','Full part','cube'],['sample',spec.sample,'layers']]
 const view=isPhoto?'photo':tab==='history'&&!compare?(sample?'sample':'full'):mode
 $('#modes').hidden=!options.length
 $('#modes').innerHTML=options.map(([id,name,ic])=>act('view',name,ic,'',id,pressed(id===view))).join('')
 $('#legend').hidden=mode==='single'||!compare||tab==='trials'
 $('#legend').innerHTML=compare?'<span>Rev '+compare.name+'</span><span>'+selected()+'</span>':''
 if(isPhoto){
  lift.stop()
  const pic=$('#bench')
  if(pic.getAttribute('src')!==trialInfo().photo)pic.src=trialInfo().photo
  $('#photoTarget').style.cursor=trial?'default':'crosshair'
  $('#photoHelp').textContent=trial?'Saved bench photo · '+stamp(trial.when):'Tap the photo to mark the contact point.'
  sizePhoto();return
 }
 const key=JSON.stringify([k,mode,sample,edit,compare?.values])
 if(lastScene===key){model.spread(lift.value);return}
 const kind=[k,mode,sample].join()
 model.build('lab','iso',{retain:kind===lastKind,buildScene:root=>assembly(root,{kind:k,values:edit,compare:compare?.values,mode,sample,lift:lift.value})})
 lastScene=key;lastKind=kind
}
function sizePhoto(){
 if($('#evidence').hidden)return
 const p=$('#bench'),pad=$('#evidence')
 if(!p.naturalWidth)return
 const scale=Math.min(pad.clientWidth/p.naturalWidth,pad.clientHeight/p.naturalHeight)
 Object.assign($('#photoTarget').style,{width:p.naturalWidth*scale+'px',height:p.naturalHeight*scale+'px'})
 const pt=trialInfo().point
 $('#spot').hidden=!pt
 if(pt)Object.assign($('#spot').style,{left:pt[0]*100+'%',top:pt[1]*100+'%'})
}
$('#bench').onload=sizePhoto;new ResizeObserver(sizePhoto).observe($('#evidence'))
$('#photoTarget').onclick=e=>{
 if(trial)return
 const r=$('#bench').getBoundingClientRect()
 const pos=e.detail?[(e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height]:[.5,.5]
 entry.point=pos.map(x=>Math.min(1,Math.max(0,x)));sizePhoto()
}
function gly(v){
 const d=opening(k,v),radius=Math.min(17,9+d/18)
 let path=k==='rest'?'<path fill="#d74212" d="M4 11l8-5 4 8q7 8 14-4l7-4 2 19-9 7H4Z"/><path fill="#ff712e" d="M4 11h5a9 9 0 0 0 18 0h5v21H4Z"/>':
 k==='foot'?'<path fill="#d34b18" d="M2 29l10-5h4V7l6-4v20h4V7l6-4v20h8l-7 7z"/><path stroke="#fb6822" stroke-width="5" fill="none" d="M2 30h32M13 29V9m10 20V9"/>':
 '<rect transform="matrix(.9 .33 -.88 .33 21 12)" width="22" height="22" rx="3" fill="#ef5018"/><ellipse cx="21" cy="20" rx="'+radius+'" ry="6" fill="#d44010"/><rect x="'+(21-radius)+'" y="13" width="'+(radius*2)+'" height="7" fill="#ed571f"/><ellipse cx="21" cy="13" rx="'+radius+'" ry="6" fill="#ff8b50"/><ellipse cx="21" cy="13" rx="'+(radius-2.5)+'" ry="4.3" fill="#97300c"/><ellipse cx="21" cy="14.8" rx="'+(radius-4)+'" ry="2.6" fill="#ffb18c"/>'
 return '<svg width="43" height="38" viewBox="0 0 42 38" aria-hidden="true">'+path+'</svg>'
}
function railUI(){
 const live=applied(k)
 const items=tab==='trials'?forRev().map(t=>act('record',(t.photo?'<img alt="" loading="lazy" decoding="async" src="'+t.photo+'">':icon('tool',22))+'<span>'+t.result+'<small>'+(t.target==='sample'?spec.sample:'Full part')+(t.measured?' · '+t.measured+' mm':'')+'</small></span>','','',t.id,pressed(trial===t))):
 data.revisions.map(r=>act('rev',gly(r.values)+'<span class="'+(r.id===live?.id?'used':'')+'">Rev '+r.name+'<small>'+mean(r.values)+' · '+countTrials(r)+'</small></span>','','',r.id,pressed(r===rev)))
 if(tab==='history'&&!rev)items.push(act('noop',gly(edit)+'<span>Draft<small id="draftSize">'+mean(edit)+'</small></span>','','','',pressed(true)))
 if(tab==='history'&&rev)items.push(act('new','New revision','plus','new'))
 if(tab==='trials')items.push(act('newtrial',trial?'New trial':'New trial · '+selected(),'plus','new','',pressed(!trial)))
 rail.innerHTML=items.join('')
 const chosen=rail.querySelector('[aria-pressed=true]')
 if(chosen)rail.scrollLeft=Math.max(0,chosen.offsetLeft-rail.clientWidth/2+chosen.offsetWidth/2)
}
function status(){
 if(!compare)return '<div class="measure"><span>'+spec.slot+'</span><b>'+mean(edit)+'</b></div>'
 const rows=spec.fields.map(([key,label])=>[label,compare.values[key],edit[key]])
 const x=opening(k,compare.values),y=opening(k,edit),delta=round(y-x)
 rows.push([spec.slot,x,y])
 return '<table><thead><tr><th>Millimeters</th><th>Rev '+compare.name+'</th><th>'+selected()+'</th></tr></thead><tbody>'+rows.map(([n,a,b])=>'<tr><td>'+n+'</td><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</tbody></table><small class="mt">'+(delta?Math.abs(delta)+' mm '+(delta>0?'wider':'narrower')+' than Rev '+compare.name+'.':'The opening is unchanged.')+'</small>'
}
function planActions(){
 const live=applied(k),isUsed=rev&&rev.id===live?.id
 return divider+'<h3 class="split">Linked projects'+(isUsed?'<span class="tag active">In use</span>':'')+'</h3><p class="sub">'+(isUsed?selected()+' is the current fit in both views.':'Current opening · '+mean(current(k))+(live?' · Rev '+live.name:'')+'.')+'</p>'+
 '<div class="linkpair mt"><a href="'+project+'">'+icon(k==='rest'?'fan':'fridge')+spec.plan+'</a><a href="'+printer+'">'+icon('print')+'Print bench</a></div>'+
 (rev&&!isUsed?act('use','Use '+selected()+' in both projects','check','wide outline mt'):'')
}
function exportsUI(){
 return divider+'<h3>Print '+selected().toLowerCase()+'</h3><p class="sub">'+envelope(k,edit).join(' × ')+' mm · full part</p>'+
 '<div class="linkpair mt">'+(spec.sample?act('download',spec.sample,'download','outline','sample'):'')+act('download','Full STL','download','outline','full')+'</div>'
}
function header(){
 return '<div class="pickPart"><select aria-label="Part" id="kind">'+opts(Object.entries(catalog).map(([i,a])=>[i,a.name]),k)+'</select>'+icon('down',22)+'</div>'
}
function historyUI(){
 const others=data.revisions.filter(r=>r!==rev)
 const draft='<h3>'+(parent?'Edit a copy of Rev '+find(parent).name:'Set the dimensions')+'</h3><p class="sub">'+(parent?'Your saved version will stay intact.':'Start from the plan and check the dimensions against your part.')+'</p>'+
 '<div class="formgrid mt">'+spec.fields.map(([key,name,min,max,step])=>'<label class="field">'+name+'<span><input data-field="'+key+'" type="number" aria-label="'+name+'" value="'+edit[key]+'" step="'+step+'" min="'+min+'" max="'+max+'" required inputmode="decimal">mm</span></label>').join('')+'</div><div id="warning" role="alert" class="message"></div>'
 const summary=rev?'<div class="split"><h3>'+selected()+'</h3><small>'+stamp(rev.when)+'</small></div><p class="sub">'+spec.fields.map(([key,name])=>name+' '+edit[key]+' mm').join(' · ')+'</p>':draft
 const select=others.length?'<div class="mt">'+selectBox('compare','Compare with',others.map(r=>[r.id,'Rev '+r.name+' · '+mean(r.values)]),compare?.id)+'</div>':''
 return header()+summary+select+'<div id="comparison">'+status()+'</div>'+
 (rev?'<p class="sub mt">'+(forRev().length?'Last fit · '+forRev()[0].result+' · '+stamp(forRev()[0].when):'No physical trial recorded yet.')+'</p>':'')+
 '<div id="links">'+planActions()+'</div><div id="exports">'+exportsUI()+'</div>'+
 '<small class="mt">Stored in this browser. Use Part files for a backup with photos.</small>'
}

function trialsUI(){
 if(!rev)return header()+'<h3>Save a revision first</h3><p class="sub">A fit trial belongs to one version of a part. Save these measurements to start the first test.</p>'+status()
 const t=trialInfo()
 let start=header()+'<h3 class="split">'+selected()+'<span class="tag">'+mean(edit)+'</span></h3>'
 if(trial)return start+divider+'<h3 class="split">'+(sample?spec.sample:'Full part')+'<span class="tag active">'+t.result+'</span></h3><p class="sub">'+stamp(t.when)+'</p>'+
 '<div class="trialdata mt"><h4>Measured '+spec.slot.toLowerCase()+'</h4><p>'+(t.measured?t.measured+' mm':'Unrecorded')+'</p><small>Printer</small><p>'+esc(t.printer||'Unrecorded')+'</p><small>Material</small><p>'+esc(t.material||'Unrecorded')+'</p><small>Bench notes</small><p>'+esc(t.notes||'No notes')+'</p></div>'+
 (t.photo?act('save-photo','Download bench photo','download','wide outline mt'):'')+planActions()+exportsUI()
 return start+'<p class="sub">Record what you observed on the physical part.</p>'+
 (spec.sample?'<div class="mt">'+selectBox('target','Test piece',[['sample',spec.sample],['full','Full part']],t.target)+'</div>':'')+
 '<h3 class="mt">Observed fit</h3><div class="choices resultSet">'+['Tight','Fits','Loose'].map(x=>act('outcome',x,'','',x,pressed(entry.result===x))).join('')+'</div>'+
 '<div class="formgrid mt"><label class="field">Measured '+spec.slot.toLowerCase()+'<span><input id="measure" data-note="measured" aria-label="Measured opening" inputmode="decimal" type="number" min=".01" max="500" step=".01" placeholder="Optional" value="'+esc(t.measured)+'">mm</span></label><label class="field">Material<input type="text" maxlength="80" data-note="material" value="'+esc(t.material)+'" placeholder="e.g. PETG"></label></div>'+
 '<label class="field mt">Printer<input type="text" maxlength="100" data-note="printer" value="'+esc(t.printer)+'" placeholder="Machine used"></label>'+
 '<label class="field mt">Bench notes<textarea rows="3" maxlength="1600" data-note="notes" placeholder="Where did it catch or move?">'+esc(t.notes)+'</textarea></label>'+
 (entry.photo?'<div class="linkpair mt">'+act('photo','Replace photo','photo')+act('unphoto','Remove photo','x')+'</div>':act('photo','Add bench photo','photo','wide outline mt'))+
 '<small class="mt">Photos are resized and kept in this browser. A part backup includes them.</small>'
}
function render(reset=true){
 updateURL()
 $$('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===tab))
 $('#count').textContent=forRev().length||''
 panel.innerHTML=tab==='history'?historyUI():trialsUI()
 if(!hasDB)panel.insertAdjacentHTML('afterbegin','<p class="tip warn mb">Browser storage is unavailable. Allow site data to save revisions and trials.</p>')
 sticky.innerHTML=tab==='trials'?(trial?act('newtrial','New fit trial','plus','solid wide'):rev?act('save-trial','Save trial','save','solid wide'):act('save-open','Save revision and test','save','solid wide')):
 (rev?act('new','New revision','plus','outline')+act('trials',forRev().length?'Review trials':'Start fit trial','tool','solid'): (parent?act('rev','Cancel','','outline',parent):'')+act('save','Save revision','save','solid wide'))
 draw();railUI();if(reset)resetScroll()
}
function entriesValid(){
 const inputs=$$('[data-field]')
 if(inputs.some(e=>!e.validity.valid)){
  const e=inputs.find(e=>!e.validity.valid)
  $('#warning').textContent='Enter '+e.min+'–'+e.max+' mm in steps of '+e.step+'.'
  return false
 }
 if(!inputs.length)return true
 $('#warning').textContent=''
 for(const e of inputs)edit[e.dataset.field]=round(+e.value)
 return fits(k,edit)
}
function fileUI(){
 modal('Part files','<h3>'+spec.name+'</h3><p class="sub">'+data.revisions.length+(data.revisions.length===1?' revision':' revisions')+' · '+data.trials.length+(data.trials.length===1?' fit trial':' fit trials')+'</p><p>Save this part’s revisions, trial notes and photos as one JSON file. Import on another device to add missing entries. The current plan stays unchanged.</p>'+
 act('backup','Download part backup','download','solid wide mt','',''+(!data.revisions.length?'disabled':''))+
 act('restore','Import part backup','up','outline wide mt')+divider+
 '<h3>Printable files</h3><p>STL files use millimeters. Verify the scale in your slicer and test physical clearance separately.</p>'+exportsUI())
}
async function persist(change){
 if(!hasDB)throw Error('Enable browser storage to save a change.')
 data=await journal(k,change)
}
async function perform(a,value,b){
 if(['save','save-open'].includes(a)){
  if(!entriesValid()){toast('Correct the measurements in Part history.');return}
  const existing=data.revisions.find(r=>equal(k,r.values,edit))
  if(existing){chooseRev(existing);toast('These dimensions match Rev '+existing.name+'. Opened that revision.')}
  else{
   let saved;await persist(d=>{saved=appendRevision(d,k,edit,parent)})
   chooseRev(saved);toast('Saved '+selected()+'. Linked plans stay unchanged until you apply it.')
  }
  if(a==='save-open')showTrial(forRev()[0])
  render()
 }
 if(a==='new'){newDraft(edit);render();panel.querySelector('input')?.focus({preventScroll:true})}
 if(a==='rev'){chooseRev(find(value));render()}
 if(a==='dim'){const f=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',f);model.labels(f)}
 if(a==='plus'||a==='minus')model.zoom(a==='plus'?1.2:1/1.2)
 if(a==='reset')model.reset()
 if(a==='view'){
  photoView=value==='photo'
  if(value==='full'||value==='sample'){sample=value==='sample';mode='single'}
  else mode=photoView?'single':value
  draw()
 }
 if(a==='history'&&tab!=='history'){tab='history';mode=compare?'overlay':'single';sample=false;photoView=false;render()}
 if(a==='trials'&&tab!=='trials'){
  if(!entriesValid())return
  if(!entry.target||trial)showTrial(forRev()[0])
  else{tab='trials';mode='single';sample=entry.target==='sample';photoView=!!entry.photo}
  render()
 }
 if(a==='newtrial'&&trial){showTrial();render()}
 if(a==='record'){showTrial(forRev().find(t=>t.id===value));render()}
 if(a==='outcome'){entry.result=value;$$('[data-act=outcome]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.val===value))}
 if(a==='photo')$('#attach').click()
 if(a==='unphoto'){entry.photo=null;entry.point=null;photoView=false;render(false)}
 if(a==='save-photo'){
  const link=document.createElement('a');link.href=trial.photo;link.download=k+'-rev-'+rev.name+'-bench.jpg';link.click()
 }
 if(a==='save-trial'){
  if(!entry.result){toast('Choose Tight, Fits or Loose.');$('[data-act=outcome]').focus();return}
  if(!$('#measure').reportValidity())return
  let t;await persist(d=>{t=appendTrial(d,{...entry,rev:rev.id})})
  rev=find(rev.id);showTrial(t);render();toast('Trial attached to '+selected()+'.')
 }
 if(a==='use'){
  const live=current(k)
  modal('Use '+selected()+'?', '<p>Update the '+spec.plan.toLowerCase()+' and print bench with these dimensions. Other plan settings will stay the same.</p>'+
  '<table><tr><th>Millimeters</th><th>Current</th><th>'+selected()+'</th></tr>'+spec.fields.map(([name,title])=>'<tr><td>'+title+'</td><td>'+live[name]+'</td><td>'+edit[name]+'</td></tr>').join('')+'</table>'+
  act('approve','Use '+selected()+' in both projects','check','solid wide mt')+act('close','Cancel','','wide mt'))
 }
 if(a==='approve'){useRevision(k,rev);dialog.close();render(false);toast(selected()+' is in use in both projects.')}
 if(a==='files')fileUI()
 if(a==='close')dialog.close()
 if(a==='download'){
  if(!entriesValid()){dialog.close();toast('Check the dimensions first.');return}
  let thin=value==='sample'
  download(partFile(k,edit,thin),k+'-'+selected().replace(' ','-')+'-'+opening(k,edit)+'mm-'+(thin?'test':'full')+'.stl','model/stl')
 }
 if(a==='backup'){
  const latest=await journal(k)
  download(JSON.stringify({format:'atlas-part/1',kind:k,...latest}),'Atlas-Works-'+k+'.json','application/json')
 }
 if(a==='restore')$('#import').click()
}
async function guard(fn){
 if(busy)return
 busy=true
 try{await fn()}catch(e){
   if(dialog.open)dialog.close()
   toast(e.name==='QuotaExceededError'?'Storage is full. Back up your part and free space before saving.':e.message||'This change could not be saved.')
 }finally{busy=false}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(b)guard(()=>perform(b.dataset.act,b.dataset.val,b))
})
document.addEventListener('input',e=>{
 const el=e.target
 if(el.dataset.note){
  const key=el.dataset.note
  entry[key]=key==='measured'?el.value===''?null:el.valueAsNumber:el.value
 }
 if(el.dataset.field&&entriesValid()){
  $('#comparison').innerHTML=status()
  $('#exports').innerHTML=exportsUI()
  railUI();draw()
 }
})
function packPhoto(f){
 return new Promise((resolve,reject)=>{
  if(f.size>32000000){reject(Error('Choose an image smaller than 32 MB.'));return}
  const img=new Image(),url=URL.createObjectURL(f)
  img.onload=()=>{
   URL.revokeObjectURL(url)
   try{
    const scale=Math.min(1,1760/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas')
    c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale))
    const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
    const photo=c.toDataURL('image/jpeg',.85)
    if(!photo.startsWith('data:image/jpeg;base64,')||photo.length>5000000)throw Error('Choose a smaller photo.')
    resolve(photo)
   }catch(e){reject(e)}
  }
  img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('This photo could not be opened. Try JPEG or PNG.'))}
  img.src=url
 })
}
document.addEventListener('change',e=>{
 const el=e.target,v=el.value
 if(el.id==='kind'){location.href='parts.html?part='+v;return}
 if(el.id==='compare'){compare=find(v);mode='overlay';render(false)}
 if(el.id==='target'){entry.target=v;sample=v==='sample';draw()}
 if(el.id==='import'||el.id==='attach')guard(async()=>{
  const f=el.files?.[0];el.value=''
  if(!f)return
  if(el.id==='import'){
   if(f.size>220000000)throw Error('This backup is too large to open on this device.')
   let src;try{src=JSON.parse(await f.text())}catch{throw Error('Choose an Atlas Works part backup.')}
   await persist(d=>mergeJournal(k,d,src))
   dialog.close();chooseRev(data.revisions.at(-1));render();toast('Backup merged. Existing trials were kept.')
  }else{
   entry.photo=await packPhoto(f);entry.point=null;photoView=true;render(false)
  }
 })
})
try{data=await journal(k)}catch{hasDB=false}
const requested=find(params.get('rev')),active=find(applied(k)?.id)
chooseRev(requested||(params.has('source')?data.revisions.find(r=>equal(k,r.values,current(k))):active||data.revisions.at(-1)))
if(params.get('tab')==='trials')showTrial(forRev().find(r=>r.id===params.get('trial'))||forRev()[0])
render()
if(params.get('rev')&&!requested)toast('That revision is unavailable here. Import a part backup to recover it.')
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})

