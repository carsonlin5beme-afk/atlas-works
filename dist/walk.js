import * as T from "./lib/three.module.min.js"
import {vec} from "./geometry.js"
import {sceneLayer} from "./shop-scene.js"
import {OrbitControls} from "./lib/OrbitControls.js"
import {CanvasView} from "./software.js"
import {directions,openPoint,special,clamp} from "./shop-data.js"
const half=Math.PI/2

export function createView(canvas,onPick,overlay){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):new CanvasView(canvas)
 const scene=new T.Scene(),iso=new T.OrthographicCamera(-20,20,20,-20,.05,350),eye=new T.PerspectiveCamera(72,1,.055,150)
 const control=new OrbitControls(iso,canvas)
 control.zoomToCursor=true;control.minZoom=.44;control.maxZoom=12;control.maxPolarAngle=Math.PI*.495
 const sun=new T.DirectionalLight('#fff5de',1.78),rim=new T.DirectionalLight('#e0f1ff',1.35)
 scene.add(sun,sun.target,rim,new T.HemisphereLight(0xf4faff,0xe4e4ec,1.83))
 if(gl){
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00022;sun.shadow.normalBias=.024
 }
 const taskLight=new T.PointLight('#ffcf91',0,28,1.65);scene.add(taskLight)
 const layer=sceneLayer(scene),ray=new T.Raycaster(),at=vec(),pt=new T.Vector2(),q=vec(),hits=[]
 const keys=new Set(),downKeys={w:'forward',a:'left',s:'back',d:'right',ArrowUp:'forward',ArrowDown:'back',ArrowLeft:'turnL',ArrowRight:'turnR'}
 const showMotion=!matchMedia('(prefers-reduced-motion:reduce)').matches
 let w=0,h=0,mode,sel,S,P,A,face,tab,bin,room,walk,yaw=0,pitch=-.14,down,frame=0,settle,tick=0,previous=0,look='studio',ft,zoomTime=0,flight=null,angle=0
 const project=(x,y,z)=>{q.set(x,y,z).project(iso);return [(q.x+1)*w/2,(1-q.y)*h/2]}
 function request(){
  if(mode==='plan'||!mode||document.hidden)return
  if(!frame)frame=requestAnimationFrame(render)
 }
 function draw(hq){
  if(!w||!h||mode==='plan')return
  const isEye=mode==='walk',cam=isEye?eye:iso
  if(isEye&&walk){
   eye.position.set(walk[0],S.eye/12,walk[1])
   eye.rotation.set(pitch,yaw,0,'YXZ')
  }
  cam.updateMatrixWorld()
  layer.walls(cam,isEye,S)
  if(!gl){scene.updateMatrixWorld();renderer.setQuality(hq)}
  renderer.render(scene,cam)
  overlay({w,h,walk,yaw,project,ft:w*iso.zoom/(iso.right-iso.left),mode,angle:control.getAzimuthalAngle()})
 }
 function render(now){
  frame=0
  if(document.hidden||mode==='plan')return
  if(flight){
   const t=clamp((now-flight.at)/450,0,1),f=t*t*(3-2*t)
   iso.zoom=flight.z+(flight.goal-flight.z)*f
   control.target.lerpVectors(flight.src,flight.dest,f)
   iso.position.copy(control.target).add(flight.dir)
   iso.updateProjectionMatrix();control.update()
   if(t===1)flight=null
   else request()
  }
  clearTimeout(settle)
  draw(false)
  if(!gl)settle=setTimeout(()=>{if(!document.hidden)draw(true)},145)
 }
 function frameSize(){
  if(!w||!h||!S)return
  const theta=[.49,.001,Math.PI/2,.001][angle],el=[.68,.19,.19,1.56][angle],u=Math.abs(Math.sin(theta)),v=Math.abs(Math.cos(theta))
  const size=Math.max(((S.w*v+S.d*u)+.67)*h/w,(S.w*u+S.d*v)*Math.sin(el)+8.2*Math.cos(el))*(w<500?1.06:1.095)
  iso.left=-(iso.right=size*w/h/2);iso.bottom=-(iso.top=size/2)
  iso.updateProjectionMatrix();eye.aspect=w/h
  eye.fov=clamp(73/Math.min(1.13,w/h),63,92);eye.updateProjectionMatrix()
 }
 function reset(i=0){
  angle=i;flight=null
  const theta=[.49,.001,Math.PI/2,.001][angle],el=[.68,.19,.19,1.56][angle]
  control.target.set(S.w/2,3.8,S.d/2)
  iso.position.setFromSphericalCoords(94,half-el,theta).add(control.target)
  iso.zoom=1;frameSize();control.update();request()
 }
 function focus(id=sel){
  if(mode!=='iso')return
  const r=A.l.byId[special(id)?'cell':id];if(!r)return
  const size=Math.max(r.w,r.d,r.h,4),dest=vec(r.x,r.h*.44,r.z),goal=clamp((iso.top-iso.bottom)*Math.min(1,w/h)/(size*1.78),1.05,6)
  flight={at:performance.now()-(showMotion?0:600),z:iso.zoom,goal,src:control.target.clone(),dest,dir:iso.position.clone().sub(control.target)}
  request()
 }
 function size(){
  const x=canvas.clientWidth,y=canvas.clientHeight
  if(!x||!y||x===w&&y===h)return
  w=x;h=y
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
  renderer.setSize(w,h,false);frameSize();request()
 }
 function refresh(){
  layer.refresh(S,P,A,sel,mode,tab,bin,walk)
  scene.userData.ambience=S.mood
  taskLight.position.set(S.w*.41,7.37,S.d*.28)
  taskLight.intensity=S.mood==='day'?6:S.mood==='dusk'?18:25
  sun.color.set(S.mood==='day'?'#fff1dd':S.mood==='dusk'?'#ffd398':'#e6b97f')
  sun.intensity=S.mood==='night'?.7:1.72
  rim.intensity=S.mood==='night'?.42:1.26
  if(gl){
   const d=Math.max(S.w,S.d)*.78
   sun.position.set(S.w/2+12,31,S.d/2+15);sun.target.position.set(S.w/2,0,S.d/2)
   rim.position.set(S.w/2-10,13,S.d/2-9)
   Object.assign(sun.shadow.camera,{near:.5,far:100,left:-d,right:d,bottom:-d,top:d})
   sun.shadow.camera.updateProjectionMatrix()
   renderer.shadowMap.needsUpdate=true
  }else {sun.position.set(8,18,10);rim.position.set(-6,8,-9)}
  request()
 }
 function jump(id){
  if(!A.g.ok[id])return false
  const r=A.l.byId[id],pt=A.g.stops[id]
  walk=[...pt]
  if(!r){yaw=0;pitch=-.15}
  else {
   let [u,v]=directions[r.t]
   // Back up along the normal while free to frame the complete station.
   for(let n=0;n<11;n++){
    if(!openPoint(S,A.l.bodies,walk[0]+u*.25,walk[1]+v*.25))break
    walk[0]+=u*.25;walk[1]+=v*.25
   }
   yaw=Math.atan2(walk[0]-r.x,walk[1]-r.z)
   pitch=clamp(Math.atan2(r.h*.51-S.eye/12,Math.hypot(r.x-walk[0],r.z-walk[1])),-1,1)
  }
  request();return true
 }
 function set(s,p,a,id,m,t,b){
  const changed=room!==s.w+','+s.d,enter=m==='walk'&&mode!=='walk'
  S=s;P=p;A=a;sel=id;tab=t;bin=b
  if(m!==mode){stop();flight=null}
  mode=m;control.enabled=mode==='iso'
  if(enter||!walk||changed||!openPoint(s,a.l.bodies,...walk)){
   walk=null;jump('entry')
   if(!walk)for(const k of Object.keys(a.g.ok))if(jump(k))break
  }
  if(mode==='plan')return
  room=s.w+','+s.d
  size();if(changed)reset()
  refresh()
 }
 function move(time){
  tick=0
  if(mode!=='walk'||!walk||!keys.size||document.hidden)return
  const dt=Math.min(.072,Math.max(0,(time-previous)*.001))
  previous=time
  yaw+=1.65*dt*(+keys.has('turnL')-keys.has('turnR'))
  const f=+keys.has('forward')-keys.has('back'),r=+keys.has('right')-keys.has('left'),step=3.85*dt/Math.max(1,Math.hypot(f,r))
  const x=walk[0]+step*(-Math.sin(yaw)*f+Math.cos(yaw)*r),z=walk[1]+step*(-Math.cos(yaw)*f-Math.sin(yaw)*r)
  if(openPoint(S,A.l.bodies,x,walk[1]))walk[0]=x
  if(openPoint(S,A.l.bodies,walk[0],z))walk[1]=z
  request();tick=requestAnimationFrame(move)
 }
 function start(k){
  keys.add(k)
  if(!tick){previous=performance.now()-36;move(performance.now())}
 }
 function stop(){keys.clear();cancelAnimationFrame(tick);tick=0;down=null}
 const arrows=document.querySelector('#pad')
 arrows.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-step]');if(!b)return
  b.setPointerCapture(e.pointerId);start(b.dataset.step);e.preventDefault()
 })
 arrows.addEventListener('lostpointercapture',e=>keys.delete(e.target.dataset.step))
 arrows.addEventListener('click',e=>{
  const k=e.target.closest('[data-step]')?.dataset.step
  if(k&&!e.detail){start(k);setTimeout(()=>keys.delete(k),150)}
 })
 addEventListener('keydown',e=>{
  if(mode!=='walk'||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,select,textarea')||document.querySelector('dialog[open]'))return
  const k=downKeys[e.key];if(k){e.preventDefault();start(k)}
 })
 addEventListener('keyup',e=>keys.delete(downKeys[e.key]))
 addEventListener('blur',stop)
 document.addEventListener('visibilitychange',()=>{stop();if(!document.hidden)request()})
 control.addEventListener('change',request)
 control.addEventListener('start',()=>flight=null)
 canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){down=null;return}
  down=[e.clientX,e.clientY,yaw,pitch]
  if(mode==='walk')canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
  if(!down||mode!=='walk')return
  yaw=down[2]-(e.clientX-down[0])*.005
  pitch=clamp(down[3]-(e.clientY-down[1])*.005,-1.48,1.48)
  request()
 })
 canvas.addEventListener('pointercancel',()=>down=null)
 canvas.addEventListener('pointerup',e=>{
  const drag=down;down=null
  if(!drag||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>5||e.button!==0)return
  const rec=canvas.getBoundingClientRect()
  pt.set((e.clientX-rec.left)*2/w-1,1-(e.clientY-rec.top)*2/h)
  ray.setFromCamera(pt,mode==='walk'?eye:iso)
  hits.length=0
  for(const [k,u] of layer.units)if(!(mode==='walk'&&special(k))&&(k==='stock'||ray.ray.intersectsBox(u.bound)))ray.intersectObjects(u.meshes,false,hits)
  if(mode==='walk'&&P.steel)ray.intersectObject(layer.art(),true,hits)
  if(hits.length){
   const item=hits[0].object.userData
   onPick(item.unit,item.bin)
  }
 })
 new ResizeObserver(size).observe(canvas)
 return {set,reset,jump,focus,stop,request,
  style(name){layer.style(name);request()},
  zoom(f){flight=null;iso.zoom=clamp(iso.zoom*f,.44,12);iso.updateProjectionMatrix();request()}}
}
