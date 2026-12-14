import * as T from './lib/three.module.min.js'
import {box,mat,mesh,vec,shade,bar,cradleGeometry} from './geometry.js'
import {partFit} from './data.js'
import {seed,constraints} from './fridge/plan.js'
import {partGeom} from './fridge/parts.js'
export function jarValues(){
 try{
  const stored=JSON.parse(localStorage.getItem('crisper-studio-v1'))
  if(stored?.version===1&&stored.values)return constraints(stored.values)
 }catch{}
 return seed
}
export const examples={box:'Custom box',shell:'Housing study',collar:'Herb jar collar',foot:'Divider foot',rest:'Hose rest'}
export function sampleSize(p){
 if(p.sample==='collar'){const v=jarValues(),s=+(v.jar+v.slack+24).toFixed(2);return [s,s,20]}
 if(p.sample==='foot')return [44,34,19]
 if(p.sample==='rest')return [+(p.diam+p.gap+18).toFixed(2),+((p.diam+p.gap)/2+8).toFixed(2),38]
 if(p.sample==='shell')return [540,310,180]
 return p.part
}
export function printVolume(root,p){
 const dims=sampleSize(p),record=partFit(dims).find(f=>f.key===p.check)
 const [w,d,h]=record.size,[a,b,c]=record.rot||dims,side='#445368',mint='#008577',fail='#e25124'
 const s=Math.max(w,d,h),ink=new T.MeshBasicMaterial({color:'#85939f'}),color=record.rot?mint:fail
 const guides=new T.Group();root.add(guides)
 const thickness=s*.037
 box(root,'#202c36',0,-thickness*.75,0,w+10,thickness,d+10,thickness*.12)
 box(root,side,0,-thickness*.23,0,w,thickness*.46,d)
 for(let [x,z] of [[-1,1],[1,1],[-1,-1],[1,-1]]){
  bar(guides,ink,[x*w/2,0,z*d/2],[x*w/2,h,z*d/2],s*.002)
  for(let j of [0,h]){
   bar(guides,ink,[-w/2,j,z*d/2],[w/2,j,z*d/2],s*.002)
   bar(guides,ink,[x*w/2,j,-d/2],[x*w/2,j,d/2],s*.002)
  }
 }
 for(let x=-w/2+25;x<w/2;x+=25)box(root,'#697b87',x,s*.0001,0,s*.0007,s*.0003,d)
 for(let z=-d/2+25;z<d/2;z+=25)box(root,'#697b87',0,s*.0001,z,w,s*.0003,s*.0007)
 for(let x of [-1,1])box(root,fail,x*(w/2-2.5),.46,0,5,.6,d)
 for(let z of [-1,1])box(root,fail,0,.46,z*(d/2-2.5),w,.6,5)
 let spread=null,detail=null
 if(['rest','collar','foot'].includes(p.sample)){
  const v=jarValues()
  const section=height=>{
   const geometry=p.sample==='rest'?cradleGeometry(p.diam,p.gap,false,height):partGeom(v,p.sample,height)
   geometry.computeVertexNormals();geometry.center();geometry.rotateX(-Math.PI/2)
   return geometry
  }
  const article=mesh(root,section(c),'#ff611e',0,c/2+.22,0)
  const level=box(root,mat('#15ab97',{transparent:true,opacity:.225,depthWrite:false}),0,c+.25,0,a+8,.18,b+8)
  level.visible=false
  spread=f=>{
   const height=f*c
   // A hose cradle is one constant extrusion. The other sections change shape.
   if(p.sample==='rest')article.scale.y=Math.max(f,.001/c)
   else if(height!==article.userData.height){
    article.geometry.dispose();article.geometry=section(height)
   }
   article.userData.height=height;article.position.y=height/2+.22;article.visible=f>0
   level.position.y=height+.44;level.visible=f<1
  }
  detail={target:vec(0,c*.49,0),span:Math.max(a,b,c)*1.74}
 }else{
  box(root,mat(color,{transparent:true,opacity:.57,depthWrite:false,side:T.DoubleSide}),0,c/2+.2,0,a,c,b,Math.min(10,c/4))
 }
 const edge=new T.MeshBasicMaterial({color:record.rot?'#007f70':'#d5320a'}),rad=Math.min(s*.0028,Math.min(a,b,c)/8)
 for(let i of [-1,1]){
  for(let y of [1,c]){
   bar(guides,edge,[-a/2,y,i*b/2],[a/2,y,i*b/2],rad)
   bar(guides,edge,[i*a/2,y,-b/2],[i*a/2,y,b/2],rad)
  }
  for(let j of [-1,1])bar(guides,edge,[i*a/2,0,j*b/2],[i*a/2,c,j*b/2],rad)
 }
 shade(root,0,-thickness*1.7,0,w*1.51,d*1.51,.42)
 const X=Math.max(w,a)*.58,Z=Math.max(d,b)*.58,Y=Math.max(h,c)
 return {nodes:[],flags:[],spread,detail,guides,bounds:[[-X,-thickness*2,-Z],[X,Y,Z]],target:vec(0,Y*.38,0),dir:vec(.66,.53,1),dims:[[[-w/2,-thickness*1.7,d*.57],[w/2,-thickness*1.7,d*.57],w+' mm'],[[w*.57,-thickness*1.7,-d/2],[w*.57,-thickness*1.7,d/2],d+' mm'],[[-w*.58,0,d*.5],[-w*.58,h,d*.5],h+' mm']]}
}
