// Geometry for the inspection bench and the workshop. Units are feet, +Y up,
// +Z toward the operator. High detail is built only on the inspection bench.
import * as T from './lib/three.module.min.js'
import {group as G,box as B,cyl as C,wood,mesh,mat,ring,bar,pipe,textPlate,vec,shade} from './geometry.js'
export {T,G,B,C,wood,mesh,mat,ring,bar,pipe,textPlate,vec,shade}
export const pi=Math.PI,half=pi/2,tau=pi*2,signs=[-1,1]
export const carbon='#191e24',black='#0d1117',graphite='#343b42',gun='#555e64',white='#e9eae6',orange='#ea521b',jade='#4e836e',red='#c93d27',amber='#edb02a',brass='#ce984c'
export const lit=c=>new T.MeshBasicMaterial({color:c,userData:{signal:true}})
export const alloy=(color='#bac4cd',roughness=.29,metalness=.68)=>mat(color,{roughness,metalness,userData:{machined:true}})
export const glass=(color='#92acbb',opacity=.14)=>mat(color,{opacity,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.21,metalness:.05})
export const clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>(t=clamp(t),t*t*(3-2*t)),ease=(t,a,b)=>smooth((t-a)/(b-a))
export function repeat(n,f){for(let i=0;i<n;i++)f(i,n===1?.5:i/(n-1))}
export function rounded(parent,col,x,y,z,w,h,d,r=.04){
 // A radiused front silhouette with flat, continuous sides.
 const a=w/2,k=h/2,t=Math.min(r,a*.98,k*.98),s=new T.Shape()
 s.moveTo(t-a,-k);s.lineTo(a-t,-k);s.quadraticCurveTo(a,-k,a,t-k)
 s.lineTo(a,k-t);s.quadraticCurveTo(a,k,a-t,k);s.lineTo(t-a,k)
 s.quadraticCurveTo(-a,k,-a,k-t);s.lineTo(-a,t-k);s.quadraticCurveTo(-a,-k,t-a,-k)
 const geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:5})
 geo.translate(0,0,-d/2);return mesh(parent,geo,col,x,y,z)
}
export function rim(parent,c,x,y,z,w,h,wash,thick=.08,bevel=.055){
 const draw=(path,a,b,r)=>{
  path.moveTo(-a+r,-b);path.lineTo(a-r,-b);path.lineTo(a,-b+r);path.lineTo(a,b-r);path.lineTo(a-r,b);path.lineTo(-a+r,b);path.lineTo(-a,b-r);path.lineTo(-a,-b+r);path.closePath()
 }
 const s=new T.Shape(),hole=new T.Path()
 draw(s,w/2,h/2,.014);draw(hole,w/2-wash,h/2-wash,bevel);s.holes.push(hole)
 const geo=new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false})
 geo.translate(0,0,-thick/2)
 return mesh(parent,geo,c,x,y,z)
}
export function label(p,x,y,z,w,h,t,bg=carbon,fg=white,ang=0){
 const canvas=document.createElement('canvas');canvas.width=Math.min(512,Math.max(120,t.length*28));canvas.height=Math.max(28,Math.round(canvas.width*h/w))
 const ctx=canvas.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold '+Math.round(canvas.height*.75)+'px Arial'
 ctx.fillText(t,canvas.width*.5,canvas.height*.54,canvas.width*.94)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
 m.castShadow=false;m.rotation.z=ang;return m
}
export function fastener(p,x,y,z,r=.021,axis='z'){
 const m=G(p,x,y,z)
 if(axis==='y')m.rotation.x=-half
 if(axis==='x')m.rotation.y=half
 C(m,alloy('#adb6bc'),0,0,0,r,r*.45,'z',10)
 C(m,black,0,0,r*.25,r*.52,r*.16,'z',6)
}
export function studs(p,x,y,z,w,h,n,r=.02){
 for(let sign of signs)repeat(n,(i,q)=>fastener(p,x+w*.5*sign,y+h*(q-.5),z,r))
}
export function foot(p,x,z,y=.19){
 C(p,black,x,.033,z,.094,.065,'y',16).userData.pad=true
 C(p,alloy(),x,.08,z,.082,.038,'y',12)
 C(p,gun,x,(y+.075)/2,z,.041,y-.075,'y',8)
 C(p,alloy(),x,y-.05,z,.068,.05,'y',6)
}
export function display(p,x,y,z,w,h,title,accent=orange){
 const body=G(p,x,y,z)
 rounded(body,black,0,0,0,w,h,.078,.027)
 const canvas=document.createElement('canvas');canvas.width=352;canvas.height=216
 const c=canvas.getContext('2d')
 c.fillStyle='#111a20';c.fillRect(0,0,352,216)
 c.fillStyle='#233442';c.fillRect(0,0,352,36)
 c.fillStyle='#ecf0ed';c.font='bold 21px Arial';c.fillText(title,10,25,331)
 for(let i=0;i<3;i++){
  c.fillStyle='#283741';c.fillRect(12,51+i*41,151,35)
  c.fillStyle=accent;c.font='bold 21px monospace';c.fillText('XYZ'[i],18,76+i*41)
  c.fillStyle='#fbffff';c.fillText('0.00',65,76+i*41)
 }
 c.strokeStyle='#3a4750';c.lineWidth=1
 repeat(8,i=>{c.beginPath();c.moveTo(178+i*22,49);c.lineTo(178+i*22,166);c.stroke();c.beginPath();c.moveTo(178,49+i*16);c.lineTo(333,49+i*16);c.stroke()})
 c.strokeStyle=accent;c.lineWidth=4;c.beginPath()
 for(const [x,y] of [[195,129],[216,72],[306,72],[316,146],[195,146],[195,129]])c.lineTo(x,y)
 c.stroke()
 repeat(5,i=>{c.fillStyle=i===0?accent:'#3d5662';c.fillRect(12+i*67,181,60,23)})
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const o=mesh(body,new T.PlaneGeometry(w*.91,h*.86),new T.MeshBasicMaterial({map}),0,0,.041);o.castShadow=false
 // UI coordinates come from this model. A single reused canvas is shared
 // with the 3D controller and refreshed only when the rounded values change.
 let last=''
 body.read=(axes,values)=>{
  const v=values.map(x=>x==null?'—':(Math.abs(x)<.05?0:x).toFixed(1))
  const stamp=axes+v.join(',')
  if(stamp===last)return
  last=stamp
  for(let i=0;i<3;i++){
   c.fillStyle='#283741';c.fillRect(12,51+i*41,151,35)
   c.fillStyle=accent;c.font='bold 21px monospace';c.fillText(axes[i],18,76+i*41)
   c.fillStyle='#fbffff';c.fillText(v[i],51,76+i*41,104)
  }
  map.needsUpdate=true
 }
 return body
}
export function vent(p,x,y,z,w,h,n=8){
 B(p,black,x,y,z,w,h,.009)
 repeat(n,(i,q)=>B(p,gun,x,y+h*(q-.5)*.93,z+.007,w*.986,h/(n*3.7),.014))
}
export function wheel(p,x,y,z,r){
 C(p,carbon,x,y,z,r,.105,'z',24)
 C(p,alloy(),x,y,z+.053,r*.69,.009,'z',18)
 C(p,black,x,y,z+.061,r*.32,.011,'z',12)
}
export function estop(p,x,y,z,k=1){
 C(p,amber,x,y,z,.098*k,.026*k,'z',20)
 C(p,black,x,y,z+.026*k,.075*k,.051*k,'z',16)
 C(p,red,x,y,z+.069*k,.078*k,.062*k,'z',18)
 C(p,'#fa5737',x,y,z+.101*k,.066*k,.008*k,'z',18)
}
export function duct(p,c,path,rad=.04){
 return pipe(p,c,path,rad,Math.max(12,path.length*4),8)
}
export function handle(p,x,y,z,h,r=.029,c=black){
 for(const s of signs)C(p,c,x,y+s*(h/2-r),z+.048,r*1.14,.098,'z',10)
 C(p,c,x,y,z+.097,r,h,'y',12)
}
export function screw(p,x,y,z,length,axis,rad,hi){
 const group=G(p,x,y,z)
 if(axis==='x')group.rotation.z=-half
 if(axis==='z')group.rotation.x=half
 C(group,alloy('#808993'),0,0,0,rad,length,'y',12)
 const count=Math.min(52,Math.floor(length/(rad*1.6)))
 group.userData.lead=length/count
 if(hi){
  const points=[]
  repeat(count*9+1,(i,q)=>points.push(vec(rad*Math.cos(q*count*tau),length*(q-.5),rad*Math.sin(q*count*tau))))
  mesh(group,new T.TubeGeometry(new T.CatmullRomCurve3(points),count*9,rad*.21,4,false),alloy('#dce4e7'))
 }
 return group
}
export function advance(thread,travel){
 thread.rotation.y=tau*travel/thread.userData.lead
}
export function rail(p,x,y,z,len,axis,hi){
 const o=G(p,x,y,z)
 if(axis==='z')o.rotation.y=half
 if(axis==='y')o.rotation.z=half
 B(o,gun,0,0,0,len,.076,.076)
 B(o,alloy(),0,.022,.023,len,.044,.061)
 if(hi)repeat(Math.max(3,Math.floor(len/.22)),(i,q)=>C(o,carbon,(q-.5)*(len-.126),.045,.018,.011,.008,'y',8))
}
export function stand(p,w,d,top,hi,topMat=wood()){
 const c=carbon
 B(p,topMat,0,top-.078,0,w,.156,d,hi?.015:0)
 for(let x of signs)for(let z of signs){
  const a=x*(w/2-.137),b=z*(d/2-.137)
  B(p,c,a,top/2,b,.152,top-.29,.152)
  if(hi)B(p,gun,a-.026,top/2,b+.077,.023,top-.35,.005)
  foot(p,a,b)
 }
 for(let s of signs){
  B(p,c,0,top-.257,s*(d/2-.141),w-.36,.21,.122)
  B(p,c,s*(w/2-.141),.46,0,.126,.153,d-.319)
  if(hi)studs(p,0,top-.257,s*(d/2-.141)+.067,w-.703,.09,2)
 }
 B(p,graphite,0,.467,0,w-.4,.081,d-.36)
}
export function machineBase(parent,hi){
 const nodes=[],motion=[],cuts=[],line=[]
 function part(id,label,description,offset=[0,0,0],start=.04,end=.95){
  const obj=G(parent);obj.name=label;obj.userData.part=id
  const record={obj,id:'part-'+id,label,description,offset,start,end,tag:vec(),center:vec(),size:vec(),box:new T.Box3(),span:1}
  nodes.push(record);return obj
 }
 function cover(obj){cuts.push(obj);return obj}
 function set(t,track='operate'){
  const f=track==='explode'?t:0,r=track==='operate'?t:0
  for(const n of nodes)n.obj.position.fromArray(n.offset).multiplyScalar(smooth((f-n.start)/(n.end-n.start)))
  for(const o of cuts)o.visible=track!=='inside'&&track!=='operate'||!hi
  for(const fn of motion)fn(r,f,track)
 }
 function readings(...steps){for(const [at,msg] of steps)line.push({at,msg})}
 return {parent,hi,part,cover,nodes,motion,set,readings,line}
}
// Fuse repeated stationary hardware locally. No instancing, no extra draw
// calls per bolt, and every rigid subassembly retains its own transform.
export function batch(root){
 const byParent=new Map()
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.isMesh||o.name||o.material.map||o.material.transparent||o.userData.dynamic||o.geometry.attributes.position.count>3500)return
  let anchor=o.parent
  while(anchor.parent&&anchor!==root&&!anchor.userData.part&&!anchor.userData.moving)anchor=anchor.parent
  if(!byParent.has(anchor))byParent.set(anchor,new Map())
  const cache=byParent.get(anchor),m=o.material
  const k=[m.type,m.color.getHex(),m.metalness,m.roughness,m.side,m.opacity,m.userData.signal].join()
  if(!cache.has(k))cache.set(k,[])
  cache.get(k).push(o)
 })
 for(const [parent,buckets] of byParent){
  const inv=parent.matrixWorld.clone().invert()
  for(const list of buckets.values()){
   if(list.length<3)continue
   const g=new T.BufferGeometry(),verts=[],norms=[],indexes=[]
   for(const o of list){
    const matrix=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),normal=new T.Matrix3().getNormalMatrix(matrix),v=vec()
    const {position:P,normal:N}=o.geometry.attributes,offset=verts.length/3
    for(let i=0;i<P.count;i++){
     v.fromBufferAttribute(P,i).applyMatrix4(matrix);verts.push(v.x,v.y,v.z)
     v.fromBufferAttribute(N,i).applyNormalMatrix(normal);norms.push(v.x,v.y,v.z)
    }
    const idx=o.geometry.index
    if(idx)for(let i=0;i<idx.count;i++)indexes.push(idx.getX(i)+offset)
    else for(let i=0;i<P.count;i++)indexes.push(i+offset)
    o.removeFromParent()
   }
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(norms,3))
   g.setIndex(indexes)
   mesh(parent,g,list[0].material)
  }
 }
}
export function moving(o){o.userData.moving=true;o.userData.dynamic=true;return o}
export function frame(p,x,y,z,w,h,d,c=carbon){
 for(const s of signs){
  B(p,c,x+s*(w/2-.044),y,z,.088,h,d)
  B(p,c,x,y+s*(h/2-.044),z,w-.16,.088,d)
 }
}
