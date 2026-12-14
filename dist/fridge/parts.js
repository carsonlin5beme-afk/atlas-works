import * as T from '../lib/three.module.min.js'
import {STLExporter} from '../lib/STLExporter.js'
export const parts={ring:'Jar test ring',collar:'Herb jar collar',foot:'Divider foot'}
/* All solids are Z-up, base at zero. A single continuous outside contour avoids
   touching or overlapping shells at the base of the jar collar. */
function loopMesh(v,ring,height) {
 const n=128, r=(v.jar+v.slack)/2, outer=r+3, max=r+12, corner=11;
 function radius(a){
  let x=Math.abs(Math.cos(a)),y=Math.abs(Math.sin(a)),p=max/Math.max(x,y),b=max-corner
  if(Math.min(x,y)*p<=b)return p
  let c=b*(x+y)
  return c+Math.sqrt(Math.max(0,c*c-2*b*b+corner*corner))
 }
 const top=Math.max(.001,Math.min(height,ring?2:20))
 const profile=ring?[[r,0],[outer,0],[outer,top],[r,top]]:top<=3?[[r,0],[0,0],[0,top],[r,top]]:[[r,0],[0,0],[0,3],[outer,3],[outer,top],[r,top]]
 const points=[],tris=[]
 for(const [rr,z] of profile)for(let i=0;i<n;i++){
  let a=Math.PI*2*i/n,d=rr||radius(a)
  points.push(d*Math.cos(a),d*Math.sin(a),z)
 }
 for(let j=0;j<profile.length;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n,c=((j+1)%profile.length)*n+i,d=((j+1)%profile.length)*n+(i+1)%n
  tris.push(a,d,c,a,b,d)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(tris);return g.toNonIndexed()
}
export function partGeom(v,id,height=Infinity){
 if(id!=='foot'){let g=loopMesh(v,id==='ring',height);g.computeVertexNormals();return g}
 const s=(v.panel+v.play)/2
 const h=Math.max(.001,Math.min(19,height))
 const cap=s+5-(h-3)/2
 const pts=h<=3?[[-22,0],[22,0],[22,h],[-22,h]]:h<=7?
 [[-22,0],[22,0],[22,3],[s+5,3],[cap,h],[s,h],[s,3],[-s,3],[-s,h],[-cap,h],[-s-5,3],[-22,3]]:
 [[-22,0],[22,0],[22,3],[s+5,3],[s+3,7],[s+3,h],[s,h],[s,3],[-s,3],[-s,h],[-s-3,h],[-s-3,7],[-s-5,3],[-22,3]]
 const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
 const g=new T.ExtrudeGeometry(shape,{steps:1,depth:34,bevelEnabled:false})
 g.rotateX(Math.PI/2);g.translate(0,17,0);g.computeVertexNormals()
 return g
}
export function stl(v,id){
 const mesh=new T.Mesh(partGeom(v,id));mesh.updateMatrixWorld()
 const out=new STLExporter().parse(mesh,{binary:true})
 mesh.geometry.dispose();mesh.material.dispose();return out
}
