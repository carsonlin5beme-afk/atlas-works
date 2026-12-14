import * as T from './lib/three.module.min.js'
import {box as b,cyl,bar,group as g,shade,wood,board,textPlate,mesh,vec,withResources,freeTree} from './geometry.js'
import {outline} from './factory.js'
import {drawStation} from './works-scene.js'
import {level,minGap,address,envelope,shape} from './shop-data.js'
import {key,active} from './works-data.js'
import {styleModel} from './look.js'
const ink='#293e4b',white='#e8eeeb',hot='#ff5a1a',steel='#758798',green='#247566',half=Math.PI/2
const lit=color=>new T.MeshBasicMaterial({color})
import {shell,finish,projectWall} from './architecture.js'
export function shelving(o,r){
 const {w,d,h,n}=r,beam=wood(),front=[],tint={heavy:'#415849',often:'#376f61',rare:'#a39379'}
 for(let x of [-1,1])for(let z of [-1,1]){
  b(o,ink,x*(w/2-.06),h/2,z*(d/2-.06),.11,h,.11)
  b(o,'#141f2a',x*(w/2-.07),.055,z*(d/2-.07),.14,.11,.14)
 }
 b(o,ink,0,h-.09,0,w,.16,d)
 for(let row=0;row<n;row++){
  const y=level(r,row*4)/12
  b(o,beam,0,y-.06,0,w,.12,d)
  const span=(w-.32)/4,ht=Math.min(.67,minGap(r)/12-.2)
  for(let col=0;col<4;col++){
   const i=row*4+col,x=(col-1.5)*span,bin=r.bins[i],m=g(o,x,y,0)
   b(m,tint[bin.usage],0,ht/2,0,span-.06,ht,d-.19,.032)
   b(m,ink,0,ht-.024,0,span-.033,.06,d-.142)
   b(m,bin.qty<bin.min?'#ff953d':'#e2e7e6',0,ht*.45,d/2-.085,span*.8,ht*.53,.026)
   b(m,ink,0,ht*.86,d/2-.066,span*.43,.071,.071)
   const canvas=document.createElement('canvas');canvas.width=192;canvas.height=56
   const c=canvas.getContext('2d');c.fillStyle=bin.qty<bin.min?'#ffb14e':'#f5f5ed';c.fillRect(0,0,192,56)
   c.fillStyle=ink;c.font='bold 24px Arial';c.textAlign='center';c.fillText(address(i)+'  /  '+bin.qty,96,23,186)
   c.font='bold 22px Arial';c.fillText(bin.name,96,49,186)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   mesh(m,new T.PlaneGeometry(span*.78,ht*.5),new T.MeshBasicMaterial({map}),0,ht*.45,d/2-.068)
   m.traverse(o=>o.userData.bin=i);front.push(m)
  }
 }
 return front
}
function person(o){
 const shirt='#e1632f',skin='#c48b67',pants='#314556'
 for(const side of [-1,1]){
  const x=.31*side,z=.12*side
  b(o,ink,x,.129,z+.09,.37,.255,.79,.096)
  bar(o,pants,[x,.22,z-.06],[x,1.48,z+.04],.19)
  bar(o,pants,[x,1.4,z+.04],[x,2.82,0],.245)
  bar(o,shirt,[.51*side,4.36,0],[.706*side,3.71,.08],.191)
  bar(o,skin,[.706*side,3.73,.08],[.752*side,3.12,.27],.129)
  b(o,skin,.75*side,2.98,.29,.225,.39,.24,.085)
 }
 b(o,pants,0,2.835,0,1.04,.53,.667,.137)
 b(o,shirt,0,3.83,0,1.19,1.56,.703,.19)
 b(o,'#f69a5d',0,4.25,0,1.177,.11,.704)
 cyl(o,skin,0,4.7,0,.22,.39)
 b(o,skin,0,5.199,.04,.623,.857,.773,.216)
 b(o,'#303639',0,5.428,-.081,.682,.55,.645,.143)
 b(o,ink,0,5.334,.393,.663,.124,.112,.047)
 cyl(o,ink,0,5.64,.02,.415,.385,'y',18,.244)
 b(o,ink,0,5.51,.34,.69,.046,.55)
 shade(o,0,.038,0,2.31,1.874,.6)
}
export function compact(root){
 const list=new Map()
 root.traverse(m=>{
  const a=m.material
  if(!m.isMesh||!a?.isMeshStandardMaterial||a.map||a.transparent||a.userData.signal||a.emissive.getHex())return
  const k=[a.color.r,a.color.g,a.color.b,a.metalness,a.roughness,a.side,a.flatShading,a.depthTest,a.depthWrite,a.wireframe].join()
  if(list.has(k))m.material=list.get(k)
  else list.set(k,a)
 })
}
export function sceneLayer(scene){
 const root=g(scene),units=new Map(),human=g(root)
 let room,structure,roomKey,display,artKey,appearance='studio'
 withResources(()=>person(human));compact(human)
 const point=g(root);cyl(point,lit('#18a98d'),0,.057,0,.28,.028)
 const aim=g(root),focus=lit(hot)
 for(let i of [-1,1])for(let j of [-1,1]){
  b(aim,focus,.46*i,0,.5*j,.11,.035,.012);b(aim,focus,.5*i,0,.46*j,.013,.035,.095)
 }
 const path=g(root),guide=lit('#248b7f'),geom=new T.BoxGeometry(1,1,1)
 const marker=g(root)
 b(marker,lit('#ffc936'),0,0,0,1,.056,.065)
 function refresh(s,p,a,id,mode,tab,bin,walk){
  const roomSig=[s.w,s.d,p.steel,s.mood,s.wood].join()
  if(roomSig!==roomKey){
   if(room)freeTree(room)
   room=g(root);structure=withResources(()=>shell(room,s,a.l));compact(room);styleModel(room,appearance);roomKey=roomSig
  }
  const v=mode==='walk'
  const wallKey=[roomSig,s.job,...s.dim].join()
  if(artKey!==wallKey){
   if(display)freeTree(display)
   display=g(root)
   if(p.steel)withResources(()=>projectWall(display,s,a))
   styleModel(display,appearance)
   artKey=wallKey
  }
  display.visible=v
  structure.partitions.visible=v;structure.roof.visible=v
  for(const rid of [...units.keys()])if(!active(p,rid)){freeTree(units.get(rid).o);units.delete(rid)}
  marker.visible=false
  for(const obj of [...a.l.racks,...(p.steel?['snow','finish'].map(x=>shape(s,p,x)):[])]){
   const k=obj.id,signature=k==='stock'?JSON.stringify(s.rack):key(p,k)
   let unit=units.get(k)
   if(unit?.signature!==signature){
    if(unit)freeTree(unit.o)
    const o=g(root),[w,d,h,cx,cz]=envelope(s,p,k)
    unit={o,signature,bound:new T.Box3(),meshes:[]}
    withResources(()=>{
     const art=g(o,-cx,0,-cz)
     if(k==='stock')unit.bins=shelving(art,s.rack)
     else drawStation(art,k,p)(0)
     shade(o,0,.029,0,w*1.46,d*1.55,.54)
     outline(o,w,d,'#8e9fa6',.036,.041)
    })
    compact(o);finish(o,'day');styleModel(o,appearance)
    o.traverseVisible(m=>{if(m.isMesh&&!m.userData.shade){m.userData.unit=k;unit.meshes.push(m)}})
    units.set(k,unit)
   }
   unit.o.position.set(obj.x,.026,obj.z);unit.o.rotation.y=obj.t*half
   unit.bound.min.set(obj.l,0,obj.a);unit.bound.max.set(obj.r,obj.h+.08,obj.b)
   if(unit.bins){
    unit.bins.forEach((m,i)=>m.position.z=tab==='storage'&&bin===i?.29:0)
    if(tab==='storage'){
     const y=level(s.rack,bin)/12,local=unit.bins[bin].position
     marker.visible=true;marker.rotation.y=obj.t*half;marker.scale.x=(s.rack.w-.4)/4
     marker.position.set(local.x,y-.005,s.rack.d/2+.28).applyAxisAngle(vec(0,1,0),obj.t*half).add(unit.o.position)
    }
   }
  }
  const r=a.l.byId[id]
  aim.visible=!!r;point.visible=!!a.g.stops[id]&&!v
  if(r){
   aim.position.set(r.x,.101,r.z);aim.scale.set(r.w+.22,1,r.d+.22)
   focus.color.set(a.l.bad.has(id)?'#e02842':hot)
   if(point.visible)point.position.set(a.g.stops[id][0],0,a.g.stops[id][1])
  }
  const loc=walk||a.g.stops.entry
  human.visible=!v&&!!loc&&tab!=='storage'
  if(loc){human.position.set(loc[0],.047,loc[1]);human.rotation.y=Math.PI+.42;human.scale.setScalar(s.eye/64)}
  let count=0
  if(tab==='flow'&&a.length!=null)for(const leg of a.legs){
   for(let i=1;i<leg.pts.length;i++){
    const [x,z]=leg.pts[i-1],[x1,z1]=leg.pts[i]
    let m=path.children[count++]
    if(!m)m=mesh(path,geom,guide)
    m.visible=true;m.position.set((x+x1)/2,.052,(z+z1)/2);m.scale.set(Math.abs(x-x1)+.105,.026,Math.abs(z-z1)+.105)
   }
  }
  for(let i=count;i<path.children.length;i++)path.children[i].visible=false
 }
 return {root,refresh,units,person:human,art(){return display},style(name){appearance=name;styleModel(root,name)},walls(cam,walk,s){
  const {x,z}=cam.position
  const keep=[z>=s.d/2,x>=s.w/2,z<s.d/2,x<s.w/2]
  structure.walls.forEach((m,i)=>m.visible=walk||keep[i])
 }}
}
