import {strict as assert} from 'node:assert'
import {equipment,catalog,rooms,station,active,modelDay,schedule,totals,defaults,clean,factoryFitLink,readFactoryFit} from './dist/works-data.js'
import {initialLot,takeoff,valid,connected,lotScene} from './dist/lot.js'
import {footprints,workshop,machineView,energyView} from './dist/works-scene.js'
import {partFit} from './dist/data.js'
import {Group,Box3,Vector3,Raycaster} from './dist/lib/three.module.min.js'
import {freeTree} from './dist/geometry.js'
const eq=(n,m)=>assert.ok(Math.abs(n-m)<.00001,n+' does not equal '+m)
const p=defaults(),initial=modelDay(p)
assert.deepEqual(totals(p).stages,[67000,18000,14500,23500,16000,28162])
eq(totals(p).total,167162);eq(initial.load,36.03);eq(initial.solar,8*1569/365);eq(initial.grid,2.22683012)
const first=modelDay(p,6,{repeat:false})
eq(first.grid,2.69891781);eq(first.start,0);eq(first.end,.50041195)
eq(modelDay(p,6,{repeat:false,start:first.end}).grid,initial.grid)
eq(initial.start,initial.end)
const trial=schedule(p)
assert(trial.tested===180);eq(trial.best.load,initial.load);eq(trial.best.peak,initial.peak);eq(trial.best.grid,2.02730755)
assert(!initial.short);assert(modelDay({...p,loads:{dust:[.85,1,8]}}).short)
const noUtilities=schedule({...p,loads:{site:[1.15,0,8]}})
assert(noUtilities.base.short && noUtilities.tested===0 && noUtilities.changes.length===0)
assert.equal(noUtilities.base.gaps[0].label,'Site & utilities')
const shorterShift=schedule({...p,loads:{site:[1.15,9,8]}})
assert(shorterShift.tested>0 && !shorterShift.best.short)
assert.deepEqual(p,clean(p));assert.deepEqual(p,clean({solar:55,large:'bad',loads:{mill:[-1,4,99]}}))
assert.equal(rooms.reduce((s,r)=>s+r[2],0),480)
let runs=0
for(let solar of [0,4,8,12])for(let batteries of [0,1,2])for(let month=0;month<=12;month++)for(let weather of [25,50,75,100])for(let limit of [5.8,11.5]){
 const cfg={...p,solar,batteries,month,weather,limit},day=modelDay(cfg)
 eq(day.load,day.grid+day.out+day.direct)
 eq(day.solar,day.direct+day.spill+day.charge)
 eq(day.start,day.end)
 eq(day.rows.at(-1).soc-day.start,Math.sqrt(.89)*day.charge-day.out/Math.sqrt(.89))
 const forward=modelDay(cfg,6,{repeat:false,start:day.end})
 eq(day.grid,forward.grid);eq(day.end,forward.end)
 const fresh=modelDay(cfg,6,{repeat:false})
 eq(fresh.end,Math.sqrt(.89)*fresh.charge-fresh.out/Math.sqrt(.89))
 for(const r of day.rows){assert(r.charge<=5&&r.out<=limit&&r.soc<=day.usable+.00001&&r.soc>=0&&r.grid>=-.00001&&r.spill>=-.00001)}
 runs++
}
console.log('Energy conservation, nonnegative hourly balances and inverter bounds passed for',runs,'cases.')
let plans=0
for(const large of ['none','big','meter'])for(const steel of [true,false])for(const lathe of [false,true])for(let stage=1;stage<=6;stage++){
 const config={...p,lathe,steel,large}
 let rects=[]
 for(const id of Object.keys(equipment).filter(id=>active(config,id,stage))){
  let {room,at:[x,z,r],size:[w,d]}=station(config,id)
  if(r)[w,d]=[d,w]
  let [X,Z,W,D]=footprints[room]
  assert(Math.abs(x-X)+w/2<=W/2 && Math.abs(z-Z)+d/2<=D/2,id+' exceeds its room')
  for(const a of rects)assert(Math.abs(a.x-x)>=(a.w+w)/2||Math.abs(a.z-z)>=(a.d+d)/2,id+' collides with '+a.id)
  const lanes=[[-11.5,-8,7,10],[.38,3.96,0,10],[-.94,2.15,-6,0],[-12,-8.38,-4,-.32],[8,12,-5,-2]]
  for(const [l,r,b,t] of lanes)assert(x+w/2<=l||x-w/2>=r||z+d/2<=b||z-d/2>=t,id+' blocks entry')
  rects.push({w,d,x,z,id})
 }
 plans++
}
console.log(plans,'staged layouts pass footprint and entrance strip checks. No operational or code clearances inferred.')
const lot=initialLot(),q=takeoff(lot)
assert(valid(lot));assert.equal(q.wall,290);eq(q.area,96);eq(q.plates,20)
assert(!connected([1,7],lot))
for(let k=0;k<20;k++){
 const a={...lot,tiles:[k]}
 assert(valid(a));eq(takeoff(a).wall,98)
}
console.log('Lot area, exterior edges, opening deductions, connected room and plates passed.')
// Geometry tests use inert texture contexts. The live viewer tests real canvas paints.
const noop=()=>{},paint=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
globalThis.document={createElement:()=>({getContext:()=>paint})}
let count=0
function check(fn){
 const root=new Group(),m=fn(root)
 for(const f of [0,.35,1,0]){
  m.spread?.(f);root.updateMatrixWorld(true)
  const bounds=new Box3().setFromObject(root)
  assert(!bounds.isEmpty());assert([...bounds.min.toArray(),...bounds.max.toArray()].every(Number.isFinite))
 }
 freeTree(root);count++
}
for(const id of Object.keys(equipment))check(root=>machineView(root,p,id))
for(let x of [false,true])check(root=>workshop(root,{...p,lathe:true},6,x))
for(let solar of [0,4,8,12])for(let batteries of [0,1,2])check(root=>energyView(root,{...p,solar,batteries},modelDay({...p,solar,batteries})))
for(let finish of [0,1,2])for(let mode of ['panel','room','closed','plan'])check(root=>lotScene(root,{...lot,finish},mode))
console.log(count,'3D scenes have finite bounds through separation and return.')


// Exercise the transitions that the isolated geometry checks cannot detect.
for(const large of ['big','meter','none'])for(const id of ['prusa','large']){
 const link=new URL(factoryFitLink({...p,large},id,'shell'),'https://example.org/')
 const ctx=readFactoryFit(link.searchParams,{large:'big'})
 assert.equal(link.hash,'#fit')
 assert.equal(ctx.large,large);assert.equal(ctx.sample,'shell')
 assert.equal(ctx.check,id==='prusa'?'none':large)
 const match=partFit([540,310,180]).find(part=>part.key===ctx.check)
 assert.equal(!!match.rot,id==='large'&&large!=='none')
}
assert.equal(readFactoryFit(new URLSearchParams('part=rest')),null)
assert.equal(readFactoryFit(new URLSearchParams('source=factory&station=prusa&part=foot'),{large:'none'}).large,'none')
console.log('Factory station, deferred printer, housing study and independent bench handoffs passed.')
for(const flat of [true,false]){
 const root=new Group()
 workshop(root,p,6,flat)
 root.updateMatrixWorld(true)
 // Cast into the west wall at a height both views actually render.
 for(let i=0;i<200;i++){
  const z=-9.95+.1*i
  const ray=new Raycaster(new Vector3(-13,.58,z),new Vector3(1,0,0),0,1.16)
  const clear=ray.intersectObject(root,true).length===0
  assert.equal(clear,z>-4&&z<-.32,'West entry at z '+z+' flat '+flat)
 }
 freeTree(root)
}
console.log('West entrance verified in both views using 400 world-space rays.')
{
 const root=new Group(),scene=machineView(root,p,'saw')
 const right=root.getObjectByName('Panel 1'),left=root.getObjectByName('Panel -1')
 const disk=root.getObjectByName('Cutting disk'),strip=root.getObjectByName('Uncut wood')
 const box=obj=>new Box3().setFromObject(obj)
 root.updateMatrixWorld(true)
 const work=box(right.children[0]),center=new Vector3()
 let firstX=Infinity,lastX=-Infinity
 for(let i=0;i<=400;i++){
  scene.spread(i/400);root.updateMatrixWorld(true)
  const blade=box(disk),board=box(right.children[0])
  disk.getWorldPosition(center)
  if(center.x>=work.min.x&&center.x<=work.max.x){
   assert(blade.min.y<work.min.y&&blade.max.y>work.max.y)
   eq(center.z,0)
   firstX=Math.min(firstX,center.x);lastX=Math.max(lastX,center.x)
  }
  const parted=board.min.z>work.min.z+.00001
  if(parted){assert(!strip.visible);assert(blade.min.x>work.max.x)}
  eq(box(left.children[0]).max.z,-board.min.z)
 }
 assert(firstX<=work.min.x+.02&&lastX>=work.max.x-.02)
 assert(box(right.children[0]).min.z>.25)
 scene.spread(0);root.updateMatrixWorld(true)
 assert(strip.visible);eq(box(strip).min.x,work.min.x);eq(box(strip).max.x,work.max.x)
 eq(box(right.children[0]).min.z,work.min.z)
 freeTree(root)
}
console.log('Saw position, through-cut, edge coverage, delayed separation and rewind passed.')
