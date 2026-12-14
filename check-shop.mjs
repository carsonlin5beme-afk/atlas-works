import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as T from './dist/lib/three.module.min.js'
import * as G from './dist/geometry.js'
import {CanvasView} from './dist/software.js'
const noop=()=>{},paint=new Proxy({createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(205)})},{get:(o,k)=>o[k]||noop})
globalThis.document={createElement:()=>({getContext:()=>paint})}
import {initial,validate,parsePlan,toggle,ids,movable,openPoint,level,tierLimits,layout,arrange,shape,fit,catalogJobs,allocations,envelope} from './dist/shop-data.js'
import {place,analyze,improve} from './dist/routes.js'
import {defaults,modelDay,totals,load,active,clean,factoryFitLink,readFactoryFit} from './dist/works-data.js'
import {sceneLayer} from './dist/shop-scene.js'
import {drawing} from './dist/drawing.js'
let s=initial(),p=defaults()
const close=(x,y,e=1e-6)=>assert(Math.abs(x-y)<e,x+' versus '+y)
const roundTrip=(s,p)=>assert.deepEqual(parsePlan(JSON.stringify({atlas:4,s,p})),{s,p})
roundTrip(s,p)
assert.throws(()=>parsePlan(JSON.stringify({atlas:4,s:{...s,eye:100},p})))
assert.throws(()=>parsePlan(JSON.stringify({atlas:4,s,p:{...p,loads:{prusa:[8,25,0]}}})))
let a=analyze(s,p)
assert.equal(a.length,86);assert.deepEqual(a.blocked,[]);assert.deepEqual(a.l.conflicts,[])
const opt=improve(s,p,'stock'),pick=improve(s,p,'stock','pick','bench')
assert.equal(opt.score,81);assert.equal(pick.score,5);assert.equal(pick.route,87)
assert.equal(analyze({...s,pos:{...s.pos,stock:opt.pose}},p).length,opt.score)
const pickS={...s,pos:{...s.pos,stock:pick.pose}},preview=analyze(pickS,p)
const pickMap=drawing(s,p,a,'stock','storage',baseRow(),{...pick,box:shape(pickS,p,'stock'),preview},8)
function baseRow(){return modelDay(p).rows[12]}
assert(pickMap.includes('polyline points="'+preview.g.stops.stock.join(',')))
let hit=layout({...s,pos:{...s.pos,stock:s.pos.cad}},p)
assert(hit.bad.has('cad')&&hit.bad.has('stock'))
console.log('Layout',a.length,'ft. Rack',opt.score,'ft across',opt.checked,'clearance candidates. Alternative local trip',pick.score,'ft, overall',pick.route,'ft.')
for(const id of ids){
 const next=structuredClone(p);toggle(next,id);assert.notEqual(active(next,id),active(p,id))
 if(!active(next,id))assert(!modelDay(next).rows.some(r=>r.on.includes(id)))
 if(id==='lathe'){const ss=initial();assert(place(ss,next,id));assert.deepEqual(analyze(ss,next).blocked,[]);assert.equal(totals(next).total-totals(p).total,17000)}
 roundTrip(s,next)
}
const garage={...s,w:8,d:10,pos:{...s.pos,bench:[2.5,1.75,0],stock:[7,4.75,3]}}
const few={...p,large:'none',steel:false,omit:movable.filter(id=>!['bench','stock','lathe','large'].includes(id))}
let little=analyze(garage,few)
assert.deepEqual(little.l.conflicts,[]);assert.deepEqual(little.blocked,[])
for(let w=8;w<=48;w+=.5)for(let width=1.5;width<=4;width+=.5){
 let design={...s,w,clear:width}
 const entry=analyze(design,{...few,omit:movable}).g
 assert(entry.ok.entry)
 assert(openPoint(design,[],...entry.stops.entry))
}
for(const [id,b] of Object.entries(a.g.stops))if(id!=='entry'){
 const leg=a.g.path('entry',id)
 assert(leg)
 for(let i=1;i<leg.pts.length;i++){
  const [x,z]=leg.pts[i-1],[u,v]=leg.pts[i]
  for(let f=0;f<=1;f+=.01)assert(openPoint(s,a.l.bodies,x+f*(u-x),z+f*(v-z)))
 }
}
for(let n=3;n<=6;n++)for(let h=5.5;h<=7.5;h+=.5){
 let cfg=initial(),r=cfg.rack
 Object.assign(r,{n,h})
 r.levels=Array.from({length:n},(_,i)=>level(r,i*4))
 for(let k=0;k<n;k++){
  const limits=tierLimits(r,4*k)
  assert(limits[0]<=r.levels[k]&&limits[1]>=r.levels[k])
  r.levels[k]=limits[0]
  assert.deepEqual(validate(cfg),cfg)
 }
 arrange(cfg);assert.equal(new Set(r.bins).size,24)
 roundTrip(cfg,p)
}
for(const large of ['none','big','meter'])for(const omit of [[],['prusa']]){
 const cfg={...p,large,omit}
 for(const id of ['prusa','large']){
  const params=new URL(factoryFitLink(cfg,id),'https://example.org').searchParams
  assert.equal(readFactoryFit(params,{omit:omit.length?[]:['prusa']}).desktop,!omit.length)
 }
}
assert.equal(fit(p,catalogJobs[0],[500,500,18]).ok,true)
assert.equal(fit(p,catalogJobs[0],[611,300,18]).ok,false)
assert.equal(fit(p,catalogJobs[1],[329,300,300]).ok,true)
assert.equal(fit(p,catalogJobs[1],[331,300,300]).ok,false)
assert.deepEqual(fit(p,catalogJobs[4]).missing,['lathe'])
const base=modelDay(p),map=allocations(p,base)
close(map.mill.load,3.2)
console.log('Mill',...[map.mill.direct,map.mill.out,map.mill.grid].map(n=>n.toFixed(4)))
let days=0
for(const solar of [0,4,8,12])for(const month of [0,1,4,7,12])for(const batteries of [0,1,2])for(const large of ['none','meter','big'])for(const weather of [25,100]){
 const cfg={...p,solar,batteries,large,month,weather}
 const day=modelDay(cfg),tools=Object.values(allocations(cfg,day))
 days++
 for(const key of ['load','out','direct','grid'])close(tools.reduce((sum,v)=>sum+v[key],0),day[key])
 close(day.start,day.end)
 for(const r of day.rows){
  close(r.direct+r.out+r.grid,r.load);close(r.direct+r.charge+r.spill,r.solar)
 }
}
console.log(days,'days balanced for source, storage, utilization and equipment.')
const scene=new T.Scene(),layer=sceneLayer(scene),cam=new T.PerspectiveCamera(70,1.5,.05,130)
cam.position.set(13,64/12,18.5);cam.lookAt(13,3,1);cam.updateMatrixWorld()
const ctx={createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
const render=new CanvasView({getContext:()=>ctx});render.setPixelRatio(1);render.setSize(240,160);render.setQuality(false)
function update(s,p,mode='iso'){
 const a=analyze(s,p)
 layer.refresh(s,p,a,'stock',mode,'layout',4)
 layer.walls({position:{x:40,z:40}},mode==='walk',s);scene.updateMatrixWorld(true)
}
update(s,p)
const material=new Set(),geos=new Set(),maps=new Set()
let count=0
scene.traverseVisible(o=>{if(o.isMesh){count++;material.add(o.material);geos.add(o.geometry);if(o.material.map)maps.add(o.material.map)}})
console.log('Visible workshop',count,'meshes',material.size,'materials',geos.size,'geometries',maps.size,'maps')
const cached=[...layer.units.values()]
const changed={...s,pos:{...s.pos,stock:opt.pose}}
update(changed,p)
assert(cached.every((v,i)=>[...layer.units.values()][i]===v))
for(let mood of ['day','dusk','night']){
 update({...s,mood},p,'walk')
 scene.userData.ambience=mood
 render.render(scene,cam)
 assert(render.depth.some(v=>Number.isFinite(v)))
 assert(!render.depth.some(isNaN))
}
for(const large of ['big','meter'])for(let t=0;t<4;t++){
 const cfg={...p,large,lathe:true},shop=initial()
 for(const id of movable)shop.pos[id][2]=t
 update(shop,cfg)
 for(const [id,u] of layer.units){
  const b=shape(shop,cfg,id)
  const measured=new T.Box3()
  u.o.traverseVisible(m=>{
   if(!m.isMesh||m.userData.shade||m.position.y===.036) return
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   measured.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))
  })
  assert(measured.min.x>=b.l-.001&&measured.max.x<=b.r+.001&&measured.min.z>=b.a-.001&&measured.max.z<=b.b+.001,id+' bounds')
 }
}
G.freeTree(layer.root)
console.log('Assembled extents, perspective, equipment reuse, tiers, parts and imports passed.')
