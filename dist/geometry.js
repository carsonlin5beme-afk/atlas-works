import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {STLExporter} from './lib/STLExporter.js'
// Only immutable buffers and maps are shared. Materials stay local for selection,
// transparency and instrument colors. No pool survives the owning scene.
let pool
export function withResources(build){
 const previous=pool
 pool=new Map()
 try{return build()}finally{pool=previous}
}
function shared(key,make){
 if(!pool)return make()
 if(!pool.has(key))pool.set(key,make())
 return pool.get(key)
}
export const vec=(...v)=>new T.Vector3(...v)
export const pi=Math.PI,half=pi/2
export function group(p,x=0,y=0,z=0,r=0){let o=new T.Group();o.position.set(x,y,z);o.rotation.y=r;p.add(o);return o}
export function mat(color,extra={}){
 return new T.MeshStandardMaterial({color,roughness:.64,metalness:.07,...extra})
}
export function mesh(p,g,c,x=0,y=0,z=0){
 let m=c?.isMaterial?c:mat(c)
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;p.add(o);return o
}
export function box(p,c,x,y,z,w,h,d,r=0){
 return mesh(p,shared(['b',w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.49,h*.49,d*.49,r)):new T.BoxGeometry(w,h,d)),c,x,y,z)
}
export function cyl(p,c,x,y,z,r,h,axis='y',n=24,r2=r){let m=mesh(p,shared(['c',r,r2,h,n].join(),()=>new T.CylinderGeometry(r,r2,h,n)),c,x,y,z);if(axis==='x')m.rotation.z=half;if(axis==='z')m.rotation.x=half;return m}
export function ring(p,c,x,y,z,r,t,axis='y',n=40){let m=mesh(p,shared(['r',r,t,n].join(),()=>new T.TorusGeometry(r,t,8,n)),c,x,y,z);if(axis==='x')m.rotation.y=half;if(axis==='y')m.rotation.x=half;return m}
export function pipe(p,c,path,r,s=36,n=10){let curve=path.isCurve||path.getPoint?path:new T.CatmullRomCurve3(path.map(a=>vec(...a)));return mesh(p,new T.TubeGeometry(curve,s,r,n,false),c)}
export function bar(p,c,a,b,r){let A=vec(...a),B=vec(...b),m=A.clone().lerp(B,.5),o=cyl(p,c,m.x,m.y,m.z,r,A.distanceTo(B),'y',10);o.quaternion.setFromUnitVectors(vec(0,1,0),B.sub(A).normalize());return o}
function mapFrom(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'),w,h)
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture
}
export function board(p,x,y,z,w,h,paint,bg='#26343f',floor=false){
 const m=new T.MeshBasicMaterial({map:mapFrom(640,Math.max(100,Math.round(640*h/w)),paint),color:'#ffffff',side:T.DoubleSide})
 const b=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);b.userData.fallback=bg;b.castShadow=false
 if(floor)b.rotation.x=-half
 return b
}
export function textPlate(p,x,y,z,w,h,t,bg='#26343e',ink='#f1f5f6',floor=false){
 return board(p,x,y,z,w,h,(ctx,W,H)=>{
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.fillStyle=ink;ctx.font='bold '+Math.min(H*.75,W*1.45/t.length)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,W/2,H*.54)
 },bg,floor)
}
export function shade(p,x,y,z,w,d,alpha=.4){
 const map=shared('shade',()=>mapFrom(128,128,(c,w,h)=>{for(let i=0;i<42;i++){c.fillStyle='rgba(0,0,0,0.035)';c.beginPath();let v=i*.89;c.roundRect(v,v,w-2*v,h-2*v,21);c.fill()}}))
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:alpha})
 let plane=mesh(p,new T.PlaneGeometry(w,d),m,x,y,z);plane.rotation.x=-half;plane.castShadow=false;plane.userData.shade=true;plane.renderOrder=-2;return plane
}
export function wood(){
 const map=shared('wood',()=>mapFrom(1024,320,(c,w,h)=>{
  let seed=108;const rnd=()=>((seed=16807*seed%2147483647)/2147483647)
  c.fillStyle='#d89e63';c.fillRect(0,0,w,h)
  for(let i=0;i<2000;i++){let y=rnd()*h;c.beginPath();c.strokeStyle=rnd()<.5?'#5937171c':'#ffeba82b';c.lineWidth=rnd()*2;c.moveTo(-2,y);c.bezierCurveTo(rnd()*w,y+3*rnd(),rnd()*w,y-5*rnd(),w+4,y);c.stroke()}
 }));return mat('#ffffff',{map,roughness:.86,userData:{grain:true}})
}
export function cradleGeometry(diam,gap,slice=false,height=38){
 const r=(diam+gap)/2,w=r+9,h=r+8
 const s=new T.Shape()
 s.moveTo(-w+2,0);s.lineTo(w-2,0);s.lineTo(w,2);s.lineTo(w,h-2);s.lineTo(w-2,h);s.lineTo(r,h)
 s.absarc(0,h,r,0,-pi,true)
 s.lineTo(-w+2,h);s.lineTo(-w,h-2);s.lineTo(-w,2);s.closePath()
 return new T.ExtrudeGeometry(s,{steps:1,curveSegments:32,depth:slice?4:Math.max(.001,Math.min(38,height)),bevelEnabled:false})
}
export function cradleSTL(p,slice=false){
 let g=cradleGeometry(p.diam,p.gap,slice),obj=new T.Mesh(g)
 obj.updateMatrixWorld()
 const out=new STLExporter().parse(obj,{binary:true})
 g.dispose();obj.material.dispose();return out
}
export function cradleSize(p){return [+(p.diam+p.gap+18).toFixed(2),+((p.diam+p.gap)/2+8).toFixed(2),38]}
export function freeTree(root){
 let gs=new Set(),ms=new Set(),maps=new Set()
 root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(const m of [].concat(o.material)){ms.add(m);if(m.map)maps.add(m.map)}})
 for(const resource of [...maps,...ms,...gs])resource.dispose()
 root.removeFromParent()
}
