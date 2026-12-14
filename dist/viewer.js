import {flight} from './lens.js'
import {setupDeck,cue} from './experience.js'
import {styleModel} from './look.js'
import * as T from './lib/three.module.min.js'
import {OrbitControls} from './lib/OrbitControls.js'
import {vec,freeTree,withResources} from './geometry.js'
import {CanvasView} from './software.js'
function studioLight(){
 const w=256,h=128,px=new Uint8Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(x+w*y),v=y/h,u=x/w
  const softbox=v>.5&&v<.82&&((u>.08&&u<.18)||(u>.4&&u<.46)||(u>.69&&u<.89))
  const n=softbox||v>.91?247:v<.35?81:41+85*v
  px.set([n*.971,n,n*1.014,255],i)
 }
 const t=new T.DataTexture(px,w,h)
 t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true
 return t
}
const titles={prusa:'Print bench',large:'Large format',mill:'CNC mill',lathe:'Lathe',cad:'Design',stock:'Storage',bench:'Assembly',head:'Powerhead',fan:'Impeller',filter:'Filter',rest:'Hose rest',shell:'Bucket',base:'Rolling base',hose:'Hose'}
export function viewer(select,onPull=null,{factory,printVolume,vacuum,cradle}={}){
 const canvas=document.querySelector('#render'),labels=document.querySelector('#labels'),dims=document.querySelector('#dims'),stage=canvas.parentElement
 let gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'}),tiny=!gl
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):new CanvasView(canvas)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-14,14,14,-14,.1,650)
 const control=new OrbitControls(cam,canvas)
 const sun=new T.DirectionalLight('#fff7ed',1.72)
 sun.position.set(8,18,10)
 if(!tiny){
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{near:.5,far:60,left:-17,right:17,top:17,bottom:-17});sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00025;sun.shadow.normalBias=.014;sun.shadow.radius=3.5
 }
 let rim=new T.DirectionalLight('#e0f1ff',1.28);rim.position.set(-6,8,-9)
 let fill=new T.DirectionalLight('#ebf5fe',.45);fill.position.set(-9,4,5)
 scene.add(sun,new T.HemisphereLight(0xf4faff,0xdbdfe9,1.52),rim,fill)
 const ray=new T.Raycaster(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let dragging=false,model,root,mode,view,point='',w=0,h=0,frame=0,learn=false,show=true,busy=0,fly=null,down,baseSize,previous
 let env,tracking=false
 let turn=false,turnAt=0,bookmark=null,custom=false,customDir=null,lastSVG='',hover=0,hoverEvent,enter=null,lastRatio
 control.zoomToCursor=true;control.enablePan=true;control.panSpeed=.72;
 const deck=setupDeck({
  apply(style){if(root){styleModel(root,style);request()}},
  camera(i){
   const level=mode==='factory'?.032:0
   const dir=[null,vec(0,level,1),vec(1,level,0),vec(0,1,.001)][i]
   home(true,dir)
  },
  rotate(){setTurn(!turn)},
  bookmark(recall){
   if(!recall)bookmark={pos:cam.position.clone(),target:control.target.clone(),zoom:cam.zoom,baseSize,dir:customDir?.clone(),aspect:w/h}
   else if(bookmark){
    setTurn(false);custom=true;customDir=bookmark.dir
    const before=baseSize
    defaults(customDir)
    cam.zoom*=baseSize/before
    const zoom=bookmark.zoom*baseSize/bookmark.baseSize*Math.min(1,(w/h)/bookmark.aspect)
    travel(bookmark.target,bookmark.pos,zoom,590)
   }
  }
 })
 function setTurn(next){
  turn=next&&!reduced.matches&&view!=='flat';turnAt=0;deck.orbit(turn)
  if(turn){custom=true;fly=null}
  request()
 }
 function travel(target,position,zoom,duration=620){
  fly=flight(cam,control.target,target,position,zoom,duration)
  if(reduced.matches||duration===0){fly.step(1);fly=null;control.update()}
  request()
 }
 reduced.addEventListener('change',()=>{
  if(reduced.matches){setTurn(false);if(fly){fly.step(1);fly=null;control.update()}}
  deck.scene(view==='flat',true)
 })
 control.rotateSpeed=.8;control.zoomSpeed=.86;control.minZoom=.46;control.maxZoom=45
 function request(){if(!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
 function draw(t){
  frame=0;if(!model||!w||!h)return
  if(fly){
   const d=(t-fly.start)/fly.duration
   fly.step(d)
   if(d>=1){fly=null;control.update()}else request()
  }
  if(turn&&!document.querySelector('dialog[open]')){
   const dt=turnAt?Math.max(0,Math.min(140,t-turnAt)):0
   turnAt=t
   cam.position.sub(control.target).applyAxisAngle(cam.up,dt*.00022).add(control.target)
   cam.lookAt(control.target);request()
  }
  if(enter){
   const f=reduced.matches?1:Math.max(0,Math.min(1,(t-enter.start)/390))
   enter.node.position.y=enter.home+1.25*(1-f)**2*(1+2*f)
   if(f===1)enter=null
   else request()
  }
  let direction=cam.position.clone().sub(control.target)
  if(model.flags?.length){
   const right=direction.z>0,left=direction.x>0
   if(!tiny&&(model.flags[0].visible!==right||model.flags[1].visible!==left))renderer.shadowMap.needsUpdate=true
   model.flags[0].visible=right;model.flags[1].visible=left
  }
  cam.updateMatrixWorld()
  document.body.classList.toggle('zoomed',cam.zoom>1.09)
  if(model.tick&&!document.hidden&&!reduced.matches&&!document.querySelector('dialog[open]')){
   model.tick(t)
   if(tiny){if(!busy)busy=setTimeout(()=>{busy=0;request()},103)}else request()
  }
  if(model.guides&&model.detail)model.guides.visible=cam.zoom<1.45
  if(tiny)scene.updateMatrixWorld()
  if(tiny)renderer.setQuality(!fly&&!turn&&!enter&&!model.tick&&!dragging)
  renderer.render(scene,cam);updateLabels()
 }
 function pointAt(p){const a=p.clone().project(cam);return [(1+a.x)*w/2,(1-a.y)*h/2]}
 function updateLabels(){
  let occupied=[],small=w<610,svg=''
  const noLabels=!show||learn
  let showText=w>595||view==='flat'||(mode==='vacuum'&&view==='explode'&&w>330)
  for(let n of model.nodes){
   let el=n.el
   if(noLabels||!n.obj.visible||n.hidePin||point&&point!==n.id){if(!el.hidden)el.hidden=true;continue}
   let [x,y]=pointAt(n.tag)
   if((mode==='vacuum'||model.rig)&&point){if(!el.hidden)el.hidden=true;continue}
   const right=model.rig?x>w*.5:mode==='vacuum'?!['base','hose'].includes(n.id):x>w*.57,dx=view==='flat'?0:(right?1:-1)*(mode==='factory'?14:Math.min(133,w*.245)),dy=view==='flat'?0:(mode==='factory'?-26:n.id==='rest'?-15:n.id==='base'?-5:n.id==='head'?-24:-12)
   let label=showText||point,ww=label?el.dataset.width*1:16,hh=label?27:18
   if((x<6||x>w-6||y<5||y>h-4)){if(!el.hidden)el.hidden=true;continue}
   let X=Math.max(ww/2+5,Math.min(w-ww/2-5,x+(label?dx:0))),Y=Math.max(hh/2+6,Math.min(h-hh/2-5,y+(label?dy:0)))
   if(model.rig&&label)X=right?w-ww/2-13:ww/2+13
   if(occupied.some(o=>Math.abs(X-o.x)<(o.width+ww)/2+5&&Math.abs(Y-o.y)<hh+4)){
    if(label&&view!=='flat'){Y+=Y<63?31:-32}
    if(model.rig&&label){
     // Keep labels outside the exploded silhouettes. Search adjacent free rows.
     const origin=Y
     for(let j=1;j<=12;j++){
      const candidate=origin+(j%2?1:-1)*Math.ceil(j/2)*32
      if(candidate>hh/2+5&&candidate<h-hh/2-5&&!occupied.some(o=>Math.abs(X-o.x)<(o.width+ww)/2+5&&Math.abs(candidate-o.y)<hh+4)){Y=candidate;break}
     }
    }
    if(Y<hh/2||occupied.some(o=>Math.abs(X-o.x)<(o.width+ww)/2+3&&Math.abs(Y-o.y)<hh+2)){if(!el.hidden)el.hidden=true;continue}
   }
   occupied.push({x:X,y:Y,width:ww})
   if(el.hidden)el.hidden=false
   if(n.px!==X){el.style.left=X+'px';n.px=X}
   if(n.py!==Y){el.style.top=Y+'px';n.py=Y}
   el.classList.toggle('pinpoint',!label);el.classList.toggle('selected',!!point)
   if(label&&view!=='flat'&&(mode==='factory'||dy!==0)){
    svg+='<line class="pointer" x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'"/><circle cx="'+x+'" cy="'+y+'" r="3.25" class="anchor"/>'
   }
  }
  if(model.guides?.visible!==false&&!point&&(!learn||mode==='part'||mode==='fit')&&show)for(let [a,b,title] of model.dims){
   const [x,y]=pointAt(vec(...a)),[u,v]=pointAt(vec(...b))
   const l=Math.hypot(x-u,y-v),angle=Math.atan2(v-y,u-x)*180/Math.PI
   if(l<45)continue
   svg+='<g transform="translate('+((x+u)/2)+' '+((y+v)/2)+') rotate('+(Math.abs(angle)>90?180+angle:angle)+')"><path d="M'+(-l/2)+' -4v8m0 -4h'+l+'m0 -4v8"/><rect x="'+(-title.length*3.85-5)+'" y="-10" width="'+(title.length*7.7+10)+'" height="19" rx="3"/><text text-anchor="middle" y="4">'+title+'</text></g>'
  }
  if(svg!==lastSVG){dims.innerHTML=svg;lastSVG=svg}
 }
 function defaults(override=null){
  let pts=[],dir=(override||model.dir).clone().normalize(),target=model.target.clone(),flat=view==='flat'
  if(model.room){
   const [W,D]=model.room
   for(let x of [-1,1])for(let z of [-1,1]){
    pts.push(vec(x*W/2,-.4,z*D/2))
    if((override||z==-1||x==-1)&&!flat)pts.push(vec(x*W/2,7.36,z*D/2))
   }
   for(let [a,b] of model.dims)pts.push(vec(...a),vec(...b))
  }else {
   const [a,b]=model.bounds
   for(let x of [a[0],b[0]])for(let y of [a[1],b[1]])for(let z of [a[2],b[2]])pts.push(vec(x,y,z))
  }
  const right=vec(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right)
  const ext=v=>{let rr=pts.map(p=>p.clone().sub(target).dot(v));return [.5*(Math.min(...rr)+Math.max(...rr)),Math.max(...rr)-Math.min(...rr)]}
  const [cx,bw]=ext(right),[cy,bh]=ext(up)
  const factor=mode==='lab'?(model.framing||1.035):mode==='part'?1.08:mode==='vacuum'?(w>560?1.02:1.04):(w<590?1.075:1.117)
  const safe=mode==='lab'?h*.975:Math.max(h*.67,h-(w<590?96:122))
  baseSize=Math.max(bh*h/safe,bw*h/w)*factor
  target.addScaledVector(right,cx).addScaledVector(up,cy+.009*baseSize)
  cam.left=-baseSize*w/h/2;cam.right=-cam.left;cam.top=baseSize/2;cam.bottom=-cam.top
  return {dir,target}
 }
 function home(animate=false,override=null){
  if(!model||!h)return
  setTurn(false);tracking=false;custom=false;customDir=override
  const oldSize=baseSize
  let {dir,target}=defaults(override),zoom=1
  const item=model.nodes.find(n=>n.id===point)
  if(item){
   const landscape=w/h
   if(view!=='flat'){
    dir=(mode==='factory'?(point==='cad'||point==='stock'?vec(1,.51,.59):vec(.36,.46,1)):vec(.46,.347,1)).normalize()
    if(point==='stock'&&model.room?.[1]===12)dir.x=-1
    if(point==='hose')dir=vec(.47,.25,1).normalize()
    if(item.dir)dir=item.dir.clone().normalize()
    if(override)dir=override.clone().normalize()
    target=item.center.clone()
    const needed=item.span?item.span:mode==='factory'?(point==='bench'?7.5:point==='prusa'?7.35:8.5):(point==='shell'||point==='hose'?5.8:point==='base'?4.4:point==='rest'?2.79:3.96)
    zoom=Math.max(.94,Math.min(model.rig?18:4.35,baseSize/Math.max(needed*1.12,needed*1.16/landscape)))
   }
  }
  cam.far=['lab','fit'].includes(mode)?20000:650
  let end=dir.normalize().multiplyScalar(['lab','fit'].includes(mode)?10000:180).add(target)
  fly=null
  document.body.classList.toggle('focusView',!!item&&view!=='flat')
  if(animate&&oldSize)cam.zoom*=baseSize/oldSize
  travel(target,end,zoom,animate&&view!=='flat'?655:0)
 }
 function resize(fresh=false){
  const nw=stage.clientWidth,nh=stage.clientHeight,ratio=Math.min(tiny?1.12:2,devicePixelRatio||1)
  if(!nw||!nh||!model)return
  const changed=nw!==w||nh!==h||ratio!==lastRatio
  if(changed){
   w=nw;h=nh
   if(lastRatio!==ratio){renderer.setPixelRatio(ratio);lastRatio=ratio}
   renderer.setSize(w,h,false)
  }
  if(fresh||!baseSize){home();return}
  if(!changed){request();return}
  if(!custom&&!turn){home(false,customDir);return}
  // Refit the frustum on resize, retaining the user's pivot, angle and zoom.
  defaults(customDir);cam.updateProjectionMatrix();request()
 }
 const ro=new ResizeObserver(()=>resize());ro.observe(stage)
 function build(sceneMode,v,p,active='',tour=false){
  const keep=!!(p.retain&&model&&mode===sceneMode&&view===v&&point===active)
  if(!keep){bookmark=null;fly=null;customDir=null;setTurn(false)}
  enter=null;dragging=false;tracking=false
  mode=sceneMode;view=v;learn=tour
  deck.scene(v==='flat',keep)
  model?.dispose?.();if(root)freeTree(root);root=new T.Group();scene.add(root)
  const flat=view==='flat'
  if(!tiny){sun.castShadow=mode==='factory'&&!flat;renderer.shadowMap.enabled=sun.castShadow;renderer.shadowMap.needsUpdate=sun.castShadow}
  control.maxZoom=mode==='fit'?45:5;control.minPolarAngle=.001;control.maxPolarAngle=mode==='factory'?Math.PI*.49:Math.PI*.83;control.enableRotate=!flat
  model=withResources(()=>p.buildScene?p.buildScene(root):mode==='fit'?printVolume(root,p):mode==='factory'?factory(root,p,flat):mode==='vacuum'?vacuum(root,p,v==='explode'?1:0,v==='air'):cradle(root,p))
  scene.userData.inspection=!!model.rig
  if(model.rig)control.maxZoom=21
  if(!tiny){
   scene.environment=model.rig?(env??=studioLight()):null
   scene.environmentIntensity=.571
   if(model.rig){
    sun.castShadow=true
    renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true
   }
  }
  styleModel(root,deck.style())
  if(tour&&model.trace){model.tick=t=>model.trace(t%9500/9500)}
  labels.replaceChildren()
  const fragment=document.createDocumentFragment()
  for(let n of model.nodes){
   n.obj.userData.id=n.id
   if(n.hidePin&&model.tiles){n.el={hidden:true};continue}
   let a=document.createElement('button');a.className='pin';a.setAttribute('aria-label','Inspect '+(n.label||titles[n.id]));a.innerHTML='<span>'+(n.label||titles[n.id])+'</span>'
   a.title=(n.label||titles[n.id]);fragment.append(a);a.onclick=()=>select(n.id);n.el=a
  }
  labels.append(fragment)
  for(const n of model.nodes)if(n.el.nodeType)n.el.dataset.width=n.el.offsetWidth
  point=active;for(let n of model.nodes)if(n.focus)n.focus.visible=n.id===point
  if(keep){
   const lastSize=baseSize
   defaults(customDir)
   if(lastSize&&mode==='lab'&&model.tiles)cam.zoom*=baseSize/lastSize
   cam.updateProjectionMatrix()
  }
  resize(!keep)
 }
 function seat(id){
  const node=model?.nodes.find(n=>n.id===id)?.obj
  if(!node||reduced.matches||view==='flat')return
  enter={node,home:node.position.y,start:performance.now()};request()
 }
 function aim(id,animate=true,tour=learn){
  learn=tour;point=id;dragging=controlling
  for(let n of model.nodes)if(n.focus)n.focus.visible=n.id===id
  home(animate)
 }
 function hit(e){
  if(!model?.nodes.length)return
  let r=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
  let item=ray.intersectObjects(model.nodes.filter(n=>n.obj.visible).map(n=>n.obj),true).find(t=>t.object.isMesh&&!t.object.userData.shade&&(!model.rig||t.object.visible&&t.object.material.opacity>.38))
  let o=item?.object;while(o&&!o.userData.id)o=o.parent;return o?.userData.id
 }
 // Grab the lid, filter or reference object to scrub the same model-space transform.
 let grab=null
 canvas.addEventListener('pointerdown',e=>{
  if(grab){grab=null;control.enabled=true;down=null;return}
  if(!onPull||view==='air'||!model?.spread||learn||point||e.button!==0||!e.isPrimary)return
  const id=hit(e)
  if(!['head','fan','filter','sample'].includes(id))return
  grab={x:e.clientX,y:e.clientY,initial:onPull(),id:e.pointerId}
 },true)
 canvas.addEventListener('pointermove',e=>{
   if(!grab||e.pointerId!==grab.id)return
   const dy=grab.y-e.clientY,dx=grab.x-e.clientX
   if(!grab.moving){
    if(Math.hypot(dx,dy)<6)return
    if(Math.abs(dx)>Math.abs(dy)){grab=null;return}
    grab.moving=true;if(down)down.skip=true
   }
   e.stopImmediatePropagation()
   onPull(Math.max(0,Math.min(1,grab.initial+dy/(Math.max(h,200)*.38))))
 },true)
 for(const key of ['pointercancel','lostpointercapture','pointerup'])canvas.addEventListener(key,()=>{grab=null},true)
 canvas.addEventListener('pointerdown',e=>{fly=null;setTurn(false);down=down||!e.isPrimary||e.button!==0?{skip:true}:{x:e.clientX,y:e.clientY}})
 canvas.addEventListener('pointermove',e=>{
  if(down){if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)down.skip=true}
  else if(!learn&&model&&e.pointerType!=='touch'&&model.nodes.length){
   hoverEvent=e
   if(!hover)hover=requestAnimationFrame(()=>{hover=0;if(!down&&hoverEvent)canvas.style.cursor=hit(hoverEvent)?'pointer':view==='flat'?'default':'grab'})
  }
 })
 canvas.addEventListener('pointerleave',()=>{hoverEvent=null})
 canvas.addEventListener('pointerup',e=>{
  if(down&&!down.skip&&!learn&&(!['fit','part','lab'].includes(mode)||model.tiles||model.rig)){let id=hit(e);if(id||point){if(!model.tiles)cue();select(id||'')}}
  down=null
 })
 canvas.addEventListener('pointercancel',()=>down=null);canvas.addEventListener('lostpointercapture',()=>{down=null})
 canvas.addEventListener('keydown',e=>{
  if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.22:.82)
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();spin(e.key==='ArrowRight'?.23:-.23)
  }
 })
 function spin(r){
  if(view==='flat')return
  custom=true;setTurn(false)
  const position=cam.position.clone().sub(control.target).applyAxisAngle(cam.up,r).add(control.target)
  travel(control.target,position,cam.zoom,240)
 }
 let controlling=false
 control.addEventListener('start',()=>{dragging=controlling=true;fly=null;setTurn(false)})
 control.addEventListener('end',()=>{dragging=controlling=false;request()})
 control.addEventListener('change',()=>{if(controlling)custom=true;request()})
 function zoom(s){
  const z=T.MathUtils.clamp((fly?.buttonZoom?fly.zoom:cam.zoom)*s,control.minZoom,control.maxZoom)
  setTurn(false);custom=true;travel(control.target,cam.position,z,255)
  if(fly)fly.buttonZoom=true
 }
 document.addEventListener('visibilitychange',()=>{
  turnAt=0
  if(document.hidden){cancelAnimationFrame(frame);frame=0;clearTimeout(busy);busy=0}
  else request()
 })
 document.querySelector('dialog').addEventListener('close',request)
 function spread(amount,busy=false){
  if(!model?.spread||!h)return
  model.spread(amount)
  if(tracking&&!fly&&model.detail?.follow&&!controlling){
   const {target}=model.detail
   cam.position.add(target).sub(control.target)
   control.target.copy(target);control.update()
  }
  if(!tiny&&sun.castShadow)renderer.shadowMap.needsUpdate=true
  if(mode==='vacuum'&&view!=='air'&&!custom&&!fly&&!point){
   const before=control.target.clone()
   const target=defaults(customDir).target
   cam.position.add(target).sub(before);control.target.copy(target)
   cam.updateProjectionMatrix();control.update()
  }
  dragging=busy||controlling;request()
 }
 function closeUp(){
  if(!model?.detail||!h)return
  const {target,span}=model.detail
  tracking=!!model.detail.follow
  const dir=cam.position.clone().sub(control.target).normalize()
  const zoom=T.MathUtils.clamp(baseSize/(span*Math.max(1,h/w)),1,40)
  setTurn(false);custom=true;travel(target,target.clone().addScaledVector(dir,10000),zoom)
 }
 function isolate(id,context=false){
  if(model?.rig){
   model.isolate(id,context)
   styleModel(root,deck.style())
   if(!tiny)renderer.shadowMap.needsUpdate=true
   aim(context?'':id)
   return
  }
  if(mode!=='vacuum')return
  if(model.spread)model.spread(1)
  for(const n of model.nodes)n.obj.visible=!id||n.id===id
  for(const item of root.children)if(item.userData.shade)item.visible=!id
  aim(id)
 }
 return {build,aim,zoom,spin,spread,seat,isolate,closeUp,reset:()=>home(true),labels:s=>{show=s;request()},isGL:!!gl}
}
