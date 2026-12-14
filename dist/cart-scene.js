import {T,G,B,C,wood,mesh,mat,ring,vec,shade,pi,half,tau,signs,carbon,black,graphite,gun,lit,alloy,clamp,smooth,ease,fastener,moving} from './instrument.js'
import {batch} from './instrument.js'
import {canister} from './vacuum.js'
import {machineView} from './instruments.js'
import {cabinet,palettes,fmt,side,testFit} from './cart-plan.js'
import {navigatorGrid} from './routes.js'
import {layout,catalogJobs} from './shop-data.js'
import {sceneLayer} from './shop-scene.js'
const unit=304.8,handleDepth=28
const motionNode=(p,id)=>{const n=moving(G(p));n.userData.part=id;return n}
function capsule(path,width,height,y){
 const a=(width-height)/2,r=height/2
 path.moveTo(-a,y-r);path.lineTo(a,y-r);path.absarc(a,y,r,-half,half,false)
 path.lineTo(-a,y+r);path.absarc(-a,y,r,half,3*half,false);path.closePath()
 return path
}
// Both the part study and the router use the same boundary and local axes.
function board(root,a,color,detail=true){
 const {x:w,y:h,t,slot}=a
 const skin=color?mat(color,{roughness:.46}):wood()
 let body
 if(slot){
  const shape=new T.Shape()
  shape.moveTo(-w/2,-h/2);shape.lineTo(-w/2,h/2);shape.lineTo(w/2,h/2);shape.lineTo(w/2,-h/2);shape.closePath()
  shape.holes.push(capsule(new T.Path(),slot.w,slot.h,h/2-slot.y))
  const geo=new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:22})
  geo.translate(0,0,-t/2)
  const {uv,position}=geo.attributes
  for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)/w+.5,position.getY(i)/h+.5)
  body=mesh(root,geo,skin)
 }else body=B(root,skin,0,0,0,w,h,t,color?1.8:.6)
 body.name='blank-'+a.key
 if(detail&&!color){
  const n=Math.floor(t/3)
  for(let j=1;j<=n;j++)for(const sign of signs){
   const z=t*(j/(n+1)-.5),veneer=j%2?'#a7693d':'#f2ca91'
   B(root,veneer,sign*w/2,0,z,.22,h-.18,1)
   B(root,veneer,0,sign*h/2,z,w-.18,.22,1)
  }
 }
 return body
}
function roller(parent,x,z,detail){
 const o=G(parent,x,0,z),shiny=alloy(),tire=moving(G(o,0,34,0))
 B(o,gun,0,97,0,62,6,68,2)
 C(o,shiny,0,88,0,25,12);C(o,graphite,0,81,0,21,4)
 B(o,graphite,0,76,0,42,6,34)
 C(tire,carbon,0,0,0,34,25,'x',44)
 for(const s of signs){
  B(o,graphite,s*18,57,0,5,45,29,2)
  C(o,graphite,s*18,34,0,14.5,5,'x')
  C(o,shiny,s*22,34,0,7,6,'x',6)
  C(tire,gun,s*12.7,0,0,22,2,'x')
  if(detail){
   ring(tire,black,s*11,0,0,31.5,2.2,'x')
   ring(tire,alloy('#d6bb80'),s*13.4,0,0,19,1.1,'x')
   for(let j=0;j<6;j++)C(tire,carbon,s*14,Math.cos(j*tau/6)*13,Math.sin(j*tau/6)*13,3,1,'x',10)
   for(const k of signs)C(o,shiny,23*s,92.5,26*k,4,3,'y',6)
  }
 }
 return tire
}
function cartParts(root,c,m,load,detail){
 const {w,h,d,t,boxW,boxD,cz,drawerBase,inside}=m
 const group=G(root);group.scale.setScalar(1/unit)
 const nodes=[],wheels=[]
 for(const a of m.parts){
  const obj=motionNode(group,a.key),local=G(obj)
  if(a.plane==='side')local.rotation.y=half
  if(a.plane==='flat')local.rotation.x=-half
  const body=board(local,a,a.key==='front'?palettes[c.finish][1]:null,detail)
  if(a.key==='front'){
   const gold=alloy('#deaa57',.28,.56)
   for(const s of signs){
    C(obj,gold,s*63,4,t/2+11,5.5,22,'z')
    C(obj,gold,s*63,4,t/2+1,9,2,'z')
    C(obj,gold,s*76,4,t/2+22,6,1,'x')
   }
   C(obj,gold,0,4,t/2+22,6,152,'x',32)
   if(detail)for(let i=-9;i<=9;i++)ring(obj,'#b78039',i*4.5,4,t/2+22,6,.38,'x',16)
  }
  if(a.key==='base')for(const s of signs)for(const q of signs)wheels.push(roller(obj,s*(w/2-46),q*(d/2-48),detail))
  // Wheel mount stays at the underside of the base as it separates.
  if(a.key==='base')for(const child of obj.children.slice(1))child.position.y-=a.loc[1]
  if(a.slot){
   const s=Math.sign(a.loc[0])
   B(obj,gun,-s*(t/2+3),drawerBase+46-a.loc[1],cz,6,33,boxD-14,1.5)
  }
  if(a.key==='west'||a.key==='east'){
   const s=Math.sign(a.loc[0]),v=drawerBase+46-a.loc[1]
   B(obj,alloy(),s*(t/2+3.5),v,0,7,24,boxD-16,2)
   for(const q of signs)B(obj,graphite,s*(t/2+7),v+q*8,0,.4,1.8,boxD-23)
   if(detail)for(const q of [-1,0,1])C(obj,black,s*(t/2+7),v,q*(boxD/2-34),3,1,'x')
  }
  if(a.key==='base'||a.key==='deck')for(const s of signs)for(const q of signs)if(detail)fastener(obj,s*(w-t)/2,t/2,q*(d/2-32),4,'y')
  nodes.push({id:a.key,label:a.no+'  '+a.name,obj,body,center:vec(),tag:vec(),span:Math.hypot(a.x,a.y)/unit,part:a,hidePin:true,dir:a.plane==='side'?vec(a.loc[0]>0?1:-1,.25,.39):a.plane==='flat'?vec(.38,1,.56):vec(.32,.25,1)})
 }
 let tank
 if(load){
  tank=motionNode(group,'tank')
  const inner=canister(new T.Group()),b=new T.Box3().setFromObject(inner,true),center=b.getCenter(vec())
  const k=c.span/Math.max(b.max.x-b.min.x,b.max.z-b.min.z)
  tank.add(inner);inner.position.set(-center.x*k,-b.min.y*k,-center.z*k);inner.scale.setScalar(k)
  if(detail){
   const line=Math.min(c.width,c.depth)>=c.span+2*c.rim?'#275a47':'#dc4821'
   for(const s of signs)for(const v of signs){
    const end=c.span/2-1
    B(tank,line,s*(end-12),1,v*end,24,2,2)
    B(tank,line,s*end,1,v*(end-12),2,2,24)
   }
  }
 }
 batch(group)
 function move(explode,travel){
  for(const n of nodes){
   const a=n.part,from=a.drawer?.295:a.key==='deck'?0:a.slot?.01:.025
   const f=ease(explode,from,a.slot?.79:1)
   n.obj.position.fromArray(a.loc).addScaledVector(vec(...a.explode),f)
   if(a.drawer)n.obj.position.z+=m.travel*travel
   n.center.copy(n.obj.position).multiplyScalar(1/unit);n.tag.copy(n.center)
   n.hidePin=explode<.56
  }
  if(tank)tank.position.y=m.deck+m.h*1.15*ease(explode,0,.725)
 }
 move(0,0)
 return {group,nodes,tank,wheels,move}
}
export function assembly(root,c,explode,load){
 const m=cabinet(c),{w,h,d,deck}=m,parts=cartParts(root,c,m,load,true)
 const light=shade(root,0,-.003,0,w*1.7/unit,d*1.64/unit,.58)
 const bounds=new T.Box3()
 const dim=(a,b,s)=>[a.map(v=>v/unit),b.map(v=>v/unit),fmt(s)+' mm']
 const dims=[dim([-w/2,0,d/2+40],[w/2,0,d/2+40],w),dim([w/2+36,0,d/2],[w/2+36,0,-d/2],d),dim([-w/2-29,0,d/2],[-w/2-29,deck,d/2],deck)]
 const model={rig:{},...parts,dir:vec(.72,.42,1),framing:1.04,spread(f){
  parts.move(explode?f:0,explode?0:f)
  light.visible=!explode||f<.04
  model.dims=explode&&f>.03||!explode&&f>.12?[]:dims
 }}
 for(const f of [1,0]){model.spread(f);root.updateMatrixWorld(true);bounds.expandByObject(parts.group,true)}
 model.bounds=[bounds.min.toArray(),bounds.max.toArray()]
 model.target=bounds.getCenter(vec())
 return model
}

// Parameterize an obround by distance along the cutter centerline. The
// outside edge of the sweep is exactly the hole in the panel drawing.
export function gripJob(a){
 const {x:w,y:h,t,slot}=a,r=5,rad=slot.h/2-r,halfRun=(slot.w-slot.h)/2,run=2*halfRun
 const z0=h/2-slot.y,lap=2*run+tau*rad,N=320,top=.0915+t/unit
 function boundary(u,offset=0){
  const l=u*lap,R=rad+offset
  if(l<=run)return [-halfRun+l,z0-R]
  if(l<=run+pi*rad){
   const phi=(l-run)/rad-half
   return [halfRun+Math.cos(phi)*R,z0+Math.sin(phi)*R]
  }
  if(l<=2*run+pi*rad)return [halfRun-(l-run-pi*rad),z0+R]
  const phi=(l-2*run-pi*rad)/rad+half
  return [-halfRun+Math.cos(phi)*R,z0+Math.sin(phi)*R]
 }
 const route={getPointAt(u,point=vec()){
  const [x,z]=boundary(u)
  return point.set(x/unit,top,z/unit)
 }}
 const job={route,top,lap,radius:r/unit,part:a,z0,
  mount(work){
   const mm=G(work,0,.0915+t/(2*unit),0);mm.scale.setScalar(1/unit)
   const blank=G(mm);blank.rotation.x=half
   job.blank=board(blank,a)
   for(const s of signs)for(const q of signs){
    const x=s*(w/2+19),z=q*(h/2-36)
    B(mm,graphite,x,t/2+6,z,66,12,26,3)
    C(mm,alloy(),x+s*11,4,z,6,t+20)
    C(mm,black,x+s*11,t/2+14,z,10,6,'y',6)
   }
   const slug=new T.ExtrudeGeometry(capsule(new T.Shape(),slot.w-4*r,slot.h-4*r,z0),{depth:t,bevelEnabled:false,curveSegments:20})
   slug.translate(0,0,-t/2)
   job.slug=moving(mesh(blank,slug,'#d69c61'))
   const position=[]
   for(let i=0;i<N;i++){
    const [o,p,q,s]=[boundary(i/N,r),boundary(i/N,-r),boundary((i+1)/N,r),boundary((i+1)/N,-r)]
    const v=(a,e)=>[...a,e*t/2]
    for(const e of signs)position.push(...v(o,e),...v(p,e),...v(q,e),...v(p,e),...v(s,e),...v(q,e))
   }
   const strip=new T.BufferGeometry()
   strip.setAttribute('position',new T.Float32BufferAttribute(position,3));strip.computeVertexNormals()
   job.strip=moving(mesh(blank,strip,mat('#d69c61',{side:T.DoubleSide})))
  },
  lift(tick){return .167*(1-ease(tick,0,.068)+ease(tick,.942,1))-t/unit*(ease(tick,.068,.126)-ease(tick,.884,.942))},
  update(u,tick){
   const start=12*Math.floor(u*N)
   job.strip.geometry.setDrawRange(start,N*12-start)
   job.slug.visible=tick<.965
  }
 }
 return job
}
export function machining(root,p,a){
 const job=gripJob(a),model=machineView(root,p,'router','operate',job)
 model.job=job
 model.detail={span:Math.max(.95,a.slot.w/185),target:vec(0,2.745+job.top,job.z0/unit)}
 model.dir=vec(.236,1.5,1)
 return model
}
// A square as wide as the circumscribing circle covers all orientations,
// including the handle. Search the existing footprint map at 1.5 in intervals.
export function journey(c,s,p,loaded){
 const physical=Math.hypot(Math.max(c.width,loaded?c.span:0),Math.max(c.depth+handleDepth*2,loaded?c.span:0))/unit
 const clear=Math.max(s.clear,physical),plan={...s,clear,dim:side(c),job:0},l=layout(plan,p)
 const g=navigatorGrid(plan,l,8),fit=testFit(c,p)
 const why=l.bad.size?'Resolve the overlapping stations first.':!l.byId.bench?'Add the assembly bench to this plan.':loaded&&!fit.fit?'The load misses the deck margin. Unload it or resize the deck.':clear>l.entry.w?'The travel envelope exceeds the entrance width.':''
 const path=why?null:g.path('entry','bench')
 return {plan,a:{l,g,job:catalogJobs[0]},physical,clear,path,why:why||(!path?'No route through these aisles. Try a smaller cart or move a station.':'')}
}
export function tripPose(path,f){
 const turns=.62,span=path.d+turns*Math.max(0,path.pts.length-2)
 let d=0,left=span*f,angle=0
 for(let i=1;i<path.pts.length;i++){
  const [x,z]=path.pts[i-1],[a,b]=path.pts[i],leg=Math.hypot(a-x,b-z)
  const next=Math.atan2(a-x,b-z)
  if(i>1){
   if(left<turns)return {x,z,angle:angle+Math.atan2(Math.sin(next-angle),Math.cos(next-angle))*smooth(left/turns),d}
   left-=turns
  }
  angle=next
  if(left<=leg||i===path.pts.length-1){
   const u=leg?clamp(left/leg):0
   return {x:x+(a-x)*u,z:z+(b-z)*u,angle,d:d+u*leg}
  }
  left-=leg;d+=leg
 }
 return {x:path.pts[0][0],z:path.pts[0][1],angle:0,d:0}
}
export function transport(root,c,p,j,load){
 const {plan:s,a,path,clear}=j,layer=sceneLayer(root)
 layer.refresh(s,p,a,'','iso','layout',8)
 layer.walls({position:{x:s.w,z:s.d}},false,s)
 layer.person.visible=false
 const target=vec(s.w/2,1,s.d/2)
 const model={bounds:[[0,0,0],[s.w,6,s.d]],dir:vec(.185,2,1),target,nodes:[],dims:[],spread(){}}
 if(!path)return model
 const track=lit('#18a08e')
 for(let i=1;i<path.pts.length;i++){
  const [x,z]=path.pts[i-1],[u,v]=path.pts[i]
  B(root,track,(x+u)/2,.071,(z+v)/2,Math.abs(x-u)+.135,.027,Math.abs(z-v)+.135)
  C(root,track,u,.068,v,.155,.056)
 }
 const base=G(root),cart=cartParts(base,c,cabinet(c),load,false)
 ring(base,lit('#ef652e'),0,.08,0,clear/2,.038,'y',64)
 model.detail={target:vec(),span:6.5,follow:base}
 model.spread=f=>{
  const {x,z,angle,d}=tripPose(path,f)
  base.position.set(x,.046,z);cart.group.rotation.y=angle
  for(const wheel of cart.wheels)wheel.rotation.x=d*unit/34
  model.detail.target.set(x,1.31,z);model.distance=d
 }
 model.spread(0);return model
}
