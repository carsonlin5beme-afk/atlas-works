import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from './dist/lib/three.module.min.js'
import {withResources,freeTree,vec} from './dist/geometry.js'
import {machineView,drawStation} from './dist/instruments.js'
import {equipment,defaults} from './dist/works-data.js'
import {photographs} from './dist/photos.js'
import {envelope,initial} from './dist/shop-data.js'
const ctx=new Proxy({},{get:()=>()=>ctx})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const eq=(a,b,eps=.00002)=>assert(Math.abs(a-b)<eps,a+' != '+b)
function visibleCount(root){
 let n=0
 root.traverseVisible(o=>{if(o.isMesh&&!o.userData.shade&&o.geometry.drawRange.count>0)n++})
 return n
}
function bounds(o){return new T.Box3().setFromObject(o)}
function motionKey(o){
 const results=[]
 o.updateMatrixWorld(true)
 o.traverseVisible(m=>{if(m.isMesh&&!m.userData.shade)results.push(...m.matrixWorld.elements,m.geometry.drawRange.count)})
 return results
}
let partCount=0,inspections=0,photoCount=0
const sel=new Set()
for(const [id,variant] of [...Object.keys(equipment).map(id=>[id,'meter']),['large','big']]){
 const p={...defaults(),large:variant}
 for(const r of photographs(id,p)){
  const photo=readFileSync(new URL('./dist/'+r.photo,import.meta.url))
  assert.equal(photo.readUInt16BE(0),0xffd8);assert(new URL(r.url).protocol==='https:')
  photoCount++
 }
 for(const mode of ['exterior','operate','explode']){
  const root=new T.Group(),m=withResources(()=>machineView(root,p,id,mode))
  const find=part=>m.nodes.find(n=>n.id==='part-'+part)
  assert(m.nodes.length>=4&&m.rig.line.length>=2)
  const ids=new Set(m.nodes.map(n=>n.id))
  assert(ids.size===m.nodes.length&&m.nodes.every(n=>n.description&&n.label))
  const initialCount=visibleCount(root),start=motionKey(root)
  const bbox=new T.Box3(...m.bounds.map(t=>vec(...t)))
  const pathData=[]
  if(mode==='exterior'){
   partCount+=m.nodes.length
   const coarse=new T.Group()
   withResources(()=>drawStation(coarse,id,p))
   const b=bounds(m.rig.parent),lo=bounds(coarse)
   const [w,d,h,x,z]=id==='stock'?[3.5,1.06,6.55,0,0]:envelope(initial(),p,id)
   for(const bb of [b,lo]){
    assert(bb.min.x>=x-w/2-.002&&bb.min.z>=z-d/2-.002&&bb.max.x<=x+w/2+.002&&bb.max.z<=z+d/2+.002,id+' outside footprint '+JSON.stringify(bb))
    assert(bb.min.y>=-.002,id+' below grade')
   }
   freeTree(coarse)
  }
  for(const f of [0,.017,.152,.301,.536,.697,.817,.94,1]){
   m.spread(f)
   const scene=bounds(m.rig.parent)
   assert(bbox.containsBox(scene),id+' '+mode+' bounds '+f)
   assert(m.nodes.every(n=>Number.isFinite(n.span)&&n.span>0&&n.tag.distanceTo(n.center)<.0001))
   if(mode==='operate'){
    if(id==='prusa'||id==='large'){
     for(const {head,beam,bed,print,point,level,bead} of m.rig.prints){
      eq(head.position.z,beam.position.z)
      eq(head.position.x,point.x);eq(point.y+bed.position.y+bead,level)
      eq(print.parent.position.y,bed.position.y)
      assert(print.visible===(f>0))
     }
    }
    if(['mill','router'].includes(id)){
     const {bridge,slide,head,route,trace,work}=m.rig.probe
     const p=route.getPointAt(Math.min(1,Math.max(0,(f-.126)/.758)))
     eq(bridge.position.z,head.position.z);eq(bridge.position.z,slide.position.z)
     eq(head.position.x-work.position.x,p.x);eq(head.position.z,p.z)
     if(f>.126&&f<.884){eq(head.position.y-work.position.y,p.y-.003);assert(trace.visible)}
    }
    if(id==='lathe'){
     const {car,slide,unturned,chuck}=m.rig.probe
     eq(slide.position.x,car.position.x)
     eq(car.position.x-.119,chuck.position.x+.405+unturned.scale.x)
     eq(chuck.rotation.x,-14*Math.PI*f)
    }
    if(id==='dust'){
     const dots=[]
     root.traverseVisible(o=>{if(o.isMesh&&o.userData.dynamic&&o.material.userData.signal)dots.push(o.position.clone())})
     assert.equal(dots.length,29)
     assert(dots.every(v=>v.y>1.65&&v.y<4.11))
     if(pathData.length)assert(dots[0].distanceTo(pathData.at(-1))>.001)
     pathData.push(dots[0])
    }
   }
   if(id==='bench'&&f===1&&mode!=='explode')eq(find('seal').center.y,3.379)
   if(f===0||f===1||f===.536){
    for(const node of m.nodes){
     m.isolate(node.id)
     assert(node.obj.visible&&visibleCount(node.obj)>0,id+' '+mode+' blank '+node.id+' at '+f)
     assert.equal(m.nodes.filter(n=>n.obj.visible).length,1)
     m.isolate('')
     inspections++
    }
   }
  }
  if(mode==='explode')assert(m.nodes.filter(n=>n.obj.position.length()>.1).length>=m.nodes.length-1)
  if(mode==='operate')assert.notDeepEqual(motionKey(root),start)
  m.spread(0);assert.equal(visibleCount(root),initialCount);assert.deepEqual(motionKey(root),start)
  freeTree(root)
 }
 sel.add(id)
}
console.log(sel.size,'stations and both Modix choices,',partCount,'assemblies across variants,',inspections,'solo checks and',photoCount,'photographs passed.')

