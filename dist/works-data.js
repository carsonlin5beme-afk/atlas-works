import {extras} from './extra-tools.js'
import {refs,printers} from './data.js'
export const sources={...refs,
 router:['Carbide 3D · Shapeoko 5.1 Pro','https://shop.carbide3d.com/products/shapeoko5-2x2','2 × 2 ft work area. Check table space, spindle, extraction and accessories separately.'],
 dust:['OSHA · Wood dust and fire','https://www.osha.gov/etools/woodworking/safety-hazards/fire-explosion','Separate ignition sources and dust collection. Verify system design locally.'],
 snow:['SnowX · SnowPod','https://snowx.com/en-US/snowpod','80 × 80 × 100 mm. Listed input 700 W for the printer. 316L and 17-4PH are listed stainless options.'],
 quote:['SnowX · Standard Kit','https://snowx.com/en-US/quotation','Crowdfunding launch listing of $5,299. Verify the US configuration, generator, freight, consumables, warranty, delivery and certifications.'],
 video:['Strange Parts · Pricing discussion, 31:34','https://www.youtube.com/watch?v=W0xK2jxiIx4&t=1894s','Sponsored walkthrough. Earlier price targets are provisional. See 08:31 for the nitrogen generator and 09:55 for recovery.'],
 powder:['NIOSH · Printing with metal powder','https://www.cdc.gov/niosh/docs/2020-114/pdfs/2020-114.pdf','Site review for inhalation, fire, reactive dust, waste and contact risks.'],
 nitrogen:['OSHA · Hazard classification','https://www.osha.gov/sites/default/files/publications/OSHA3844.pdf','Nitrogen can displace oxygen. Require qualified review of the process and room.'],
 sun:['Tampa · PVWatts-based estimate','https://liventolife.com/solar/florida/tampa/','1,569 AC kWh per installed DC kW per year. Monthly estimates use a 20° tilt. Location, shade and orientation change this.'],
 pv:['EnergySage · Tampa solar','https://www.energysage.com/local-data/solar-panel-cost/fl/hillsborough-county/tampa/','November 2026 residential installation average of $2.02/W before incentives.'],
 cells:['EnergySage · Florida storage','https://www.energysage.com/local-data/energy-storage-cost/fl/','December 2026 gross storage benchmark of $889/kWh. The actual project may have fixed costs.'],
 tesla:['Tesla · Powerwall 3 ratings','https://energylibrary.tesla.com/docs/Public/EnergyStorage/Powerwall/3/InstallManual/Gateway/3/en-us/GUID-EC527BC7-4750-4425-BBC4-DB8C000339B3.html','13.5 kWh nominal. AC output varies from 5.8 to 11.5 kW by configuration. Use the approved site limit. The planner assumes a conservative 5 kW charge ceiling and 89% round-trip efficiency.'],
 storage:['DOE · Solar and storage','https://www.energy.gov/cmei/systems/solar-integration-solar-energy-and-storage-basics','Power, time, storage and conversion losses.']
}
export const rooms=[
 ['Print studio','10 × 10',100,'#317771','Keep filament dry, separate the print queue from messy work and allow printer service access. Keep the big machine off the order until delivery clearance and ventilation are confirmed.'],
 ['Design & test','7 × 10',70,'#526aa2','Bring clean parts here for measurement, electrical checks on finished modules and final assembly. The mobile bench parks against the side wall. Store only small stock here. The entrance opens into machining, so plan a dust-controlled transition.'],
 ['Steel lab','7 × 10',70,'#836996','Reserve for professional review with independent access. No shared dust collection or return air. If containment, gas, fire protection, egress or insurance cannot be resolved, outsource metal printing and use this area for inspection.'],
 ['Carpentry','12 × 10',120,'#b57a36','Order cut panels. Use the mobile table for final sizing, the router for repeated shapes and a dedicated wood extraction system. Large sheet breakdown and finishing need other space.'],
 ['Machining','12 × 10',120,'#597387','Leave room for stock, doors and the operator. Start with the enclosed mill. Hold the turning bay open until repeated shafts or bushings justify it. Keep chips and coolant out of the assembly room.']
]
export const phases=[
 ['Prepare & prototype','Start with the interfaces','Survey the existing shell, deliveries and utilities. Price separation, extraction and cooling. Use digital drawings and two desktop printers to make a coupon, test it and reproduce the fit twice.','Release funds after site feasibility, then demonstrate a repeatable fit.'],
 ['Build in wood','Give the machines a home','Build cabinets, carts, drawer templates and equipment stands from pre-cut stock. Get dust control in place before cutting. Route only repeated pockets and profiles.','Confirm square assembly and repeatable hardware alignment on a second cabinet.'],
 ['Machine metal','Add accuracy where it pays','Buy the mill for flat plates, brackets and precise hole patterns. Outsource precision shafts until their lead time or annual cost warrants a dedicated lathe.','Measure a second part after resetting the fixture. Check the drawing and record errors.'],
 ['Print large shells','Buy size after testing seams','Start with a corner coupon and a segmented shell. Fund the meter-class printer only when a one-piece housing, mold or pattern has a demonstrated advantage.','Verify delivery path, service access, material shrinkage, ventilation and the sliced job time.'],
 ['Qualify stainless','Reserve the steel budget','Compare a quoted sample against conventional machining. Request a written package list and an independent site review. Keep production with a service bureau until the process and room are approved.','Require acceptable finish, verified dimensions, real cost per part and safe site approval.'],
 ['Balance power','Measure before buying storage','Plan electrical capacity and solar readiness in stage one. Log representative workdays and idle nights before ordering solar or storage. Schedule flexible jobs into surplus hours.','Have the utility and qualified installer verify roof, interconnection, loads, backup circuits and starting currents.']
]
// kW entries are editable workload estimates. Distances in feet. Station envelopes include a table where appropriate.
export const equipment={
 cad:{title:'Design desk',label:'CAD',icon:'screen',room:1,phase:1,cost:4500,load:[.16,4,8],size:[4.8,2.16,4.6],at:[2.15,-8.49,0],model:'CAD workstation & measurement kit',
 action:'Turn an object into a drawing with a small set of dimensions you can change. Calipers give the dimensions that matter. A scan supplies the shape around them.',
 make:'Rebuild a cracked appliance knob. Measure the flat on the shaft, sketch its cross-section and print just the socket before modeling the grip.',
 limit:'A mesh can smooth over a tight fit. Pick a reference face, check the critical dimensions independently and track each change in Parts.',demo:'Separate the monitor assemblies from the desk, then examine the work surface.',links:['aisle']},
 bench:{title:'Assembly bench',label:'Assembly',icon:'tool',room:1,phase:1,cost:6500,load:[.11,3,14],size:[4.4,2.55,4.1],at:[3.51,-3.8,-1.5708],model:'Mobile bench · inspection & hand tools',
 action:'Find problems while a change is cheap. Hold parts against a repeatable reference, compare gaps and test how pieces move together.',
 make:'Seat the printed hose rest on an unpowered vacuum cart. Check grip, clearance and removal. Change only one dimension between trials.',
 limit:'Buy rated motors, batteries, chargers and protective devices. Keep the design effort on accessible housings, carts and tooling. Send safety-critical work out.',demo:'Open the tool drawers and lift the fixtures off the bench to inspect the layout.',links:['guard']},
 stock:{title:'Parts library',label:'Stock',icon:'stock',room:1,phase:1,cost:2500,load:[0,0,8],size:[3.5,1.02,6.55],at:[-1.32,-7.85,1.5708],model:'Small stock & labeled bins',
 action:'Organize fittings, fasteners, calibrated samples and common sizes in known locations. Separate accepted stock from rejects.',
 make:'Kit one drawer at a time. Pair its purchased runners with the correct screw pack, drilling template and revision tag.',
 limit:'The rack is for clean parts. Powder, flammables and long lumber need their own approved arrangements. Verify anchoring and load ratings.',demo:'Pull out the bins to see how a kit can travel with the part.',links:['aisle']},
 prusa:{title:'Desktop printers',label:'Print pair',icon:'print',room:0,phase:1,cost:6000,load:[.38,7,9],size:[5.12,2.72,4.9],at:[-3.66,-3.3,-1.5708],model:'2 × Prusa CORE One L+',
 action:'A hot nozzle lays down thin polymer roads. Use one printer to test a fit while the other makes the approved version. Each nominal volume is 300 × 300 × 330 mm.',
 make:'Print a shallow ring to check the fridge jar diameter. When it fits, repeat the collar and label its revision. Use a removable liner for food contact.',
 limit:'Each part still has to fit a single bed. Verify material, heat, load direction and ventilation. A fit coupon cannot prove durability.',demo:'Lift the lids, move the front panels and separate the builds from the beds.',links:['prusa','air']},
 saw:{title:'Joinery table',label:'Joinery',icon:'tool',room:3,phase:2,cost:8000,load:[.65,1,9],size:[5.6,2.87,4.1],at:[-4.57,7.73,0],model:'Track saw · joinery jig · sander',
 action:'A guided saw makes straight cuts. A jig locates matching joints. A sander prepares faces for finish. This is the fastest way here to turn pre-cut panels into square, repairable furniture.',
 make:'Build a rolling vacuum cabinet from plywood. Size paired sides from a common reference, dry-fit them with the base and compare both diagonals before adding hardware.',
 limit:'A 4 × 8 ft sheet overwhelms the working lane. Order rough sizes. Keep long stock and spray finishing outside this plan. Include source extraction for each tool.',demo:'Slide the saw carriage along the guide rail. The two panel edges separate to reveal the cut line.',links:['dust','guard']},
 dust:{title:'Dust extraction',label:'Wood dust',icon:'air',room:3,phase:2,cost:4000,load:[.85,3,9],size:[2.75,2.55,5.6],at:[-2.03,1.95,0],model:'Dedicated wood collection & tool extraction',
 action:'Capture dust near the cutter. A separator drops heavier chips into a bin, while the downstream filter captures finer material. Match each tool to its required airflow and pressure.',
 make:'Treat cutting and extraction as a pair in the schedule. Check measured capture at the farthest active port before repeating cabinet jobs.',
 limit:'A separate engineered wood-only system is essential. Never route metal powder, hot chips or sparks into it. This symbol reserves space. A qualified designer may require an exterior collector.',demo:'Lift the filter and separator to see where air and heavier chips diverge.',links:['dust']},
 router:{title:'CNC router',label:'Router',icon:'mill',room:3,phase:2,cost:6000,load:[1.1,2,10],size:[4.33,4.15,4.74],at:[-9.16,2.83,0],model:'Carbide 3D · Shapeoko 5.1 Pro 2 × 2',
 action:'A moving spindle follows a programmed path across a fixed panel. Its 2 × 2 ft work area suits small repeated profiles, recesses, templates and joinery.',
 make:'Route a reusable hinge-location template. Check a mirrored pair on scrap. Keep the template and use it to repeat the same hardware spacing on the next cabinet.',
 limit:'The cutter leaves an inside radius. Design rounded corners or finish them separately. Use the track saw for long straight edges. Check hold-down and dust needs.',demo:'Watch the gantry carry the spindle around a rounded rectangular pocket in the sample panel.',links:['router','dust','guard']},
 mill:{title:'CNC mill',label:'CNC mill',icon:'mill',room:4,phase:3,cost:14500,load:[1.6,2,12],size:[5.25,4.58,6],at:[6.72,2.98,0],model:'Langmuir MR-1 · enclosed package',
 action:'A rotating cutter removes material from rigidly held stock. Use the mill for flat metal interfaces, slots and accurate hole patterns. Nominal travel is 22.8 × 21.8 × 6 in.',
 make:'Design a motor mounting plate. Verify the pattern with a cheap printed template. Machine the aluminum version from accessible faces, then inspect the hole centers and flatness.',
 limit:'The vise, clamps and cutters consume travel. A full-size enclosure will rarely fit. Buy round shafts and bearings, then machine only the mating plate.',demo:'Separate the spindle, enclosure, workholding and console. The vise and stock take up part of the travel.',links:['mill','fluid','guard']},
 lathe:{title:'Turning center',label:'Lathe',icon:'lathe',room:4,phase:3,cost:17000,load:[1.15,1,15],size:[3.5,3.5,4.7],at:[9.61,7.68,-1.5708],model:'Tormach 8L · optional',
 action:'The stock spins while a tool moves along it. A shared axis makes this the right process for concentric diameters, sleeves, rollers and spacers.',
 make:'Turn a drawer roller spacer to match a purchased bearing. Inspect diameter and runout before duplicating the batch.',
 limit:'Outsource until the cost of repeat batches and waiting exceeds ownership, tooling and inspection. Complex flat parts still belong on the mill.',demo:'Separate the chuck, round blank, tool slide and enclosure along their working axes.',links:['lathed','lathe','guard']},
 large:{title:'Large-format printer',label:'Large format',icon:'print',room:0,phase:4,cost:23500,load:[1.15,6,10],size:[5.71,4.68,6.4],at:[-8.26,-6.75,0],model:'Modix BIG-Meter',
 action:'Build a continuous polymer shell, casting pattern or full-size check fixture. Plan around 980 × 1,000 × 1,000 mm until the vendor confirms usable width.',
 make:'Mock up a removable vacuum housing. Fit a thin corner and fastener pattern first. Split along a service seam unless the one-piece geometry earns its extra print time.',
 limit:'A large bed magnifies warping, cycle time and failed-print cost. Budget for drying, extraction, enclosure and spares. Measure door and service clearances before purchase.',demo:'Pull the enclosure away from the frame and lift the build off its platform.',links:['meter','big','air']},
 snow:{title:'Steel printer',label:'SnowPod',icon:'print',room:2,phase:5,cost:10000,load:[.7,4,10],size:[4.65,2.4,4.96],at:[8.47,-8.16,0],model:'SnowX SnowPod · conditional',
 action:'A laser fuses selected regions in successive layers of metal powder. The listed 80 × 80 × 100 mm volume suits compact shapes in 316L or 17-4PH stainless. The laser is rated 200 W. Printer input is listed at 700 W.',
 make:'Try a small hollow cabinet pull with a curved rib pattern. Test the grip in plastic, quote a metal sample, then compare the finished surface and threaded interface against a machined alternative.',
 limit:'Supports and orientation reduce usable space. Recovery, plate removal, finishing, inspection and sometimes heat treatment are separate work. Have a supplier qualify the result. Buy critical parts.',
 demo:'Separate the front panel, scan head, build plate and sample. The companion nitrogen module sits to the right. Internal geometry is illustrative.',links:['snow','quote','video','powder','nitrogen']},
 finish:{title:'Steel support',label:'Recovery',icon:'filter',room:2,phase:5,cost:6000,load:[.65,4,10],size:[3.5,2.12,4.3],at:[6.55,-4.03,1.5708],model:'Containment, gas & finishing allowance',
 action:'The printer only makes the rough part. Plan for specialist powder recovery, filtration, inert-gas review, support removal, surface work, inspection and paid outside services.',
 make:'Ask the bureau for a finished sample with dimensional results and an itemized price. If the finished sample cannot beat a machined one, retain the outsourced process.',
 limit:'This placeholder may fall well short of site costs. Verify combustible dust, oxygen displacement, laser controls, waste, insurer acceptance and fire review. No household vacuum or shared wood extraction.',demo:'Separate the conceptual containment shell and inspection tray. Actual equipment must follow the approved system design.',links:['powder','nitrogen','snow']}
}

export const support={
 site:{title:'Site & utilities',phase:1,cost:28000,load:[1.15,10,8],model:'Review, partitions, power, ventilation, cooling & light'},
 launch:{title:'Startup pool',phase:1,cost:19500,model:'Freight, tax, training, starter materials & spares'}
}
export const catalog={...support,...equipment}
export function defaults(){
 return {lathe:false,large:'meter',steel:true,solar:8,batteries:1,reserve:20,limit:5.8,essential:1,weather:100,month:0,perW:2.02,perKwh:889,prices:{},loads:{}}
}
export function station(p,id){
 if(id==='large'&&p.large==='big')return {...equipment.large,model:'Modix BIG-60',cost:printers.big[3],size:[2.98,3.48,4.95],load:[.65,6,10],action:'Build a 600 × 600 × 660 mm nominal part. This is the cheaper starting point for drawer systems, vacuum shells and patterns when a seam is acceptable.'}
 return catalog[id]
}
export const key=(p,id)=>id==='large'?(p.large==='none'?'meter':p.large):id
export function active(p,id,stage=6){
 return catalog[id].phase<=stage && !p.omit?.includes(id) && !(id==='lathe'&&!p.lathe||id==='large'&&p.large==='none'||['snow','finish'].includes(id)&&!p.steel)
}
export const cost=(p,id)=>p.prices[key(p,id)]??station(p,id).cost
export const load=(p,id)=>p.loads[key(p,id)]||station(p,id).load
export function totals(p){
 const stages=Array(6).fill(0)
 for(const id of Object.keys(catalog))if(active(p,id))stages[catalog[id].phase-1]+=cost(p,id)
 let pv=Math.round(p.solar*1000*p.perW),bank=Math.round(p.batteries*13.5*p.perKwh)
 for(const [k,n] of Object.entries(p.addons||{}))if(Object.hasOwn(extras,k))stages[extras[k][2]-1]+=n
 stages[5]=pv+bank
 const total=Math.round(stages.reduce((s,x)=>s+x,0)*100)/100
 return {stages,pv,bank,total,free:200000-total}
}
export const months=['Annual mean','January','February','March','April','May','June','July','August','September','October','November','December']
const yieldPerDay=[1569/365,114/31,130/28,152/31,152/30,159/31,130/30,129/31,126/31,121/30,133/31,115/30,117/31]
export const hour=h=>String(h).padStart(2,'0')+':00'
const sun=Array.from({length:24},(_,i)=>Math.max(0,Math.sin(Math.PI*(i-5.5)/12)))
const norm=sun.reduce((x,y)=>x+y),eff=Math.sqrt(.89)
const sunlight=sun.map(v=>v/norm)
export function modelDay(p,stage=6,{repeat=true,start=0}={}){
 const ids=Object.keys(catalog).filter(k=>active(p,k,stage)&&load(p,k)?.[0])
 const pvSize=stage===6?p.solar:0,store=stage===6?p.batteries*13.5:0,usable=store*(1-p.reserve/100)
 const generation=pvSize*yieldPerDay[p.month]*p.weather/100
 const day={load:0,solar:0,grid:0,spill:0,charge:0,out:0,direct:0,peak:0,maxPV:0,usable,store,ids,rows:[],runtime:p.essential>p.limit?0:usable*eff/p.essential}
 // The hourly battery update is a translation clamped to [0, usable].
 // Its composition is a clamped translation too. The two endpoints give
 // the periodic starting charge without warm-up drift or an iteration cap.
 const bounded=x=>Math.max(0,Math.min(usable,x))
 let low=0,high=usable,net=0
 const dispatch=Array.from({length:24},()=>[]),watts=new Float64Array(24)
 for(const id of ids){
  const [kw,duration,start]=load(p,id)
  for(let i=0;i<duration;i++){
   const h=(start+i)%24
   dispatch[h].push(id)
   watts[h]+=kw
  }
 }
 const hours=sunlight.map((light,h)=>{
  const on=dispatch[h],demand=watts[h],solar=light*generation,direct=Math.min(demand,solar)
  const delta=Math.min(solar-direct,5)*eff-Math.min(demand-direct,p.limit)/eff
  low=bounded(low+delta);high=bounded(high+delta);net+=delta
  return {h,on,demand,solar,direct}
 })
 let soc=repeat?(net>1e-10?high:low):bounded(start)
 day.start=soc
 for(const {h,on,demand,solar,direct} of hours){
  const charge=Math.max(0,Math.min(solar-direct,(usable-soc)/eff,5)),out=Math.min(demand-direct,soc*eff,p.limit)
  soc=Math.max(0,Math.min(usable,soc+charge*eff-out/eff))
  const row={h,on,load:demand,solar,grid:demand-direct-out,spill:solar-direct-charge,soc,charge,out,direct}
  day.rows.push(row)
  for(const k of ['load','solar','grid','spill','charge','out','direct'])day[k]+=row[k]
  day.peak=Math.max(day.peak,demand);day.maxPV=Math.max(day.maxPV,solar)
 }
 day.end=soc
 day.gaps=[]
 for(const row of day.rows){
  const on=id=>row.on.includes(id)
  if(!on('site')&&row.on.some(id=>id!=='site'))day.gaps.push({h:row.h,label:'Site & utilities'})
  if(!on('dust')&&(on('router')||on('saw')))day.gaps.push({h:row.h,label:'Wood extraction'})
  if(!on('finish')&&on('snow'))day.gaps.push({h:row.h,label:'Steel support'})
 }
 day.short=day.gaps.length>0
 return day
}
export function clean(saved){
 const p=defaults()
 const options={large:['meter','big','none'],solar:[0,4,8,12],batteries:[0,1,2],lathe:[true,false],steel:[true,false],weather:[25,50,75,100],month:months.map((m,i)=>i),reserve:[10,20,30,40],limit:[5.8,7.6,10,11.5]}
 for(const [k,list] of Object.entries(options))if(list.includes(saved?.[k]))p[k]=saved[k]
 if(Array.isArray(saved?.omit)){
  const omitted=['cad','bench','stock','prusa','saw','dust','router','mill'].filter(id=>saved.omit.includes(id))
  if(omitted.length)p.omit=omitted
 }
 const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max
 for(const [k,min,max] of [['essential',.1,25],['perW',0,50],['perKwh',0,5000]])if(num(saved?.[k],min,max))p[k]=saved[k]
 for(const [k,v] of Object.entries(saved?.addons||{}))if(Object.hasOwn(extras,k)&&num(v,0,999999))(p.addons??={})[k]=v
 for(const id of [...Object.keys(catalog),'meter','big']){
  const v=saved?.prices?.[id],a=saved?.loads?.[id]
  if(num(v,0,999999))p.prices[id]=v
  if(Array.isArray(a)&&a.length===3&&num(a[0],0,99)&&Number.isInteger(a[1])&&num(a[1],0,24)&&Number.isInteger(a[2])&&num(a[2],0,23))p.loads[id]=a
 }
 return p
}
// Compare day-shift alternatives only for independent jobs. Keep ancillary and paired loads fixed.
export function schedule(p){
 const base=modelDay(p),ids=['prusa','large','mill'].filter(id=>active(p,id)&&load(p,id)[1]>0&&load(p,id)[0]>0)
 let best=base,changes=[],tested=0
 const cfg={...p,loads:{...p.loads}}
 function search(i,changed){
  if(i===ids.length){
   const d=modelDay(cfg)
   tested++
   if(d.short||d.peak>base.peak+1e-6)return
   const margin=d.grid-best.grid
   if(margin<-.005||Math.abs(margin)<.005&&(d.peak<best.peak-.005||Math.abs(d.peak-best.peak)<.005&&changed.length<changes.length)){
    best=d;changes=changed
   }
   return
  }
  const id=ids[i],[w,h,t]=load(p,id)
  cfg.loads[key(p,id)]=[w,h,t]
  search(i+1,changed)
  for(let s=8;s+h<=18;s++){
   if(s===t)continue
   cfg.loads[key(p,id)]=[w,h,s]
   search(i+1,[...changed,{id,t,s}])
  }
 }
 if(!base.short)search(0,[])
 return {base,best,changes,tested}
}

// Use the selected five-room printer independently of single-room presets.
export function factoryFitLink(plan,id,part='box'){
 const args=new URLSearchParams({source:'factory',station:id,large:plan.large,desktop:active(plan,'prusa')?'1':'0',part})
 return 'bench.html?'+args.toString()+'#fit'
}
export function readFactoryFit(params,stored=null){
 if(params.get('source')!=='factory')return null
 const from=params.get('station')==='large'?'large':'prusa'
 const large=clean({large:params.get('large')??stored?.large}).large
 const sample=['rest','foot','collar','shell'].includes(params.get('part'))?params.get('part'):'box'
 const desktop=params.has('desktop')?params.get('desktop')==='1':active(clean(stored),'prusa')
 return {from,large,sample,desktop,check:from==='large'?large:'none'}
}
