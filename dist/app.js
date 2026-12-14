import {saveChanged} from './preferences.js'
import {readFactoryFit} from './works-data.js'
import {timeline} from './motion.js'
import {partLink} from './records.js'
import {printVolume,examples,sampleSize} from './fit.js'
import {icon} from './icons.js'
import {viewer} from './viewer.js'
import {initial,rooms,printers,presets,stations,budget,nfmt as cash,dim,rate,components,partFit,tour,refs} from './data.js'
import {cradleSTL,cradleSize} from './geometry.js'
import {vacuum,cradle} from './vacuum.js'
import {factory,layout} from './factory.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const modal=$('#modal'),panel=$('#panel'),sticky=$('#sticky'),tabs=$('#tabs')
const key='atlas-works-v1'
let p=structuredClone(initial)
try{let x=JSON.parse(localStorage.getItem(key));if(x&&presets[x.cap]&&rooms[x.room]&&printers[x.large])p={...p,...x}}catch{}
let fileOK=true
function save(){if(factoryFit)return;try{saveChanged(key,p)}catch{fileOK=false}}
let timer
const notify=t=>{clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',3700)}
const row=(title,end,cls='')=>'<div class="split '+cls+'">'+title+end+'</div>'
const rule='<div class="rule"></div>'
const h3=t=>'<h3>'+t+'</h3>'
const pp=t=>'<p>'+t+'</p>'
const sub=t=>'<p class="sub">'+t+'</p>'
const tip=(t,body,warn=false)=>'<div class="tip'+(warn?' warn':'')+'"><h4 class="row">'+icon('info',17)+t+'</h4>'+pp(body)+'</div>'
const btn=(task,text,cls='',ic='')=>'<button data-do="'+task+'" class="'+cls+'">'+(ic?icon(ic):'')+text+'</button>'
const src=(k,show=false)=>'<a class="'+(show?'':'small mt')+'" href="'+refs[k][1]+'" target="_blank" rel="noopener">'+refs[k][0]+'</a>'
const tile=(action,ic,t,s,end='',cls='')=>{
 const link=action.startsWith('./')||action.startsWith('https://')||action.startsWith('fridge/')||action.startsWith('parts.html'),tag=link?'a':'button'
 return '<'+tag+' '+(link?'href="'+action+'"':'data-do="'+action+'"')+' class="item '+cls+'"><span class="icn">'+icon(ic,21)+'</span><span class="about"><b>'+t+'</b><small>'+s+'</small></span>'+end+icon('chev',16)+'</'+tag+'>'
}
const field=(k,t,v,unit,lo=0,hi=9999,step=1)=>'<label class="field">'+t+'<span><input aria-label="'+(t||k)+'" type="number" inputmode="decimal" data-field="'+k+'" step="'+step+'" min="'+lo+'" max="'+hi+'" value="'+(v??'')+'">'+unit+'</span></label>'
const choose=(value,id,arr,cls='')=>'<div class="choices '+cls+'">'+arr.map(([n,title,extra])=>'<button data-do="'+id+':'+n+'" aria-pressed="'+(value==n)+'">'+title+(extra?'<small>'+extra+'</small>':'')+'</button>').join('')+'</div>'
const toggle=(k,n,v)=>'<button class="checkrow" data-do="toggle:'+k+'" role="switch" aria-checked="'+v+'">'+n+'<span class="switch '+(v?'on':'')+'"></span></button>'
const primary=(action,title,ic)=>btn(action,title,'solid wide',ic)
const back=t=>btn('back',t,'link')
const usd=c=>'<span class="linecost">'+cash(c)+'</span>'
const direct=location.hash.slice(1)
let factoryFit=null,benchSnapshot=null
function leaveFactoryFit(){
 if(!factoryFit)return
 p=benchSnapshot
 factoryFit=benchSnapshot=null
}
function includedPrinter(id){
 return id==='none'?(factoryFit?.desktop??true):id===(factoryFit?.large??p.large)
}
let place=['factory','vacuum','part','fit'].includes(direct)?direct:'factory',view=place==='vacuum'?'explode':'iso',tab=place==='factory'?'setup':'parts',chosen='',tags=true,slide=-1,deck=[],expanded=false,dialogType='',stay='',previousKey=''
let solo=false
const display=viewer(hit,f=>{if(f===undefined)return motion.value;motion.set(f)},{factory,printVolume,vacuum,cradle})
const pull=$('#pull')
const motion=timeline(pull,{label:'Pull apart',from:'Reassemble',to:'Pull apart',duration:2050,apply:(f,busy)=>{
  if(place==='fit'&&$('#heightReadout'))$('#heightReadout').textContent=(f*sampleSize(p)[2]).toFixed(1)+' mm'
  if(place==='vacuum'&&view!=='air'){
   view=f===0?'whole':'explode'
   $$('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do==='view:'+view))
  }
  display.spread(f,busy)
}})
function showMotion(){
 const visible=slide<0&&!chosen&&((place==='vacuum')||place==='part'||place==='fit'&&['collar','foot','rest'].includes(p.sample))
 pull.hidden=!visible;document.body.classList.toggle('moving',visible)
 if(!visible)motion.stop()
 if(visible){
  pull.dataset.duration=view==='air'?8200:2050
  const t=view==='air'?'Air path':place==='fit'?'Build height':place==='part'?'Lift hose':'Pull apart'
  pull.dataset.to=place==='fit'?'Build up':t
  pull.dataset.from=view==='air'?'Back to intake':place==='fit'?'Lower build height':place==='part'?'Seat hose':'Reassemble'
  motion.sync()
  pull.querySelector('span').textContent=t;pull.querySelector('input').setAttribute('aria-label',t)
 }
}
function resetSolo(){if(solo){solo=false;display.isolate('');motion.set(1,false)}}

function changeTab(t){resetSolo();if(slide>=0)finish();tab=t;chosen='';display.aim('');renderSide();toTop()}
function hit(id){
 if(slide>=0)return
 if(expanded)expand()
 resetSolo()
 if(place==='vacuum'&&view!=='air'&&id&&['filter','fan'].includes(id)&&motion.value<.83){
   motion.set(1)
 }
 chosen=chosen===id?'':id
 tab=place==='factory'?'equipment':'parts'
 display.aim(chosen)
 renderSide();toTop()
}
function toTop(){ $('#scroll').scrollTop=0;if(innerWidth<=800)window.scrollTo(0,0)}
function go(next,focus='',presetView=''){
 if(next!=='fit')leaveFactoryFit()
 const intro=next==='vacuum'&&place!=='vacuum'&&!focus&&!presetView
 if(modal.open)modal.close()
 slide=-1;place=next;tab=place==='factory'?(focus?'equipment':'setup'):'parts';chosen=focus
 view=presetView||(place==='vacuum'?'explode':'iso')
 if(expanded)expand()
 update();if(intro){motion.set(0);motion.run(1,true)}toTop();history.replaceState(null,'',location.pathname+'#'+place)
}
function changeView(v){
 if(place==='vacuum'&&view!=='air'&&v!=='air'&&!chosen&&slide<0){
   tab='parts';renderSide()
   if(v==='explode'&&motion.value===1)motion.set(0)
   motion.run(v==='whole'?-1:1,true);toTop();return
 }
 const explode=place==='vacuum'&&v==='explode'&&view==='air'
 view=v;chosen='';if(place==='vacuum')tab=v==='air'?'science':'parts'
 update();if(explode||v==='air'){motion.set(0);motion.run(1,true)}toTop()
}
function heading(){
 const tourOn=slide>=0,fac=place==='factory',vac=place==='vacuum',r=rooms[p.room]
 const title=fac?'Single-room bench':vac?'Vacuum cleaner':place==='fit'?'Print envelope':'Hose rest'
 const meta=fac?r.join(' × ')+' ft &nbsp;·&nbsp; '+p.room+' ft² &nbsp;·&nbsp; '+Object.keys(stations(p)).length+' stations':vac?(view==='air'?'Dry pickup &nbsp;·&nbsp; Air path':chosen?'Drag to orbit &nbsp;·&nbsp; Scroll to zoom':'Drag the lid vertically or select a part'):place==='fit'?(p.check==='none'?'Prusa CORE One L+':printers[p.check][0])+' &nbsp;·&nbsp; '+dim(printers[p.check][1]):dim(cradleSize(p))
 const info=tourOn&&place==='fit'?'Modix BIG-60 · 600 × 600 × 660 mm':meta
 $('#sceneTitle').innerHTML='<h1>'+title+'</h1><p>'+info+'</p>'
 document.title='Atlas Works · '+title
 const options=fac?[['iso','3D view','cube'],['flat','Floor plan','plan']]:vac?[['whole','Whole','cube'],['explode','Exploded','layers'],['air','Airflow','air']]:[]
 $('#modes').hidden=!options.length
 $('#modes').innerHTML=options.map(([id,name,ic])=>'<button data-do="view:'+id+'" aria-pressed="'+(view===id)+'">'+icon(ic,16)+name+'</button>').join('')
 $('.hud').classList.toggle('vacuum',vac);document.body.classList.toggle('vacuum',vac)
 document.body.classList.toggle('tour',tourOn);$('#present').classList.toggle('presenting',tourOn)
 $('#present').innerHTML=icon(tourOn?'x':'play',17)+(tourOn?'End tour':'Present')
 $$('[data-page]').forEach(x=>x.setAttribute('aria-current',x.dataset.page===(fac||place==='fit'?'factory':'vacuum')?'page':'false'))
 $('#help').textContent=view==='flat'?'Select a station to inspect':['part','fit'].includes(place)?'Drag to orbit · Scroll to zoom':'Drag to orbit · Select a '+(fac?'station':'part')
}
function update(rebuild=true){
 motion.stop();solo=false;save();heading();renderSide()
 const mark=JSON.stringify([place,view,p.room,p.large,p.mill,p.turn,p.qty,p.diam,p.gap,place==='fit'&&slide>=0])
 if(rebuild||previousKey!==mark){
  motion.set(place==='vacuum'&&view==='explode'||place==='fit'?1:0,false)
  display.build(place,view,slide>=0&&place==='fit'?{...p,sample:'shell',check:'big'}:p,chosen,slide>=0)
  if(chosen&&slide>=0){display.aim('',false,true);display.aim(chosen,true,true)}
 }else display.aim(chosen,true,slide>=0)
 previousKey=mark
}
function moneyBlock(){
 const {total,cap,equipment,setup,left}=budget(p)
 const details=[['Equipment',equipment,'#263544'],['Startup costs',setup,'#fa612b'],[left<0?'Over budget':'Uncommitted',Math.abs(left),'#dce2e9']]
 return row(h3('Estimated outlay'),btn('cost','Edit costs','link'))+'<div class="money">'+cash(total)+' <small>of '+cash(cap)+'</small></div><div class="meter">'+details.slice(0,left<0?2:3).map(a=>'<i style="background:'+a[2]+';flex:'+a[1]+'"></i>').join('')+'</div>'+details.map(([n,v,c],i)=>'<div class="meterinfo '+(i===2&&left<0?'bad':'')+'"><span><i class="swatch" style="background:'+c+'"></i>'+n+'</span><span class="num">'+cash(v)+'</span></div>').join('')
}
function setup(){
 const big=printers[p.large]
 return '<div class="section">'+row(h3('Budget preset'),btn('compare','Compare','link'))+choose(p.cap,'cap',[100,150,200].map(n=>[n,'$'+n+'k']),'budget')+'</div>'+
 '<div class="section">'+row(h3('Floor space'),'<span class="small">'+rooms[p.room].join(' × ')+' ft</span>')+choose(p.room,'room',Object.entries(rooms).map(([k,[a,b]])=>[k,k+' ft²',a+' × '+b+' ft']))+'</div>'+
 '<div class="section">'+row(h3('Large-format printer'),btn('fit','Check part fit','link'))+tile('choose','print',big[0],dim(big[1]),'','picked')+'</div>'+rule+moneyBlock()+
 '<div class="split mt">'+btn('builds','What can I build?','link')+btn('sources','Sources','link')+'</div>'+
 tip(budget(p).left<0?'Trim the plan':p.room===240?'Keep the aisle clear':p.turn?'Price the turned parts first':'Keep the turning work outside',budget(p).left<0?'Compare a smaller printer or send round parts out. Adjust allowances once you have quotes.':p.room===240?'Use precut stock and keep the workbench mobile. This compact preset leaves turning and meter-scale work outside the room.':p.turn?'Send a sample batch of spacers to a machine shop. If the quote beats your in-house time and tooling costs, remove the lathe.':'Put the spare floor space toward assembly and test until the cost of vendor work justifies a lathe.',budget(p).left<0)+
 '<div class="mt">'+toggle('turn','CNC lathe',p.turn)+toggle('mill','CNC mill',p.mill)+'</div><small class="mt">Concept layout. Verify service space, utilities and local requirements before buying.</small>'
}
function equipment(){
 return '<h2>Stations</h2>'+sub('Inspect a machine, compare costs or change the mix.')+'<div class="mt list">'+Object.entries(stations(p)).map(([id,[name,model,,,,,,ic]])=>tile('item:'+id,ic,name,model,usd(budget(p).rows.find(r=>r.id===id).cost))).join('')+'</div>'+rule+h3('Machine options')+
 toggle('turn','Include CNC lathe',p.turn)+toggle('mill','Include CNC mill',p.mill)+toggle('qty','Run two desktop printers',p.qty===2)+btn('choose','Change large printer','outline wide mt','print')+btn('fit','Test a part size','wide mt outline','flat')+btn('sources','Price references','wide mt','book')
}
function station(id){
 const [name,brand,,spec,make,ex,ref,ic]=stations(p)[id]
 return row(back('All stations'),'<span class="icn hot">'+icon(ic,23)+'</span>')+
 '<h2 class="mt">'+name+'</h2>'+pp(brand)+'<div class="tip"><b>'+spec+'</b><p>'+cash(budget(p).rows.find(r=>r.id===id).cost)+' planning allowance</p></div>'+rule+h3('What it does')+pp(make)+'<div class="mt">'+h3('What to budget for')+pp(ex)+'</div>'+(ref?src(ref):'')+
 ((id==='large'||id==='prusa')?btn('fit','Test a part size','outline wide mt','cube'):'')+
 (id==='mill'||id==='lathe'?btn('toggle:'+(id==='mill'?'mill':'turn'),'Remove from plan','outline wide mt','minus'):'')+
 (id==='large'?btn('choose','Compare printers','outline wide mt','print'):'')+
 (id==='cad'?btn('brief','Download AI design brief','outline wide mt','download'):'')+
 (id==='prusa'?tile('rest','cube','Print a hose rest','Size it to the outside of the hose')+tile('fridge/?view=parts','fridge','Make a jar collar','Use the refrigerator measurements'):'')+
 (id==='mill'||id==='bench'?tile('vac:base','fan','Vacuum base','See how the plate supports the bin'):'')
}
function outputCard(){
 const result=rate(p),[h,c,n,y,l,m]=p.batch
 return '<div class="result">'+result.units+' <span class="sub">units / week</span></div><p class="sub">Constraint &nbsp;·&nbsp; <b>'+result.limit+'</b></p><div class="mt">'+[['Printable units',result.prints],['Assembly & test',result.checks]].map(([s,v],i)=>row('<span class="sub">'+s+'</span>','<b class="num">'+v+'</b>')+'<div class="line"><span style="width:'+100*v/Math.max(1,result.prints,result.checks)+'%;background:'+(i?'#ee581b':'#2e4256')+'"></span></div>').join('')+'</div>'+
 sub(result.checks<result.prints?'Another printer adds no finished units at these settings. Reduce assembly time or add labor first.':result.prints<result.checks?'Try packing another unit on the bed, reducing cycle time or improving yield.':'Printing and labor are balanced. A one-sided upgrade has limited value.')
}
const inputs=[['Hours / printer','h/wk',1,168,.5],['Print cycle','hr',.1,500,.1],['Units / plate','',1,100],['Print yield','%',0,100],['Labor / week','h',0,168,.5],['Labor / unit','min',1,999]]
function output(){
 return '<h2>Batch capacity</h2>'+sub('Example for one small print per assembly. Enter a slicer estimate and measured labor times.')+'<div class="tip" id="capacity">'+outputCard()+'</div><div class="mt">'+h3('Desktop printers')+toggle('qty','Run two instead of one',p.qty===2)+'</div><div class="formgrid mb">'+inputs.map(([n,u,m,M,s],i)=>field('batch'+i,n,p.batch[i],u,m,M,s)).join('')+'</div>'+
 '<small>Complete cycles per printer × printers × units per plate × yield, rounded down. Labor includes prep, post-processing, assembly and inspection. Hours include downtime allowances. Assumes available stock, fixtures and demand.</small>'+
 rule+h3('Products to try')+tile('rest','print','Vacuum hose rest','Print a test slice and gauge the fit')+tile('fridge/?view=parts','fridge','Herb jar collar','A second use for the same printers')+tile('fit','cube','Custom enclosure','Check the box against four machines')
}
function vacPanel(){
 return '<h2>Make or buy?</h2>'+sub('Study the airflow system first. Buy the tested components together, then prototype around them.')+
 '<div class="mt list">'+Object.entries(components).map(([id,[name,how,,,,,ic]])=>tile('item:'+id,ic,name,how,'<span class="tag '+(['base','rest'].includes(id)?'make':'')+'">'+(id==='base'?'Hybrid':id==='rest'?'Make':'Buy')+'</span>')).join('')+'</div>'
 +tip('Model scope','A generic dry vacuum concept. The fan and filter are separated for teaching. These are not measured internals or instructions for opening an appliance.')+btn('sources','View references','link mt')
}
function partInfo(id){
 const [title,how,spec,ex,pr,ref]=components[id]
 return row(back('All components'),'<span class="tag '+(['base','rest'].includes(id)?'make':'')+'">'+how+'</span>')+
 '<h2 class="mt">'+title+'</h2>'+sub(spec)+(view==='air'?btn('detail','Inspect part in 3D','outline wide mt','cube'):btn('solo',solo?'Show assembly':'Isolate part','outline wide mt',solo?'layers':'cube'))+rule+h3('How it works')+pp(ex)+'<div class="mt">'+h3('How to approach it')+pp(pr)+'</div>'+src(ref)+
 (id==='base'?(p.mill?tile('shop:mill','mill','See the mill','Inspect the shop’s plate-making station'):tip('Outsource the plate','The current plan excludes a mill. Order a machined plate using a verified drawing.')):id==='rest'?btn('rest','Size the printable rest','solid wide mt','print'):btn('science','Trace the air path','outline wide mt','air'))+
 '<div class="mt">'+btn('test','View the reference build','wide outline','tool')+'</div>'
}
function science(){
 return '<h2>What is suction?</h2>'+pp('The impeller pushes air out. Pressure falls at the inlet, so room air moves in, carrying debris with it.')+
 tip('Follow the blue path','Air travels through the hose, into the tank, through the filter and out via the fan. Larger particles settle in the tank. The dots illustrate direction, without predicting speed or pressure.')+rule+
 h3('Two limits, one machine')+sub('Bucket Head BH0100 reference')+
 '<div class="formgrid mt mb"><div><div class="result">39 CFM</div><small>Maximum air volume per minute</small></div><div><div class="result">30 in</div><small>Sealed water lift, about 7.5 kPa</small></div></div>'+
 pp('Free airflow is measured with little restriction. Sealed lift is measured with essentially no flow. A real nozzle runs between these limits. Multiplying the two headline values would overstate air power.')+
 '<div class="mt">'+h3('Where the energy goes')+pp('A long hose, loaded filter or tight opening adds resistance. Leaks divert air away from the nozzle. Compare pickup under the same conditions before changing anything.')+'</div>'+src('flow')+src('vac')+src('fan')
}
function meanLog(){
 const a=p.log.filter(v=>v!==null)
 return a.length?'<b>'+a.length+' of 3 trials · '+(100*a.reduce((s,x)=>s+x,0)/(20*a.length)).toFixed(1)+'% mean pickup</b>':'Record how many pieces were picked up, out of 20.'
}
function benchTest(){
 return '<h2>First working reference</h2>'+sub('An inexpensive baseline for a dry pickup test in the US.')+'<div class="money">$41.96 <small>before tax</small></div><div class="mt">'+row(src('vac',true),'<b>$37.98</b>')+sub('Intact powerhead, filter and hose')+row(src('bucket',true),'<b>$3.98</b>','mt')+sub('Matching bucket. Check the approved UPC on the manual before purchase.')+'</div>'+
 tip('Use limits','Follow the manual and retain the approved filter, bucket and accessories. Keep fine dust, metal dust, ash and flammables out. Use dedicated extraction for shop equipment.',true)+src('manual')+
 rule+h3('First custom build')+pp('Measure the outside of the hose. Print the rest and check the fit. Template the rolling base in cardboard. Price a machined plate, casters and fasteners separately. The reference cost excludes all custom parts.')+
 '<div class="mt">'+h3('Pickup test')+pp('Place 20 pieces of coarse, dry cereal on the same clean surface. Use the approved hose, a clean filter and the same pass time in three fresh trials. Count what remains.')+'</div>'+
 '<div class="formgrid three mt">'+p.log.map((n,i)=>field('log'+i,'Picked up '+(i+1),n,'/ 20',0,20)).join('')+'</div><div id="mean" class="tip">'+meanLog()+'</div>'+btn('clearlog','Clear trials','link mt')
}
function partPanel(){
 return '<div>'+btn('vac:rest','Vacuum components','link')+'</div><h2 class="mt">Fit the hose</h2>'+pp('Use calipers on the widest rib. The translucent cylinder shows the hose envelope.')+
 '<div class="formgrid mt">'+field('diam','Outside diameter',p.diam,'mm',15,100,.1)+field('gap','Total clearance',p.gap,'mm',0,6,.1)+'</div>'+
 '<div class="tip" id="seat">'+seat()+'</div><div id="partAccess">'+partLink('rest',p)+'</div>'+rule+
 h3('Test the fit')+pp('Try the 4 mm slice first. Lay its broad U-shaped profile flat on the bed. If the hose binds, increase clearance. Print the full 38 mm depth only after it seats freely.')+
 btn('slice','Download fit slice · STL','outline wide mt','download')+btn('stl','Download hose rest · STL','solid wide mt','download')+
 '<div class="mt">'+sub('Prototype for light, stationary bench use. Export coordinates are in mm. Check scale and first-layer dimensions in the slicer. No retention or suspension loads.')+'</div>'+
 tile('shop:prusa','print','See the printer','Return to the microfactory')+tile('fridge/?view=parts','fridge','Try a jar test ring','Apply the same fit test in the refrigerator')
}
function seat(){return '<b>Seat Ø '+(p.diam+p.gap).toFixed(1)+' mm</b>'+pp('Full part &nbsp;·&nbsp; '+dim(cradleSize(p)))+pp('Fits the desktop print envelope. Confirm the shape and tolerance with the actual hose.')}

function renderSide(){
 showMotion()
 if(slide>=0){renderSlide();return}
 if(place==='fit'){tabs.hidden=true;panel.innerHTML=fitPage();sticky.innerHTML=factoryFit?'<a class="cta wide solid" href="factory.html#'+factoryFit.from+'">'+icon('factory')+'Return to machine</a>':primary('choose','Choose a shop printer','print');return}
 const fac=place==='factory',pt=place==='part'
 let nav=fac?[['setup','Setup','sliders'],['equipment','Equipment','tool'],['output','Output','chart']]:pt?[]:[['parts','Parts','layers'],['science','Physics','air'],['test','Build','tool']]
 tabs.hidden=pt;tabs.innerHTML=nav.map(([id,t,ic])=>'<button data-do="tab:'+id+'" aria-pressed="'+(tab===id)+'">'+icon(ic,17)+t+'</button>').join('')
 panel.innerHTML=pt?partPanel():chosen?(fac?station(chosen):partInfo(chosen)):({setup,equipment,output,parts:vacPanel,science,test:benchTest})[tab]()
 sticky.innerHTML=fac?primary('export','Export plan','download')+btn('scope','','outline square','info'):pt?'':primary('rest','Design the hose rest','cube')
 if(sticky.querySelector('.square')){sticky.lastChild.title='Planning assumptions';sticky.lastChild.setAttribute('aria-label','Planning assumptions')}
}
function renderSlide(){
 const [mode,id,title,txt]=deck[slide]
 const facts=mode==='fit'?['Modix BIG-60 · Example only','600 × 600 × 660 mm nominal volume']:mode==='part'?['STL prototype',dim(cradleSize(p))]:mode==='factory'?(id?[stations(p)[id][1],stations(p)[id][3]]:[p.room+' ft² · '+cash(p.cap*1000)+' ceiling',cash(budget(p).total)+' planned']) : id==='filter'?['Two different test conditions','39 CFM free flow · 30 in sealed lift']:id==='fan'?['Specialist work','Balancing, containment and insulation']:['Working reference','$41.96 before tax · BH0100 plus bucket']
 panel.innerHTML='<div class="kicker">Guided tour &nbsp; / &nbsp; '+(slide+1)+' of '+deck.length+'</div><div class="steps">'+deck.map(([,,t],j)=>'<button data-do="jump:'+j+'" title="'+t+'" aria-label="'+t+'" class="'+(j===slide?'here':j<slide?'past':'')+'"></button>').join('')+'</div><h2>'+title+'</h2>'+pp(txt)+'<div class="tip"><h4>'+facts[0]+'</h4>'+pp(facts[1])+'</div>'
 sticky.innerHTML=btn(slide?'prev':'exit',slide?'Previous':'End tour','outline')+btn('next',slide===deck.length-1?'Explore on my own':'Continue','solid')
}
function gotoSlide(j){
 if(j>=deck.length){finish();return}
 slide=j;const [mode,id]=deck[j];place=mode;chosen=id;view=mode==='vacuum'?(id==='fan'?'explode':'air'):'iso';tab=place==='factory'?'setup':'parts'
 update(false);toTop()
}
function start(){
 if(expanded)expand()
 stay={place,chosen,view,tab}
 deck=tour.filter(([m,id])=>m!=='factory'||!id||stations(p)[id])
 gotoSlide(0)
}
function finish(){
 slide=-1
 if(stay){({place,chosen,view,tab}=stay);stay=''}
 update();toTop()
}
function expand(){
 expanded=!expanded;document.body.classList.toggle('expanded',expanded)
 let btn=$('[data-do=expand]');btn.innerHTML=icon(expanded?'collapse':'expand')
 btn.title=expanded?'Show inspector':'Expand viewer';btn.setAttribute('aria-label',btn.title)
 if(innerWidth<=800)window.scrollTo(0,0)
}
function dialog(title,content,type=''){
 dialogType=type;$('#dialogTitle').textContent=title;$('#body').innerHTML=content;$('#body').scrollTop=0
 if(!modal.open)modal.showModal()
}
const close=()=>{if(modal.open)modal.close()}
function indexContent(q=''){
 const projects=[
 ['./room.html','house','Room builder','Lay out a plot, choose materials and separate the panels','lumber fixing metal physics land room build'],
 ['./','factory','My workshop','Walk the floor, plan storage and trace project routes','planner design flow'],['factory.html','factory','Five-room microfactory','Explore machines, six stages, solar and batteries','shop energy factory wood steel'],
 ['parts.html','history','Part history & fit trials','Compare revisions and save bench photos','version revision jar collar hose gauge fit test ring'],
 ['builds','tool','What can I build?','Six projects, from a hose rest to a second printer','projects capabilities skills conveyor assembly'],
 ['fit','cube','Print envelope','Test a real part against four printers','volume 3d sizing box'],
 ['factory','factory','Single-room bench','Plan the space, machines and costs','equipment metalworking manufacturing factory printer inventory'],
 ['vacuum','fan','Vacuum cleaner','From air pressure to a printable accessory','science fan hose suction filter motor'],
 ['rest','print','Hose rest','Make a fit gauge and export an STL','machines vacuum cradle size test'],
 ['fridge/','fridge','Crisper Studio','Plan a refrigerator and size printable guides','fridge groceries food storage herb jar collar'],
 ['human','human','The Human Machine','Project brief · movement and control','body atlas anatomy hand posture'],
 ]
 let rows=projects.filter(v=>v.join(' ').toLowerCase().includes(q.toLowerCase()))
 if(q){
  for(let [k,[n,m,,,s,,,ic]] of Object.entries(stations(p)))if((n+' '+m+' '+s).toLowerCase().includes(q.toLowerCase()))rows.push(['shop:'+k,ic,n,m])
  for(let [k,[n,,s,d,,,ic]] of Object.entries(components))if((n+' '+s+' '+d).toLowerCase().includes(q.toLowerCase()))rows.push(['vac:'+k,ic,n,'Vacuum · '+s])
 }
 return rows.map(([a,i,t,x])=>tile(a,i,t,x)).join('')||sub('No match. Search for a project, a part or a station included in your plan.')
}
function projectIndex(){dialog('Project index','<label class="search">'+icon('search')+'<input type="search" id="search" placeholder="Search projects, parts and stations" aria-label="Search projects, parts and stations"></label><div id="matches">'+indexContent()+'</div><div class="split mt">'+btn('sources','Data sources','link')+btn('brief','AI project brief','link')+'</div>')}
function special(id){
 if(id==='human')dialog('The Human Machine','<span class="tag mb">Project brief</span>'+pp('Explore a body in layers. Pick a movement, trace the muscles and tendons that make it possible, then connect the anatomy to a skill.')+rule+h3('A shared question about grip')+pp('How does your hand hold a vacuum handle? The anatomy project would trace the fingers, tendons and forearm through a grasp. The factory can make a set of stationary grip mock-ups.')+'<div class="mt">'+h3('First experiment')+pp('Prototype three rounded handle diameters. Hold each unloaded sample in the same posture. Record comfort, reach and pressure points. Change one feature at a time.')+'</div>'+tile('shop:prusa','print','Print bench','Prototype the grip samples')+sub('This is a connection to the anatomy project. Its full 3D model has not been imported.'))
 if(id==='scope')dialog('Planning assumptions',h3('One operator in an existing shop')+pp('US dollars, December 2026. Allowances include first-year startup items. Rent, building purchase, ongoing utilities, wages, certification and commercial production are excluded. Ordinary ground-level access and an existing shell are assumed.')+
 rule+h3('The floor plan is conceptual')+pp('The room dimensions are real inputs to the scale model. Equipment bodies and moving envelopes are approximate. Verify door swing, maintenance, loading, routes out, ceiling, floor capacity, sound and local approvals with the site and equipment providers.')+
 '<div class="mt">'+h3('Keep processes separate')+pp('Budget for material-specific source capture, machine guarding, coolant mist control and a clean assembly area. Confirm electrical work and fire controls with qualified local professionals. Use a dedicated shop, away from living and food areas. Send welding, bulk cutting, powder work and finishing out of this room.')+'</div>'+tip('Before ordering','Test the layout with floor tape, verify actual machine drawings, then collect installation and commissioning quotes.')+
 btn('sources','Review the references','outline wide mt','book'))
 if(id==='sources')dialog('Sources & estimates',sub('US reference prices reviewed December 2026. Follow the links for current specs and quotes. Equipment allowances include extras and differ from base prices.')+
 Object.entries(refs).map(([k,[name,url,desc]],i)=>([0,7,13].includes(i)?'<div class="mt">'+h3(i===0?'Equipment':i===7?'Vacuum & airflow':'Shop planning')+'</div>':'')+'<div class="mt">'+src(k,true)+sub(desc)+'</div>').join(''))
}
function compare(){
 dialog('Budget presets',sub('Starting points for an existing room. Selecting a preset restores its equipment mix. Any custom prices for matching lines stay in place.')+Object.entries(presets).map(([cap,s])=>{
  let test={...p,...s,mill:true,qty:2,cap:+cap},b=budget(test)
  return '<button class="compare" data-do="cap:'+cap+'">'+row('<b class="strong">'+cash(cap*1000)+'</b>','<span class="tag">'+s.room+' ft²</span>')+pp(({100:'Prototype small devices with two printers, a mill and a shared test bench. Order turned and oversized parts.',150:'Add half-meter printing and CNC turning. Make large patterns, bushings and fixtures.',200:'Plan around a meter-class enclosure. Hold the balance for validation and supplier work.'})[cap])+'<div class="sub mt">'+cash(b.total)+' planned · '+cash(Math.abs(b.left))+(b.left>=0?' free':' over')+'</div></button>'
 }).join('')+btn('scope','What is included?','link mt'))
}
function costEditor(){
 const plan=budget(p)
 dialog('Edit cost allowances','<p class="sub">Enter planning figures or replace them with supplier quotes in US dollars. Changes update your plan immediately.</p><div class="money" id="editTotal">'+cash(plan.total)+'</div>'+
 plan.rows.map((r,i)=>(i===0||plan.rows[i-1].group!==r.group?'<div class="mt">'+h3(r.group)+'</div>':'')+'<div class="lineitem"><div><b>'+r.name+'</b><small>'+r.model+'</small></div>'+field('cost-'+r.key,'',r.cost,'',0,1000000).replace('aria-label="cost-'+r.key+'"','aria-label="'+r.name+' dollars"')+'</div>').join('')+
 row(btn('restore','Reset all prices','link'),btn('close','Done','solid'),'mt'),'cost')
}
function printerSelect(){
 dialog('Large-format options',sub('The desktop bench remains in every layout. Main numbers are nominal build volumes. Base prices exclude installation and options.')+
 Object.entries(printers).map(([k,[name,d,base,allow,ext,txt]])=>'<button class="compare" data-do="large:'+k+'" aria-pressed="'+(k===p.large)+'">'+row('<b class="strong">'+name+'</b>',k===p.large?icon('check'):'')+
 '<p class="num">'+dim(d)+'</p>'+sub(k==='none'?'No additional station.':cash(base)+' base · '+cash(p.overrides[k]??allow)+' allowance')+
 '<p class="sub">'+txt+'</p>'+(k==='none'?'':'<small class="mt">'+(k==='giga'?'Moving envelope':'Body')+' · '+ext.map(x=>(x/.3048).toFixed(1)).join(' × ')+' ft'+(k==='meter'?' · Selects the 480 ft² room':'')+'</small>')+'</button>').join('')+
 btn('sources','Review price sources','link mt'))
}
function download(content,name,mime='text/plain'){
 let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([content],{type:mime}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),22000)
}
function exportPanel(){
 dialog('Export your plan',sub(fileOK?'Your settings stay in this browser. Save a copy to keep your assumptions and test results.':'Local saving is unavailable here. Download a file to keep this plan.')+
 tile('csv','chart','Budget & layout','CSV · Allowances and station coordinates')+tile('brief','book','AI design brief','TXT · Your configuration, constraints and review task')+
 tile('json','sliders','Save project','JSON · Settings and test results')+tile('load','layers','Load project','Open an Atlas Works JSON file')+
 '<input id="uploadPlan" hidden type="file" accept=".json,application/json">'+btn('sources','Sources and technical references','link mt'))
}
function csv(){
 const cells=layout(p)
 const lines=[['Atlas Works','Budget ceiling USD',p.cap*1000],['Room ft',rooms[p.room].join(' x '),'Concept only'],['Category','Item','Scope','Plan USD','Reference'],...budget(p).rows.map(r=>[r.group,r.name,r.model,r.cost,refs[stations(p)[r.id]?.[6]]?.[1]||'']),['Total','','',budget(p).total],['Uncommitted','','',budget(p).left],[],['Floor layout','Local width ft','Depth ft','Center from left ft','Center from rear ft','Rotation deg'],...cells.map(c=>[stations(p)[c.id][0],...[c.w,c.d,c.x+rooms[p.room][0]/2,c.z+rooms[p.room][1]/2,c.rot*180/Math.PI].map(v=>v.toFixed(2))]),['Verify service access, utilities and floor loads. CAD seat and access areas excluded.'],[],['Print assumptions',...inputs.map(([n,u])=>n+' '+u)],['Weekly batch',...p.batch],['Weekly units',rate(p).units],['Bottleneck',rate(p).limit],['Test pieces picked up of 20',...p.log]]
 download(lines.map(l=>l.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n'),'Atlas-Works-plan.csv','text/csv')
}
function brief(){
 const b=budget(p)
 const report=['ATLAS WORKS   /   Design review','', 'Act as a manufacturing engineer reviewing a one-operator prototype shop. This is a concept plan, not a construction or operating drawing.',
 'Room: '+rooms[p.room].join(' × ')+' ft. Ceiling: '+cash(b.cap)+'. Estimated outlay: '+cash(b.total)+'. Unallocated: '+cash(b.left)+'. USD.',
 ...b.rows.map(r=>r.name+' — '+r.model+' — '+cash(r.cost)), '',
 'Reference project: dry vacuum. Keep the matched powerhead, filter, specified bucket, wiring and approved hose intact. Design external accessories only. Exclude hazardous dust, fine particles, and machine extraction.',
 'Parked hose outside diameter '+p.diam+' mm. Total extra clearance '+p.gap+' mm. Cradle '+dim(cradleSize(p))+'. Treat these as example values until physically measured.',
 'Desktop batch inputs: '+inputs.map(([n,u],i)=>n+' '+p.batch[i]+' '+u).join(', ')+'. Desktop printers: '+p.qty+'. Calculated limit: '+rate(p).limit+'. Modeled output '+rate(p).units+' per week.',
 'Recorded pickup counts (out of 20): '+p.log.map(x=>x??'unmeasured').join(', '), '',
 'List missing dimensions and material constraints. Produce a parametric CAD design brief for an unpowered hose rest, then a make-or-buy table for the cart, accessories and a refrigerator jar collar. Include labor, yield, inspection and a test for each interface. Compare vendor quotes to in-house costs and identify the constraint at each volume. Flag professional site and safety reviews. Do not generate equipment commands. Distinguish measured data, vendor specifications and assumptions.','References:',...Object.values(refs).map(([n,url])=>n+' '+url)]
 download(report.join('\n'),'Atlas-Works-design-brief.txt')
}

function validPlan(v){
 const ok=(a,lo=0,hi=1000000)=>typeof a==='number'&&Number.isFinite(a)&&a>=lo&&a<=hi
 if(!v||typeof v.sample!=='string'||typeof v.check!=='string'||!Object.hasOwn(examples,v.sample)||!Object.hasOwn(printers,v.check)||!Object.hasOwn(printers,v.large)||typeof v.large!=='string'||![100,150,200].includes(v.cap)||![240,320,480].includes(v.room)||![1,2].includes(v.qty)||typeof v.turn!=='boolean'||typeof v.mill!=='boolean'||!ok(v.diam,15,100)||!ok(v.gap,0,6))return false
 if(v.room===240&&v.turn||v.room!==480&&v.large==='meter')return false
 if(!Array.isArray(v.batch)||v.batch.length!==6||v.batch.some((n,i)=>!ok(n,inputs[i][2],inputs[i][3]))||!Array.isArray(v.log)||v.log.length!==3||v.log.some(n=>n!==null&&!ok(n,0,20))||!Array.isArray(v.part)||v.part.length!==3||v.part.some(n=>!ok(n,1,5000)))return false
 return v.overrides&&typeof v.overrides==='object'&&Object.values(v.overrides).every(x=>ok(x))
}
function modify(task,id){
 chosen=''
 if(task==='cap'){p.cap=+id;Object.assign(p,presets[id],{qty:2,mill:true});tab='setup'}
 if(task==='room'){
  p.room=+id
  let a=[]
  if(p.room===240&&p.turn){p.turn=false;a.push('turning outsourced')}
  if(p.room<480&&p.large==='meter'){p.large='big';a.push('BIG-60 substituted')}
  if(a.length)notify('Smaller plan · '+a.join(' · '))
 }
 if(task==='large'){if(place==='fit')p.check=id;p.large=id;if(id==='meter'&&p.room!==480){p.room=480;notify('Switched to the 480 ft² plan for the meter-class printer.')}}
 if(task==='toggle'){
  if(id==='qty')p.qty=p.qty===1?2:1
  else if(id==='turn'&&p.room===240){p.room=320;p.turn=true;notify('Switched to 320 ft² to include a lathe in this concept.')}
  else p[id]=!p[id]
 }
 close();update()
 if(task==='cap')toTop()
}
function action(code){
 const [a,id]=code.split(':')
 if(['cap','room','large','toggle'].includes(a))return modify(a,id)
 if(['human','sources','scope'].includes(a))return special(a)
 switch(a){
  case 'close':close();break
  case 'closeup':display.closeUp();break
  case 'showprint':display.closeUp();motion.set(0);motion.run(1);break
  case 'detail':view='explode';update();toTop();break
  case 'solo':solo=!solo;motion.set(1,false);view='explode';display.isolate(solo?chosen:'');heading();renderSide();toTop();break
  case 'index':projectIndex();break
  case 'vac':go('vacuum',id);break
  case 'shop':go('factory',id);break
  case 'factory':case 'vacuum':go(a);break
  case 'rest':go('part');break
  case 'science':changeView('air');break
  case 'test':changeTab('test');break
  case 'clearlog':p.log=[null,null,null];save();renderSide();break
  case 'slice':case 'stl':download(cradleSTL(p,a==='slice'),'Hose-rest-'+p.diam+'mm-'+(a==='slice'?'fit-slice':'full')+'.stl','model/stl');break
  case 'fit':case 'sample':enterFit(id);break
  case 'check':p.check=id;redrawFit();break
  case 'builds':case 'path':roadmap(id);break
  case 'choose':printerSelect();break
  case 'cost':costEditor();break
  case 'restore':p.overrides={};costEditor();save();renderSide();break
  case 'compare':compare();break
  case 'item':hit(id);break
  case 'back':hit('');break
  case 'tab':
   if(place==='vacuum'&&id==='science')changeView('air')
   else if(place==='vacuum'&&id==='parts'&&view==='air')changeView('explode')
   else changeTab(id);break
  case 'view':changeView(id);break
  case 'minus':case 'plus':display.zoom(a==='minus'?1/1.22:1.22);break
  case 'reset':if(chosen&&slide<0)hit('');else display.reset();break
  case 'expand':expand();break
  case 'tags':tags=!tags;display.labels(tags);$('[data-do=tags]').setAttribute('aria-pressed',tags);break
  case 'tour':slide<0?start():finish();break
  case 'jump':gotoSlide(+id);break
  case 'exit':finish();break
  case 'next':gotoSlide(slide+1);break
  case 'prev':gotoSlide(Math.max(0,slide-1));break
  case 'export':exportPanel();break
  case 'csv':csv();break
  case 'json':download(JSON.stringify({format:'atlas-works/1',plan:p},null,2),'Atlas-Works.json','application/json');break
  case 'brief':brief();break
  case 'load':$('#uploadPlan').click();break
 }
}
document.addEventListener('click',e=>{
 let t=e.target.closest('[data-page],[data-do]')
 if(t){if(t.dataset.page)go(t.dataset.page);else action(t.dataset.do)}
 else if(e.target===modal){
  let r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 }
})
document.addEventListener('keydown',e=>{
 if(modal.open)return
 if(e.target.tagName==='INPUT'){if(e.key==='Enter')e.target.blur();return}
 if(e.key==='Escape'){
  if(expanded)expand()
  else if(slide>=0)finish()
  else if(chosen)hit('')
 }else if(slide>=0&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();action(e.key==='ArrowRight'?'next':'prev')
 }
})
function numberField(el,blur=false){
 const k=el.dataset.field
 if(!k)return
 let n=+el.value
 if(k.startsWith('log')&&el.value==='')n=null
 else {
  if(!blur&&(el.value===''||n<+el.min||n>+el.max))return
  n=Math.min(+el.max,Math.max(+el.min,n))
  n=el.step==='1'?Math.round(n):Math.round(10*n)/10
  if(blur)el.value=n
 }
 if(k.startsWith('batch')){p.batch[+k.at(-1)]=n;$('#capacity').innerHTML=outputCard()}
 if(k.startsWith('part')){p.part[+k.at(-1)]=n;redrawFit()}
 if(k.startsWith('cost-')){p.overrides[k.slice(5)]=n;$('#editTotal').textContent=cash(budget(p).total);renderSide()}
 if(k.startsWith('log')){p.log[+k.at(-1)]=n;$('#mean').innerHTML=meanLog()}
 if((k==='diam'||k==='gap')&&p[k]!==n){p[k]=n;heading();display.build('part','iso',{...p,retain:true});$('#seat').innerHTML=seat();$('#partAccess').innerHTML=partLink('rest',p);display.spread(motion.value)}
 save()
}
document.addEventListener('input',e=>{
 if(e.target.id==='search')$('#matches').innerHTML=indexContent(e.target.value.trim())
 else numberField(e.target)
})
document.addEventListener('change',async e=>{
 if(e.target.id==='sample'){p.sample=e.target.value;update();return}
 if(e.target.id==='uploadPlan'){
  try{
   let f=e.target.files[0];if(!f)return;if(f.size>30000)throw Error()
   const j=JSON.parse(await f.text());if(j.format!=='atlas-works/1'||!validPlan(j.plan))throw Error()
   p=j.plan;go('factory');notify('Plan loaded on this device.')
  }catch{close();notify('Select a valid Atlas Works JSON file.')}
 }else numberField(e.target,true)
})


function fitResults(){
 const size=sampleSize(p),matches=partFit(size)
 return matches.map(({name,size,rot,key})=>'<button class="fitrow" data-do="check:'+key+'" aria-pressed="'+(p.check===key)+'"><span>'+name+(includedPrinter(key)?' •':'')+'<small>'+dim(size)+'</small></span><span class="tag '+(rot?'ok':'make')+'">'+(rot?'Fits':'Too large')+'</span></button>').join('')+
 '<small class="mt">• Included in the '+(factoryFit?'five-room factory':'single-room bench')+' plan. The red perimeter reserves 5 mm on each horizontal side.</small>'
}
function fitSummary(){
 const rec=partFit(sampleSize(p)).find(r=>r.key===p.check)
 const status=includedPrinter(p.check)?'':tip('Comparison only','This printer is outside this plan. A geometric fit here would require another machine or an outside supplier.',true)
 return status+tip(rec.rot?'Fits at '+dim(rec.rot):'Outside the usable envelope',rec.rot?'The inner outline shows the part. The frame is the nominal print volume. Confirm support, brim, nozzle reach and strength direction in the slicer.':'None of the six axis-aligned orientations fits after edge clearance. Split the part, try another printer or request a quote.',!rec.rot)
}
function fitPage(){
 const sample=p.sample,custom=sample==='box'
 const source=factoryFit?'<a class="link" href="factory.html">Five-room factory</a>'+(factoryFit.large==='none'?sub(factoryFit.desktop?'Only the desktop printer is in this plan.':'Both printers are outside this plan. Compare their capacities below.'):factoryFit.desktop?'':sub('Only the large printer is in this plan.')):btn('factory','Single-room bench','link')
 return source+'<h2 class="mt">Will it fit?</h2>'+sub('Select a printer to see your part at scale inside its build volume.')+
 '<label class="field mt">Part to check<span class="select"><select id="sample">'+Object.entries(examples).map(([key,name])=>'<option value="'+key+'" '+(sample===key?'selected':'')+'>'+name+'</option>').join('')+'</select>'+icon('down')+'</span></label>'+
 (custom?'<div class="formgrid three mt">'+p.part.map((n,i)=>field('part'+i,['Width','Depth','Height'][i],n,'mm',1,5000,.1)).join('')+'</div>':
 '<div class="mt">'+h3(dim(sampleSize(p)))+sub(sample==='rest'?'Uses your hose and clearance settings.':sample==='shell'?'Example enclosure envelope, shown as a solid block.':'Uses the current Crisper Studio plan in this browser. Sample values apply until you edit them.')+'</div>')+
 (['collar','foot','rest'].includes(sample)?'<div class="mt split"><h3>Build height</h3><b id="heightReadout" class="num">'+sampleSize(p)[2].toFixed(1)+' mm</b></div>'+sub('Inspect the shape at each height. This preview omits toolpaths and supports.')+'<div class="formgrid mt">'+btn('closeup','Zoom to part','outline','expand')+btn('showprint','Play build','outline','play')+'</div>'+partLink(sample,sample==='rest'?p:undefined):'')+
 '<div id="summary">'+fitSummary()+'</div><div id="fits" class="mt">'+fitResults()+'</div>'+
 (['collar','foot'].includes(sample)?tile('fridge/?view=parts','fridge','Edit refrigerator parts','Measure the jar or the divider sheet'):sample==='rest'?tile('rest','print','Edit the hose rest','Change the clearance or export the STL'):'')
}
function enterFit(s){
 leaveFactoryFit()
 p.check=['rest','collar','foot'].includes(s)?'none':p.large
 p.sample=s||'box'
 go('fit')
}
function redrawFit(){
 motion.set(1,false);if($('#heightReadout'))$('#heightReadout').textContent=sampleSize(p)[2].toFixed(1)+' mm'
 save();heading();$('#fits').innerHTML=fitResults();$('#summary').innerHTML=fitSummary()
 display.build('fit','iso',p)
}
const paths=[
 ['Hose rest','First fit test','Measure a corrugation, print a shallow gauge and try the full rest. Record the measured opening and revision.','One desktop printer, calipers and a known hose.','No visible rocking or pinching with the hose parked on a table.','rest','Size the rest'],
 ['Refrigerator organizer','A product with two interfaces','Use a bought washable jar for food contact. Print the external collar and feet. Have a smooth divider panel cut to your measured depth.','Desktop printer and a simple sheet-cutting service.','Check the unloaded fit, remove parts for cleaning and test the full drawer travel.','sample:collar','Check the collar in 3D'],
 ['Vacuum cart','First mixed-material build','Make a full-size cardboard mock-up. Order a plate cut to the measured caster pattern or mill it in-house. Print accessory holders. Buy the vacuum and rated wheels.','A supplier or a mill, inspection tools and an assembly bench.','Check fastener engagement, wheel sweep, latch access and stability using a stationary, unpowered mock-up first.','vac:base','Inspect the base'],
 ['Bench conveyor','A first machine that moves parts','Start with a hand-cranked demonstrator for sorting empty bins. Make frame plates, bearing brackets and guards. Turn spacers or buy them. Buy the belt, rollers, bearings and drive components.','Sheet vendor or mill, desktop printer, assembly bench. Use specialist integration for a powered version.','Review pinch points before any moving trial. Measure tracking and repeatability with a guarded, low-energy mock-up.','shop:bench','Inspect the test bench'],
 ['A second 3D printer','Making tools for the factory','Study a documented open hardware design. Reproduce its brackets, cable guides, fixtures and panels. Source the hot end, rails, motors, belts, controller, power system and protective devices as matched components.','A proven printer, metal plate supplier, gauges and mechanical assembly skills. Keep high-temperature and electrical systems under qualified review.','Inspect the unpowered frame for squareness and travel. After professional commissioning, compare the same gauge on both machines before relying on the new one.','shop:prusa','Inspect the print bench'],
 ['Large appliance shell','A test of one-piece printing','Start with a 540 × 310 × 180 mm housing study. Print corner samples to check screw access. Compare a single printed shell with split panels and a vendor-formed shell.','Large-format machine or a forming supplier. Design the pattern, seam locations and fit checks in-house.','Measure the diagonal, hole spacing and assembly gap on the first article. Compare lead time and reject cost before a second run.','sample:shell','Compare print envelopes']
]
function roadmap(i){
 if(i===undefined){
  dialog('What can I build?',sub('Start with a fit test. Each project adds a manufacturing problem, from a simple bracket to a machine that makes parts.')+paths.map(([name,desc],j)=>'<button class="buildtab" data-do="path:'+j+'">'+row(h3(name),icon('chev',17))+sub(desc)+'</button>').join('')+
  tip('Where specialists still matter','Keep high-speed rotors, insulation testing, semiconductors, precision rolling elements, industrial coatings and production molds with specialist suppliers.'))
 }else{
  let [n,d,ex,gear,test,act,label]=paths[+i]
  dialog(n,btn('builds','All projects in this sequence','link')+'<div class="mt">'+h3(d)+pp(ex)+'</div>'+rule+h3('Equipment and suppliers')+pp(gear)+tip('First acceptance check',test)+btn(act,label,'solid wide mt','cube'))
 }
}

if(!validPlan(p))p=structuredClone(initial)
if(direct==='fit'){
 let savedFactory
 try{savedFactory=JSON.parse(localStorage.getItem('atlas-factory-6'))}catch{}
 factoryFit=readFactoryFit(new URLSearchParams(location.search),savedFactory)
}
if(factoryFit){
 benchSnapshot=structuredClone(p)
 p.check=factoryFit.check;p.sample=factoryFit.sample
}else if(direct==='fit'&&['collar','foot','rest','shell'].includes(new URLSearchParams(location.search).get('part'))){
 p.sample=new URLSearchParams(location.search).get('part')
 p.check=p.sample==='shell'?p.large:'none'
}
update()
if(direct==='vacuum'){motion.set(0);motion.run(1,true)}
if(direct==='index')projectIndex()
if(direct==='builds')roadmap()
if(direct==='tour')start()

window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
