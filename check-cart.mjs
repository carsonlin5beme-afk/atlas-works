import assert from 'node:assert/strict'
import {fresh,cabinet,cleanCart,side,useSide,settings,testFit,nest,estimate} from './dist/cart-plan.js'
import {csv,dxf,faceFile} from './dist/cart-paper.js'
import {assembly,machining,journey,tripPose} from './dist/cart-scene.js'
import {defaults,load,equipment} from './dist/works-data.js'
import {initial,parsePlan,validate,openPoint} from './dist/shop-data.js'
import {machineView} from './dist/instruments.js'
import {withResources,freeTree} from './dist/geometry.js'
import {T} from './dist/instrument.js'
const ctx=new Proxy({},{get:()=>()=>ctx})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const p=defaults(),s=initial(),c=fresh(),mm=304.8
const near=(a,b,e=.001)=>assert(Math.abs(a-b)<e,a+' differs from '+b)
const dims=o=>new T.Box3().setFromObject(o,true)
assert.deepEqual(useSide(c,s.dim),c)
assert.equal(useSide(c,[440,5000,18]),null)
assert.throws(()=>validate({...s,cart:{...c,finish:'constructor'}}))
assert.deepEqual(parsePlan(JSON.stringify({atlas:4,s:{...s,cart:c},p})).s.cart,c)
assert(!testFit({...c,depth:560},p).router)
assert(testFit({...c,depth:559.6},p).router)
assert(!testFit({...c,span:412},p).fit)
assert.deepEqual(testFit(c,{...p,omit:['dust','router']}).missing,['dust','router'])
const base=estimate(c,p,s.rate)
near(base.minutes,97);near(base.dust,load(p,'dust')[0]*33/60)
near(base.site,load(p,'site')[0]*97/60)
near(base.total,181.73208)
near(estimate(c,p,0).total,base.total-base.energy)
const plan=journey(c,s,p,true)
near(plan.path.d,24.75)
assert(!journey({...c,width:780},s,p,true).path)
assert(!journey(c,s,{...p,omit:['bench']},true).path)
for(let i=0;i<=300;i++){
 const {x,z}=tripPose(plan.path,i/300)
 assert(openPoint(plan.plan,plan.a.l.bodies,x,z))
}
let count=0,poses=0
for(const extremes of [0,1,2]){
 const v={...c,...Object.fromEntries(Object.entries(settings).map(([k,arr])=>[k,arr[extremes]]))}
 const m=cabinet(v)
 assert.equal(m.parts.length,11)
 assert.deepEqual(side(v),[m.parts[0].x,m.parts[0].y,m.parts[0].t])
 for(const grain of [true,false])for(const sheet of ['full','half','short'])for(const qty of [1,5,12]){
  const d=cleanCart({...v,sheet,grain,count:qty}),n=nest(d)
  if(!n){assert(extremes===1&&sheet==='short');continue}
  const seen=new Set()
  for(const [i,b] of n.sheets.entries()){
   const doc=dxf(n,i)
   assert(doc.includes('$INSUNITS\r\n70\r\n4'))
   assert.equal(doc.split('\r\nARC\r\n').length-1,b.cuts.filter(a=>a.part.slot).length*2)
   for(const [j,k] of b.cuts.entries()){
    assert(!grain||!k.flip)
    assert(k.x>=d.trim&&k.y>=d.trim&&k.x+k.w<=n.w-d.trim+1e-6&&k.y+k.h<=n.h-d.trim+1e-6)
    assert.equal(k.w,k.flip?k.part.y:k.part.x)
    assert(faceFile(k.part).includes('width="'+k.part.x+'mm"'))
    for(const b2 of b.cuts.slice(j+1)){
     const gap=Math.max(k.x-b2.x-b2.w,b2.x-k.x-k.w,k.y-b2.y-b2.h,b2.y-k.y-k.h)
     assert(gap>=d.kerf-1e-6)
    }
    seen.add(k.copy+'-'+k.key);count++
   }
  }
  assert.equal(seen.size,11*qty)
  assert.equal(csv(d,n).split('\n').length,11*qty+1)
  near(n.cost,d.price*n.sheets.length)
  near(estimate(d,p,s.rate,n).minutes,d.draw+qty*(d.pick+d.saw+d.cnc+d.bench))
 }
 const root=new T.Group(),view=withResources(()=>assembly(root,v,true,true))
 root.updateMatrixWorld(true)
 const tank=dims(view.tank)
 near(Math.max(tank.max.x-tank.min.x,tank.max.z-tank.min.z)*mm,v.span)
 near(tank.min.y*mm,m.deck)
 for(const node of view.nodes){
  const size=dims(node.body).getSize(new T.Vector3()).multiplyScalar(mm).toArray().sort((a,b)=>a-b)
  const a=node.part
  ;[a.x,a.y,a.t].sort((a,b)=>a-b).forEach((x,i)=>near(x,size[i]))
 }
 for(let j=0;j<=100;j++){
  view.spread(j/100);root.updateMatrixWorld(true)
  const boxes=view.nodes.map(n=>dims(n.body))
  for(let k=0;k<boxes.length;k++)for(let r=0;r<k;r++)assert(!boxes[k].clone().expandByScalar(-.001/mm).intersectsBox(boxes[r]),'collision '+k+' '+r+' @'+j)
  poses++
 }
 view.spread(0);freeTree(root)
}
for(const size of [80,138,185]){
 const sidePart=cabinet({...c,grip:size}).parts[0],root=new T.Group()
 const model=withResources(()=>machining(root,p,sidePart))
 const {job}=model
 for(let i=0;i<=100;i++){
  model.spread(.126+.758*i/100)
  const [x,y,z]=model.rig.values,ax=Math.max(0,Math.abs(x)-(size-34)/2)
  near(Math.hypot(ax,-y-job.z0),12);near(z,-c.ply)
 }
 model.spread(1);assert(!job.slug.visible);assert.equal(job.strip.geometry.drawRange.count,0)
 model.spread(0);assert(job.slug.visible&&job.strip.geometry.drawRange.count>0);freeTree(root)
}
for(const id of Object.keys(equipment)){
 const root=new T.Group(),view=withResources(()=>machineView(root,p,id,'operate'))
 assert(view.rig.line.length>=2)
 const node=view.nodes.find(a=>a.id==='part-part')||view.nodes[0],before=[]
 root.traverse(o=>{if(o.isMesh)before.push([o,o.material,o.castShadow])})
 view.isolate(node.id,true);view.spread(.1)
 const n=view.rig.prints?.[0]?.print.geometry.drawRange.count
 view.spread(.75);if(n)assert(view.rig.prints[0].print.geometry.drawRange.count>n)
 view.isolate('')
 for(const [o,m,shadow] of before){assert.equal(o.material,m);assert.equal(o.castShadow,shadow)}
 view.dispose();freeTree(root)
}
console.log(count+' cut blanks and '+poses+' exploded poses checked. All chapter lists, context surfaces and cutting paths passed.')

