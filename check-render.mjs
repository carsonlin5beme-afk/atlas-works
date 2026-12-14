import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as T from './dist/lib/three.module.min.js'
import * as G from './dist/geometry.js'
import {CanvasView} from './dist/software.js'
import {lotScene,initialLot} from './dist/lot.js'
import {workshop} from './dist/works-scene.js'
import {defaults} from './dist/works-data.js'
const noop=()=>{},paint=new Proxy({createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(205)})},{get:(o,k)=>o[k]||noop})
globalThis.document={createElement:()=>({getContext:()=>paint})}
const start=G.withResources,full={...initialLot(),cols:6,rows:5,tiles:Array.from({length:30},(_,i)=>i)}
let output,allocs=0
const ctx={createImageData:(w,h)=>{allocs++;return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},putImageData:im=>{output=createHash('sha256').update(im.data).digest('hex').slice(0,16)}}
const renderer=new CanvasView({getContext:()=>ctx})
renderer.setPixelRatio(1)
for(const [title,build] of [['Cedar',o=>lotScene(o,full,'closed')],['Factory',o=>workshop(o,defaults(),6,false)]]){
 const root=new T.Group(),scene=new T.Scene();scene.add(root)
 const model=start(()=>build(root))
 const meshes=[],maps=new Set(),geos=new Set()
 root.traverse(o=>{if(o.isMesh){meshes.push(o);geos.add(o.geometry);if(o.material.map)maps.add(o.material.map)}})
 const bytes=[...maps].reduce((n,m)=>n+4*m.image.width*m.image.height,0)
 const geoBytes=[...geos].reduce((sum,g)=>sum+Object.values(g.attributes).reduce((n,v)=>n+v.array.byteLength,0)+(g.index?.array.byteLength||0),0)
 console.log(title,{meshes:meshes.length,geometries:geos.size,geometryBytes:geoBytes,maps:maps.size,mapBytes:bytes})
 const hashes=[]
 for(const [size,zoom,amount] of [[180,1,0],[180,2.8,1],[130,1.5,.3],[180,1,0]]){
  model.spread?.(amount)
  scene.updateMatrixWorld(true)
  const cam=new T.OrthographicCamera(-21,21,16,-16,.1,650);cam.zoom=zoom;cam.updateProjectionMatrix()
  cam.position.set(75,90,133);cam.lookAt(0,3,0);cam.updateMatrixWorld()
  renderer.setSize(size*1.3125,size);renderer.setQuality(true)
  for(let i=0;i<2;i++){renderer.render(scene,cam);hashes.push(output)}
 }
 console.log(title,hashes.join(' '),allocs,'color buffers cumulative')
 const old=title==='Cedar'?['88e3dce17b9ebbee','93bca98b22431929','5869c0c3dadb9d73']:['b19151cc6fd6902a','032948d77504389e','668fd9e561c1dbda']
 assert.deepEqual(hashes,[...old,old[0]].flatMap(v=>[v,v]))
 assert.equal(allocs,title==='Cedar'?3:5)
 assert.equal(maps.size,title==='Cedar'?2:32)
 assert.equal(geos.size,title==='Cedar'?119:525)
 assert.equal(bytes,title==='Cedar'?1376256:8052080)
 let disposed=0
 for(const res of [...maps,...geos])res.addEventListener('dispose',()=>disposed++)
 G.freeTree(root)
 assert.equal(disposed,maps.size+geos.size)
}

import {fall,gravityScene,finishes} from './dist/lot.js'
import {flight} from './dist/lens.js'
import {styleModel} from './dist/look.js'
import {makeFridge} from './dist/fridge/scene.js'
import {seed,solve} from './dist/fridge/plan.js'
import {saveChanged} from './dist/preferences.js'
import {OrbitControls} from './dist/lib/OrbitControls.js'
const near=(a,b,eps=.000001)=>assert.ok(Math.abs(a-b)<eps,a+' ≠ '+b)
for(const h of [1,2,4,8]){
 const root=new T.Group(),model=start(()=>gravityScene(root,h))
 for(const progress of [0,.03,.5,.8,.99,1,.3,0]){
  model.spread(progress)
  const times=[]
  for(const [i,[,,density]] of finishes.entries()){
   const q=fall(h,progress,density)
   near(q.initial,q.potential+q.kinetic)
   near(q.height,h*.3048-.5*9.81*q.time*q.time)
   near(q.speed,9.81*q.time)
   near(q.mass,32*.3048**2*density)
   const bounds=new T.Box3().setFromObject(root.getObjectByName('Skin '+i))
   near(bounds.min.y*.3048,q.height,.0001)
   times.push(q.time)
  }
  assert.equal(new Set(times).size,1)
 }
 G.freeTree(root)
}
console.log('Gravity geometry, fall time, mass, reversible scrubbing and energy conservation passed.')
{
 const root=new T.Group(),fridge=makeFridge(root,seed,solve(seed,'keep'),'angle')
 const colors=()=>{const result=[];root.traverse(o=>{if(o.isMesh)result.push(o.material.color.getHex())});return result}
 const before=colors()
 styleModel(root,'blueprint');fridge.spread(.2);assert.notDeepEqual(colors(),before)
 styleModel(root,'model');styleModel(root,'studio');fridge.spread(0)
 assert.deepEqual(colors(),before)
 G.freeTree(root)
}
{
 const c=new T.OrthographicCamera(),pivot=new T.Vector3(),to=new T.Vector3(2,5,1)
 const cold=new OrbitControls(c)
 const destination=new T.Vector3(22,44,66)
 flight(c,cold.target,new T.Vector3(1,2,3),destination,1,0).step(1)
 near(c.position.distanceTo(destination),0)
 assert(c.projectionMatrix.elements.every(Number.isFinite))
 c.position.set(0,0,-180)
 const a=flight(c,pivot,to,to.clone().add(new T.Vector3(0,0,180)),4)
 for(let i=0;i<=30;i++){a.step(i/30);near(c.position.distanceTo(pivot),180);if(i===15)near(c.zoom,2)}
 near(c.zoom,4);near(pivot.distanceTo(to),0)
 const ctrl=new OrbitControls(c)
 ctrl.zoomToCursor=true;ctrl.domElement={getBoundingClientRect:()=>({left:5,top:10,width:600,height:400})}
 ctrl._handleMouseDownDolly({clientX:305,clientY:210});near(ctrl._mouse.x,0);near(ctrl._mouse.y,0)
 globalThis.window={scrollX:10,scrollY:80}
 ctrl._getSecondPointerPosition=()=>({x:415,y:290})
 ctrl._dollyStart.set(0,210);ctrl._handleTouchMoveDolly({pageX:215,pageY:290})
 near(ctrl._mouse.x,0);near(ctrl._mouse.y,0)
}
{
 let writes=0,value
 globalThis.localStorage={getItem:()=>value,setItem:(_,v)=>{value=v;writes++}}
 saveChanged('a',{x:1});saveChanged('a',{x:1});saveChanged('a',{x:2});assert.equal(writes,2)
}
console.log('Color restoration, opposite camera shots, pinch after scroll, middle drag and duplicate storage checks passed.')

