import * as T from './lib/three.module.min.js'
import {withResources} from './geometry.js'
import {machineView} from './works-scene.js'
import {defaults} from './works-data.js'
import {styleModel} from './look.js'
import {CanvasView} from './software.js'
const root=new T.Group(),scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,4,-4,.1,650)
const machine=withResources(()=>machineView(root,defaults(),'large'))
const looks=['studio','blueprint','model'],align=[[.61,.45,1],[0,0,1],[1,0,0],[0,1,.001]]
const frames=Array.from(document.querySelectorAll('canvas'),el=>el.getContext('2d'))
const surface=document.createElement('canvas'),renderer=new CanvasView(surface)
renderer.setPixelRatio(1);renderer.setSize(276,220);renderer.setQuality(true)
scene.add(root)
const range=document.querySelector('#distance'),out=document.querySelector('output')
let frame=0
function draw(){
 frame=0
 machine.spread(+range.value/100)
 scene.updateMatrixWorld()
 for(let i=0;i<3;i++){
  styleModel(root,looks[i])
  renderer.render(scene,cam)
  frames[i].clearRect(0,0,552,440);frames[i].drawImage(surface,0,0)
 }
}
function request(){if(!frame)frame=requestAnimationFrame(draw)}
function angle(n){
 const arm=new T.Vector3(...align[n]).normalize().multiplyScalar(180)
 cam.position.copy(arm);cam.lookAt(0,0,0);cam.updateMatrixWorld()
 const space=new T.Box3()
 for(const f of [0,.5,1]){
  machine.spread(f);root.updateMatrixWorld(true)
  root.traverseVisible(m=>{
   if(!m.isMesh||m.userData.shade)return
   const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox()
   space.union(g.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld)))
  })
 }
 const center=space.getCenter(new T.Vector3()),size=space.getSize(new T.Vector3())
 const half=Math.max(size.y/2,size.x*220/552)*1.1
 cam.top=center.y+half;cam.bottom=center.y-half
 cam.left=center.x-half*276/220;cam.right=center.x+half*276/220
 cam.updateProjectionMatrix();request()
}
const buttons=document.querySelectorAll('[data-angle]')
buttons.forEach(btn=>btn.onclick=()=>{
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
 angle(+btn.dataset.angle)
})
range.oninput=()=>{out.textContent=range.value+'%';request()}
angle(0)
