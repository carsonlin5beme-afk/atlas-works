import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from './dist/lib/three.module.min.js'
import {lotScene,gravityScene,initialLot} from './dist/lot.js'
import {vacuum} from './dist/vacuum.js'
import {initial} from './dist/data.js'
registerHooks({load(url,context,next){
 if(url.endsWith('/experience.js'))return {format:'module',shortCircuit:true,source:'export const cue=()=>{}; export function setupDeck(opts){globalThis.deck=opts;return {orbit(){},scene(){},style(){return "studio"}}}'}
 if(url.endsWith('/software.js'))return {format:'module',shortCircuit:true,source:'export class CanvasView{setSize(){}setPixelRatio(){}setQuality(){}render(scene,cam){globalThis.scene=scene;globalThis.cam=cam}}'}
 return next(url,context)
}})
const {viewer}=await import('./dist/viewer.js')
const ctx=new Proxy({},{get:()=>()=>ctx}), bench={clientWidth:980,clientHeight:700}
const el=()=>({classList:{toggle(){}},append(){},replaceChildren(){},setAttribute(){},dataset:{},style:{},getContext:key=>key==='webgl2'?null:ctx,getRootNode:()=>document,addEventListener(){},removeEventListener(){},parentElement:bench})
globalThis.document={body:el(),hidden:false,querySelector:q=>q==='dialog[open]'?null:el(),createElement:el,createDocumentFragment:el,addEventListener(){},removeEventListener(){}}
globalThis.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}})
globalThis.ResizeObserver=class{constructor(fn){globalThis.resize=fn}observe(){}}
globalThis.devicePixelRatio=1
let next=1,frames=new Map()
globalThis.requestAnimationFrame=fn=>{frames.set(next,fn);return next++}
const draw=()=>{while(frames.size){const queue=frames;frames=new Map();queue.forEach(fn=>fn(performance.now()+1000))}}
const v=viewer(()=>{})
for(const [name,mode,sceneFn] of [['Panel','lab',o=>lotScene(o,initialLot(),'panel')],['Vacuum','vacuum',o=>vacuum(o,initial,1,false)],['Gravity (8 ft)','lab',o=>gravityScene(o,8)]]){
 v.build(mode,'iso',{buildScene:sceneFn},'',false);draw()
 const get=()=>new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements
 const old=get()
 deck.bookmark(false)
 deck.camera(3);draw()
 deck.bookmark(true);draw()
 const err=Math.max(...get().map((x,i)=>Math.abs(x-old[i])))
 console.log(name,'default to Top to Recall projection error',err)
 assert(err<1e-8)
}
for(const feet of [1,8,1,4,2,8]){
 v.build('lab','iso',{retain:false,buildScene:root=>gravityScene(root,feet)},'',false);draw()
 let max=0
 for(let i=0;i<3;i++){
 const body=scene.getObjectByName('Skin '+i),box=new T.Box3().setFromObject(body);for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const p=new T.Vector3(x,y,z).project(cam);max=Math.max(max,Math.abs(p.x),Math.abs(p.y))}
 }
 console.log('height',feet,'max NDC',max);assert(max<1)
}
import {equipment,defaults} from './dist/works-data.js'
import {machineView} from './dist/works-scene.js'
// Report the largest screen-space overshoot for each station. A camera
// preset must show the whole assembly at every sampled position.
const label=['3/4','Front','Side','Top']
const projected=new T.Vector3(),vp=new T.Matrix4(),mvp=new T.Matrix4()
for(const [id,large] of [...Object.keys(equipment).map(id=>[id,'big']),['large','meter']]){
 let worst=0,summary=[]
 for(const [width,height] of [[980,700],[380,345],[1200,540]]){
  bench.clientWidth=width;bench.clientHeight=height
  const p={...defaults(),large}
  v.build('lab','iso',{buildScene:o=>machineView(o,p,id)},'',false);draw()
  for(let angle=0;angle<4;angle++){
   deck.camera(angle);draw()
   for(const f of [0,.5,1]){
    v.spread(f);draw()
    vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    let max=0,culled=0,n=0
    scene.traverseVisible(o=>{
     if(!o.isMesh||o.userData.shade)return
     mvp.multiplyMatrices(vp,o.matrixWorld)
     const attr=o.geometry.attributes.position
     let whollyClipped=true
     for(let i=0;i<attr.count;i++){
      projected.fromBufferAttribute(attr,i).applyMatrix4(mvp)
      const bound=Math.max(Math.abs(projected.x),Math.abs(projected.y))
      if(bound<=1)whollyClipped=false
      max=Math.max(max,bound)
     }
     if(whollyClipped)culled++
     n++
    })
    assert(Number.isFinite(max)&&max>0)
    worst=Math.max(max,worst)
    if(!summary[angle]||max>summary[angle].bound)summary[angle]={bound:max,details:label[angle]+' '+max.toFixed(2)+' ('+width+'px at '+f+', '+culled+'/'+n+' meshes offscreen)'}
   }
  }
 }
 assert(worst<=1.001,id+' clips')
 console.log(id+(id==='large'?'-'+large:''),worst.toFixed(2),summary.filter(a=>a.bound>1.001).map(a=>a.details).join(', '))
}

