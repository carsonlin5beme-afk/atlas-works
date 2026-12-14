import {setupDeck,cue} from '../experience.js'
import {styleModel} from '../look.js'
import {freeTree} from '../geometry.js'
import * as T from '../lib/three.module.min.js'
import {OrbitControls} from '../lib/OrbitControls.js'
import {partGeom} from './parts.js'
import {makeFridge,makePantry} from './scene.js'
import {notes} from './plan.js'
import {CanvasView} from '../software.js'
const V=T.Vector3
export function viewer(select){
 const canvas=document.getElementById('three'),pins=document.getElementById('labels')
 let gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 let ren=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):new CanvasView(canvas)
 ren.setPixelRatio(Math.min(2,devicePixelRatio||1))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-500,500,500,-500,1,20000)
 const orbit=new OrbitControls(cam,canvas);orbit.enablePan=true;orbit.zoomToCursor=true;orbit.minZoom=.54;orbit.maxZoom=3.8;orbit.minPolarAngle=.10;orbit.maxPolarAngle=Math.PI*.74;orbit.rotateSpeed=.72;orbit.zoomSpeed=.8
 scene.add(new T.HemisphereLight(0xfffefa,0xf0f5ff,1.77))
 function sun(x,y,z,f){let m=new T.DirectionalLight(0xfffbef,f);m.position.set(x,y,z);scene.add(m)}
 sun(-4,8,6,1.65);sun(4,4,-1,.6);sun(5,-2,6,.38)
 let root=new T.Group(),units=[],cfg=null,focus='',labels=true,frame=0,prev,available,displayWidth,displayHeight
 const targets=new T.Raycaster()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let amount=0,fly,moving=false
 const deck=setupDeck({fridge:true,apply(style){styleModel(root,style);request()}})
 function spread(value,playing){
  if(!units.spread)return
  amount=value;moving=playing
  units.spread(value);fit()
 }
 function track(id){
  const unit=units.find(u=>u.id===id)
  if(!unit||cfg.part||cfg.view==='door')id=''
  let target=new V(0,0,0),zoom=1
  if(id){
   const b=cfg.l.boxes.find(x=>x.id===id)
   target=unit.unit.position.clone()
   target.y+=root.position.y+(b?.h||110)*.41
   target.z=unit.base+unit.slide
   zoom=Math.max(1.15,Math.min(displayWidth<600&&cfg.view!=='pantry'?3.55:2.5,(cam.right-cam.left)/((b?.w||270)+cfg.l.depth*.44+84),(cam.top-cam.bottom)*.55/((b?.h||100)+cfg.l.depth*.13)))
  }
  fly={from:orbit.target.clone(),target,zoom,initial:cam.zoom,started:performance.now()}
  request()
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function draw(){
  frame=0
  if(!cfg)return
  if(fly){
   const v=reduced.matches?1:Math.min(1,(performance.now()-fly.started)/(fly.duration||580))
   const e=v*v*(3-2*v)
   cam.position.sub(orbit.target);orbit.target.lerpVectors(fly.from,fly.target,e);cam.position.add(orbit.target)
   cam.zoom=fly.initial*Math.pow(fly.zoom/fly.initial,e);cam.updateProjectionMatrix()
   if(v>=1){fly=null;orbit.update()}else request()
  }
  for(let u of units){
   let delta=u.base+(focus===u.id?u.slide:0)-u.unit.position.z
   if(reduced.matches||Math.abs(delta)<.6)u.unit.position.z+=delta
   else{u.unit.position.z+=delta*(gl?.27:.55);request()}
  }
  if(!gl)scene.updateMatrixWorld();cam.updateMatrixWorld()
  if(!gl)ren.setQuality(!moving&&!fly&&!prev)
  ren.render(scene,cam)
  const busy=[]
  for(let u of [...units].sort((a,b)=>(b.id===focus)-(a.id===focus))){
   let t=u.unit.localToWorld(u.pin.clone()).project(cam),x=(t.x+1)*displayWidth/2,y=(1-t.y)*displayHeight/2
   let el=u.el
   el.classList.toggle('sel',focus===u.id)
   const w=u.labelWidth||70
   const overlaps=busy.some(p=>Math.abs(p.x-x)<(p.w+w)/2+3&&Math.abs(p.y-y)<26)
   let hide=!labels||focus&&focus!==u.id||t.z>1||x<10||x>displayWidth-10||y<46||y>displayHeight-30||overlaps
   el.style.visibility=hide?'hidden':'visible'
   if(!hide){el.style.left=x+'px';el.style.top=y+'px';busy.push({x,y,w})}
  }
 }
 function fit(){
  if(!cfg)return
  const {l,view,part}=cfg
  displayWidth=canvas.clientWidth;displayHeight=canvas.clientHeight
  if(!displayWidth||!displayHeight)return
  if(ren.__w!==displayWidth||ren.__h!==displayHeight){ren.setSize(displayWidth,displayHeight,false);ren.__w=displayWidth;ren.__h=displayHeight}
  const h=l.height,w=l.W,d=l.depth,ex=amount,door=view==='door',top=displayWidth<600?51:70,bot=focus?(displayWidth<600?(cfg.l.foodZone?88:112):117):(displayWidth<600?63:81)
  const extentY=view==='pantry'?h+100+d*.36:part?available*1.04:((door?h+68:h+116)+410*ex+(view==='front'||door?0:d*.11))
  const extentX=part?available*1.24:door?cfg.v.doors+150:w*(1.05+.42*ex)+85+(view==='front'?0:d*.32)
  let scale=Math.max(extentY/Math.max(140,displayHeight-top-bot),extentX/Math.max(200,displayWidth-(displayWidth<560?42:78)))
  let shift=(top-bot)*scale*.5
  cam.left=-displayWidth*scale/2;cam.right=-cam.left;cam.top=displayHeight*scale/2+shift;cam.bottom=-displayHeight*scale/2+shift;cam.updateProjectionMatrix();request()
 }
 function look(view){
  fly=null
  let a=view==='pantry'?[.33,.33,1]:cfg.part?[.62,.81,1]:view==='door'?[.13,.07,1]:view==='front'?[0,0,1]:view==='open'?[.6,.31,1]:[.315,.105,1]
  cam.position.set(...a).normalize().multiplyScalar(3700);cam.zoom=1;orbit.target.set(0,0,0);cam.lookAt(0,0,0);orbit.update();fit()
 }
 function render(v,l,view,part,reset=false){
  fly=null;amount=view==='open'?1:0;moving=false
  let old=cfg;cfg={v,l,view,part}
  freeTree(root)
  root=new T.Group();scene.add(root);pins.replaceChildren();units=[]
  if(!part){
   root.position.y=-l.height/2
   units=view==='pantry'?makePantry(root,l):makeFridge(root,v,l,view)
   for(let u of units){
    const el=document.createElement('button');el.className='pin';el.textContent=l.foodZone===u.id?l.foodName:notes[u.id][0];el.ariaLabel='Inspect '+el.textContent;el.classList.toggle('problem',l.issues.some(x=>x.id===u.id));el.onclick=()=>select(u.id);u.el=el;pins.append(el)
   }
  }else{
   let geometry=partGeom(v,part);geometry.center();geometry.rotateX(-Math.PI/2)
   const obj=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x4f9183,roughness:.6}));root.add(obj)
   let lines=new T.LineSegments(new T.EdgesGeometry(geometry,26),new T.LineBasicMaterial({color:0x1e584f,transparent:true,opacity:.8}));obj.add(lines)
   available=part==='foot'?58:l.collar*1.08
  }
  styleModel(root,deck.style())
  for(const u of units)u.labelWidth=u.el.offsetWidth
  if(!old||view!==old.view||old.part!==part||reset)look(view);else fit()
  request()
 }
 const resize=new ResizeObserver(fit);resize.observe(canvas.parentElement)
 orbit.addEventListener('change',request)
 orbit.addEventListener('start',()=>{fly=null})
 orbit.addEventListener('end',request)
 document.fonts?.ready.then(()=>{for(const u of units)u.labelWidth=u.el.offsetWidth;request()})
 let moved=false
 canvas.addEventListener('pointerdown',e=>{moved=!!prev||!e.isPrimary||e.button!==0;prev={x:e.clientX,y:e.clientY}})
 canvas.addEventListener('pointermove',e=>{if(prev&&Math.hypot(e.clientX-prev.x,e.clientY-prev.y)>5)moved=true})
 canvas.addEventListener('pointercancel',()=>prev=undefined)
 canvas.addEventListener('pointerup',e=>{
  const down=prev;prev=undefined
  if(!down||moved||!cfg||cfg.part||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)return
  const rect=canvas.getBoundingClientRect()
  targets.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},cam)
  const hits=targets.intersectObjects(units.map(u=>u.unit),true).filter(x=>!x.object.userData.shade)
  const hit=units.find(u=>{let m=hits[0]?.object;while(m){if(m===u.unit)return true;m=m.parent}})
  if(hit||focus)cue()
  select(hit?.id||'')
 })
 canvas.addEventListener('keydown',e=>{if(e.key==='Escape')select('');if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.2:.8);if(e.key==='ArrowLeft'||e.key==='ArrowRight'){cam.position.applyAxisAngle(new V(0,1,0),e.key==='ArrowLeft'?-.12:.12);orbit.update();e.preventDefault()}})
 function zoom(x){
  const zoom=T.MathUtils.clamp((fly?.zoom??cam.zoom)*x,.54,3.8)
  fly={from:orbit.target.clone(),target:orbit.target.clone(),zoom,initial:cam.zoom,started:performance.now(),duration:255}
  request()
 }
 document.getElementById('loading').hidden=true
 return {render,spread,zoom,reset:()=>look(cfg.view),focus:id=>{moving=false;const old=focus;focus=id;fit();if(old||id)track(id)},labels:show=>{labels=show;request()}}
}
