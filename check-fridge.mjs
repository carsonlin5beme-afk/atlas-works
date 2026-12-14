import assert from 'node:assert/strict'
import * as T from './dist/lib/three.module.min.js'
import {seed,solve,recommend,pantry,constraints,notes} from './dist/fridge/plan.js'
import {ids,foods,schedule,references,parseBatches,validDay,isPantry} from './dist/fridge/food.js'
import {guide} from './dist/fridge/guide.js'
import {makeFridge,makePantry} from './dist/fridge/scene.js'
import {useRevision} from './dist/records.js'
import {freeTree} from './dist/geometry.js'
import {revisions} from './dist/preferences.js'
const same=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const key='crisper-studio-v1',data=new Map()
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
const batches=[{id:'scallion',date:'2026-03-07'},{id:'scallion',date:'2026-03-09'},{id:'chicken',date:'2026-03-05'}]
const plan={values:{...seed,pw:600},mode:'refit',unit:'in',version:1,batches}
const record=revisions(key)
record.write([[key,plan]])
useRevision('collar',{id:'collar-measured',name:'D',values:{jar:89,slack:1.5}})
const read=JSON.parse(localStorage.getItem(key))
assert.deepEqual(parseBatches(JSON.parse(JSON.stringify(read)).batches),batches)
assert.equal(read.values.pw,600);assert.equal(read.values.jar,89);assert.equal(read.mode,'refit')
assert.equal(read.unit,'in');assert.ok(record.stale());assert.throws(()=>record.write([[key,plan]]))
assert.deepEqual(parseBatches(undefined),[])
for(const sample of [[{id:'__proto__',date:'2026-03-07'}],[{id:'lime',date:'2026-02-29'}],Array(201).fill(batches[0])])assert.throws(()=>parseBatches(sample))
assert.equal(validDay('2026-12-05','2026-12-04'),false)
const order=schedule(batches,'2026-03-09')
assert.deepEqual(order.map(r=>r.age),[4,2,0])
assert.match(order[0].status,/Discard/)
assert.equal(schedule([{id:'ground',date:'2026-11-01'}],'2026-11-03')[0].age,2)
assert.equal(schedule([{id:'garlic',date:'2028-02-28'}],'2028-03-01')[0].age,2)
assert.equal(schedule([{id:'sliced',date:'2026-02-02'}],'2026-02-10')[0].urgent,true)
assert.ok(solve({...seed,low:170},'refit').issues.some(x=>x.id==='peppers'))
assert.ok(solve({...seed,dd:430}).issues.some(x=>x.id==='long'))
assert.equal(solve({...seed,cups:36}).capacity,40)
assert.equal(solve({...seed,top:80,mid:80,low:110,base:75},'refit').height,381)
assert.equal(recommend({...seed,veg:600}),null)
assert.equal(recommend({...seed,split:70,stalks:240}).split,60)
const pr=pantry(seed)
assert.equal(pr.issues.length,0)
assert.ok(pantry({...seed,ph:110}).issues.length>0)
assert.equal(ids.length,19)
for(const mode of ['keep','refit']){
 const p=solve(seed,mode)
 assert.equal(p.issues.length,0)
 for(const id of ids){
  const f=foods[id]
  assert.ok(notes[f.zone])
  assert.match(references[f.src][1],/^https:/)
  if(f.zone!=='sauces')assert.ok((isPantry(f.zone)?pr:p).boxes.some(b=>b.id===f.zone))
  const doc=guide({v:seed,plan:p,dim:a=>a.join('x'),batches,scope:'all',item:id})
  assert.ok(doc.includes(f.name)&&doc.includes(f.life)&&doc.includes(references[f.src][1]))
  assert.equal(doc.includes('Log batch'),!!f.day)
 }
}
let s=1,n=0,pass=0
const next=(x,y)=>{s=(s*16807)%2147483647;return x+Math.floor(s/2147483647*(y-x+1))}
for(let i=0;i<900;i++){
 const v=constraints({...seed,w:next(510,920),d:next(320,670),back:next(10,100),dw:next(160,340),dd:next(210,510),cups:next(1,48),low:next(120,510),bottles:next(2,24),split:next(30,70),stalks:next(135,360),greens:next(175,360)})
 const best=recommend(v)
 let optimum=-1
 for(let split=29;split<=70;split++){
  const p=split<30?solve(v):solve({...v,split},'refit')
  n++
  same(p.height,v.top+v.mid+v.low+v.base+36)
  same(p.bandHeights.reduce((a,b)=>a+b,0),p.height-36)
  if(p.issues.length)continue
  pass++
  assert.equal(new Set(p.boxes.map(b=>b.id)).size,10)
  assert.ok(p.capacity>=v.cups&&p.doorCapacity>=v.bottles)
  for(const [j,b] of p.boxes.entries()){
   assert.ok(b.x>=0&&b.x+b.w<=p.W+1e-7&&b.y>=0&&b.y+b.h<=p.height+1e-7)
   assert.ok(b.d+b.front<=v.d-v.back+1e-7)
   for(const o of p.boxes.slice(j+1)){
    assert.ok(b.x+b.w<=o.x+1e-7||o.x+o.w<=b.x+1e-7||b.y+b.h<=o.y+1e-7||o.y+o.h<=b.y+1e-7)
   }
  }
  optimum=Math.max(optimum,p.area)
 }
 same(best?.area??-1,optimum)
}
const ctx={createRadialGradient(){return {addColorStop(){}}},fillRect(){}}
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const shallow={...seed,d:230,back:60,veg:90,dd:120,md:130,wd:130,cups:4}
for(const v of [seed,shallow])for(const mode of ['keep','refit']){
 const model=solve(v,mode),root=new T.Group()
 const units=makeFridge(root,v,{...model,chosen:'turmeric'},'angle')
 const bin=units.find(u=>u.id==='long').unit,feet=bin.children.filter(c=>c.name==='Divider foot')
 assert.equal(feet.length,2)
 bin.updateMatrixWorld(true)
 const d=model.boxes.find(b=>b.id==='long').d
 for(const obj of bin.children.filter(o=>!o.userData.shade)){
  const box=new T.Box3().setFromObject(obj,true)
  assert.ok(box.min.z>=bin.position.z-d/2-.01,'Behind drawer '+box.min.z+' vs '+(bin.position.z-d/2))
 }
 for(const foot of feet){
  const bounds=new T.Box3().setFromObject(foot,true).getSize(new T.Vector3())
  same(bounds.x,44);same(bounds.z,34);same(bounds.y,19)
 }
 freeTree(root)
}
const root=new T.Group()
const bins=makePantry(root,pr)
assert.equal(bins.length,2)
for(const b of bins)assert.ok(new T.Box3().setFromObject(b.unit,true).max.y<pr.height)
freeTree(root)
console.log(n+' layouts, '+pass+' feasible. Food dates, tray geometry, all 38 food views and saved part round trips passed.')
