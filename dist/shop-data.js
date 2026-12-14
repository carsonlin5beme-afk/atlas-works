import {cleanCart} from './cart-plan.js'
import {equipment,active,load,station,key,cost,clean} from './works-data.js'
export const ids=Object.keys(equipment),special=id=>id==='snow'||id==='finish',movable=ids.filter(id=>!special(id))
export const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),quarter=x=>Math.round(x*4)/4
export const directions=[[0,1],[1,0],[0,-1],[-1,0]]
// Envelope width, depth, height, local X and Z center. Rounded outwards from
// the union of the illustrative model and its nominal box, including the chair.
const bounds={
 cad:[4.81,3.87,4.6,0,.84],bench:[4.46,2.83,4.1,-.022,.123],
 prusa:[5.13,2.75,4.9,0,0],saw:[5.79,2.90,4.1,-.085,0],
 dust:[2.76,2.57,5.6,0,.005],router:[4.34,4.18,4.74,0,0],
 mill:[5.27,4.73,6,-.005,.059],lathe:[3.53,3.79,4.7,0,.14],
 meter:[5.72,5.11,6.4,0,.209],big:[2.99,3.91,4.95,0,.209],
 snow:[4.66,2.43,4.96,0,0],finish:[3.51,2.15,4.38,0,0]
}
export const envelope=(s,p,id)=>id==='stock'?[s.rack.w,s.rack.d,s.rack.h,0,0]:bounds[key(p,id)]
export const catalogJobs=[
 ['Cabinet for a vacuum cart','Plywood',[440,380,18],['cad','stock','saw','router','bench'],['dust'],'Mark the wheel pattern|Pick blanks and caster kit|Square paired sides|Route matching handholds|Dry-fit and check diagonals','Use pre-cut blanks. The fit check covers the router bed in X and Y. Check cutter reach, material thickness and hold-down separately.','router'],
 ['Clip for a fridge divider','PETG',[86,40,25],['cad','stock','prusa','bench'],[],'Measure the lip|Pick filament and gauge|Print a test corner|Check fit against the lip','Use a removable food-safe liner. Verify the filament profile and part orientation. Each part must fit a single bed.','prusa'],
 ['One-piece vacuum shell','PLA',[650,420,540],['cad','stock','large','bench'],[],'Check service openings|Pick dry filament|Print the removable shell|Check seams and clearance','Try a corner first. Allow room for support, shrinkage and removal. A mock-up does not qualify a loaded housing.','large'],
 ['Motor mounting plate','Aluminum',[230,170,12],['cad','stock','mill','bench'],[],'Draw the bolt pattern|Pick a plate blank|Machine the reference faces|Measure hole centers','Travel is an upper bound. Vise, cutter and clamps reduce clearance. Quote precision work before relying on tolerances.','mill'],
 ['Drawer roller spacer','Brass',[28,28,35],['cad','stock','lathe','bench'],[],'Specify bearing fit|Pick round stock|Turn a sample|Verify bore and runout','Turning requires a round blank. Confirm chuck grip, stick-out and working diameter with the machine supplier. No automatic size verdict.','lathe'],
 ['Small cabinet pull','316L stainless',[68,32,30],['cad','stock','snow','finish','bench'],[],'Check the grip|Kit the hardware|Order the specialist print|Request a finished sample|Check threads and grip','Keep with a specialist until the process, separate space, extraction, gas, post-processing and fire controls are qualified.','snow'],
 ['Hinge drilling template','Hardwood',[310,120,20],['cad','stock','router','bench'],['dust'],'Measure the hinge|Pick a dry blank|Route a sample|Check the offset on scrap','Maple varies with moisture. Check grain direction, fixture clearance, cutter length and extraction. Bed check covers X and Y.','router'],
 ['Display stand','Acrylic',[290,160,6],['cad','stock','mill','bench'],[],'Draw form and slots|Pick the sheet|Machine a sample|Check edges and fit','Verify compatible tooling, chip handling, heat and workholding. Confirm material approval before machining.','mill']
].map(([name,material,dim,path,support,steps,tip,id])=>({name,material,dim,path,support,steps:steps.split('|'),tip,id}))
export function fit(p,j,dim=j.dim){
 const limits=({prusa:[300,300,330],meter:[980,1000,1000],big:[600,600,660],router:[609.6,609.6],mill:[579.12,553.72,152.4],snow:[80,80,100]})[key(p,j.id)]
 const missing=[...j.path,...j.support].filter(id=>!active(p,id))
 if(!limits)return {missing,ok:null}
 const [x,y,z]=dim,rotations=limits.length===2||j.id==='mill'?[[x,y,z],[y,x,z]]:[[x,y,z],[y,x,z],[x,z,y],[z,x,y],[y,z,x],[z,y,x]]
 const pose=rotations.find(arr=>limits.every((n,i)=>arr[i]<=n))
 return {missing,ok:!!pose,limits,pose}
}
const kit=['Caster set','Angle plates','Oak blocks','Offcuts','Hinges','Thread inserts','Bearing kits','Spacers','M5 screws','M6 washers','Bench dogs','Drill guides','Calipers','Gauges','Clips','Test prints','Labels','Patterns','Liners','Foam pads','Samples','Templates','Rework','Returns']
export const address=i=>'ABCDEF'[Math.floor(i/4)]+(1+i%4)
export const evenLevel=(r,i)=>Math.round(12*(.55+(r.h-1.43)*Math.floor(i/4)/(r.n-1)))
export const level=(r,i)=>r.levels?.[Math.floor(i/4)]??evenLevel(r,i)
export const minGap=r=>Math.min(11,Math.floor(12*(r.h-1.43)/(r.n-1)))
export function tierLimits(r,i){
 const k=Math.floor(i/4)
 return [k?level(r,i-4)+minGap(r):3,k>=r.n-1?Math.floor(r.h*12)-11:level(r,i+4)-minGap(r)]
}
export function initial(){
 return {w:24,d:20,mood:'day',wood:'oak',eye:64,clear:2,job:0,rate:.16,budget:200000,dim:[...catalogJobs[0].dim],
 pos:{cad:[11.75,2.25,0],bench:[2.5,1.5,0],stock:[7,1,0],prusa:[22.25,9,3],large:[3,8.25,1],dust:[1.5,12.75,1],saw:[3.25,18.25,2],router:[8.5,17.5,2],mill:[17.75,17.25,2],lathe:[10,10,0]},
 rack:{w:4,d:1.5,h:6,n:5,bins:kit.map((name,i)=>({name,qty:[4,8,12,2,16,20,6,12,48,32,6,3,1,4,12,5,30,6,2,10,3,2,0,0][i],min:i===8?50:2,usage:i<4?'heavy':i<14?'often':'rare',to:i<4||i===10?'saw':i===7?'lathe':i===14||i===15?'prusa':i===12?'cad':'bench'}))}}
}
export function validate(s){
 const ref=initial(),bad=()=>{throw Error('The workshop plan has invalid fields.')},num=(n,l,h,step=0)=>{if(!Number.isFinite(n)||n<l||n>h||step&&Math.abs(n/step-Math.round(n/step))>1e-6)bad();return n}
 for(const [k,...args] of [['w',8,48,.5],['d',8,48,.5],['eye',36,78,1],['clear',1.5,4,.5],['rate',0,5],['budget',0,5000000,1],['job',0,catalogJobs.length-1,1]])ref[k]=num(s[k],...args)
 if(['day','dusk','night'].includes(s.mood))ref.mood=s.mood
 if(['oak','walnut'].includes(s.wood))ref.wood=s.wood
 ref.dim=[0,1,2].map(i=>num(s.dim[i],1,5000))
 for(const id of movable){const [x,z,t]=s.pos[id];ref.pos[id]=[num(x,0,48,.25),num(z,0,48,.25),num(t,0,3,1)]}
 const r=s.rack
 for(const [k,...args] of [['w',3,6,.5],['d',1,2.5,.25],['h',5.5,7.5,.5],['n',3,6,1]])ref.rack[k]=num(r[k],...args)
 if(r.levels){
  if(!Array.isArray(r.levels)||r.levels.length!==ref.rack.n)bad()
  ref.rack.levels=[]
  for(let i=0;i<ref.rack.n;i++)ref.rack.levels.push(num(r.levels[i],i?ref.rack.levels[i-1]+minGap(r):3,Math.floor(r.h*12)-11,1))
 }
 ref.rack.bins=ref.rack.bins.map((v,i)=>{
  const {name,qty,min,usage,to}=r.bins[i]
  if(typeof name!=='string'||!name.trim()||name.length>30||!['heavy','often','rare'].includes(usage)||!movable.includes(to))bad()
  return {name,qty:num(qty,0,9999,1),min:num(min,0,9999,1),usage,to}
 })
 if(s.cart!==undefined)ref.cart=cleanCart(s.cart)
 return ref
}
export function parsePlan(raw){
 if(raw.length>120000)throw Error('Too large')
 const o=JSON.parse(raw)
 if(o.atlas!==4||!o.p||!o.s)throw Error('Wrong format')
 let p=clean(o.p)
 for(const k of Object.keys(p))if(!['prices','loads','omit','addons'].includes(k)&&p[k]!==o.p[k])throw Error('Bad settings')
 for(const k of ['prices','loads','omit','addons'])if(JSON.stringify(p[k]??[])!==JSON.stringify(o.p[k]??[]))throw Error('Bad equipment')
 return {s:validate(o.s),p}
}
export function toggle(p,id){
 if(id==='large')p.large=p.large==='none'?'meter':'none'
 else if(id==='lathe')p.lathe=!p.lathe
 else if(special(id))p.steel=!p.steel
 else p.omit=movable.filter(k=>k===id?!p.omit?.includes(k):p.omit?.includes(k))
 if(!p.omit?.length)delete p.omit
}
export function rect(id,x,z,w,d,t=0,h=0){
 return {id,x,z,w,d,t,h,l:x-w/2,r:x+w/2,a:z-d/2,b:z+d/2}
}
export function shape(s,p,id,pose=s.pos[id]){
 const [x,z,t]=id==='snow'?[s.w-6.45,1.65,0]:id==='finish'?[s.w-2,1.65,0]:pose
 const [w,d,h]=envelope(s,p,id)
 return rect(id,x,z,t%2?d:w,t%2?w:d,t,h)
}
export const overlaps=(a,b,margin=0)=>a.l<b.r+margin-1e-6&&a.r>b.l-margin+1e-6&&a.a<b.b+margin-1e-6&&a.b>b.a-margin+1e-6
export const outside=(s,r)=>r.l<0||r.a<0||r.r>s.w||r.b>s.d
export function layout(s,p){
 const racks=movable.filter(id=>active(p,id)).map(id=>shape(s,p,id))
 const entry=rect('entry',Math.round(s.w)/2+(s.w>=16?1:0),s.d-1.5,4,3)
 const steel=p.steel?rect('cell',s.w-4.6,3,9.2,6):null
 const bodies=steel?[...racks,steel]:racks,bad=new Set(),conflicts=[]
 const labels=id=>({entry:'Door',cell:'Closed steel bay'})[id]||equipment[id].label
 for(let i=0;i<bodies.length;i++){
  const a=bodies[i]
  if(outside(s,a)){conflicts.push(labels(a.id)+' exceeds the room');bad.add(a.id)}
  for(const b of [entry,...bodies.slice(i+1)])if(overlaps(a,b)){
   bad.add(a.id);bad.add(b.id);conflicts.push(labels(a.id)+' crosses '+labels(b.id))
  }
 }
 return {entry,steel,bodies,bad,conflicts,racks,area:bodies.reduce((sum,b)=>sum+b.w*b.d,0),byId:Object.fromEntries(bodies.map(r=>[r.id,r]))}
}
export function openPoint(s,bodies,x,z,r=s.clear/2){
 return x>=r&&x<=s.w-r&&z>=r&&z<=s.d-r&&!bodies.some(b=>x>b.l-r+1e-6&&x<b.r+r-1e-6&&z>b.a-r+1e-6&&z<b.b+r-1e-6)
}
export function arrange(s){
 const r=s.rack,order={heavy:0,often:1,rare:2},n=r.n*4
 const sorted=r.bins.slice(0,n).sort((a,b)=>order[a.usage]-order[b.usage]||a.to.localeCompare(b.to))
 const take=sorted.filter(b=>b.usage==='heavy'),often=sorted.filter(b=>b.usage==='often'),rest=sorted.filter(b=>b.usage==='rare')
 const newBins=take.slice(),free=Array.from({length:n-take.length},(_,i)=>i+take.length).sort((a,b)=>Math.abs(level(r,a)-39)-Math.abs(level(r,b)-39)||a-b)
 for(const b of often)newBins[free.shift()]=b
 free.sort((a,b)=>a-b).forEach((i,j)=>newBins[i]=rest[j])
 r.bins.splice(0,n,...newBins)
}
export function allocations(p,day){
 const map={}
 for(const id of day.ids)map[id]={grid:0,out:0,direct:0,load:0,rows:[]}
 for(const row of day.rows)for(const id of row.on){
  const kw=load(p,id)[0],v=map[id],share=kw/row.load
  const parts={h:row.h,load:kw}
  for(const k of ['direct','grid','out']){parts[k]=share*row[k];v[k]+=parts[k]}
  v.load+=kw;v.rows.push(parts)
 }
 return map
}
