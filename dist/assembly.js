import * as T from './lib/three.module.min.js'
import {partGeom,stl} from './fridge/parts.js'
import {group,vec,mesh,mat,box,cyl,ring,shade,cradleGeometry,cradleSTL} from './geometry.js'
import {opening,round} from './records.js'

export function partFile(kind,values,sample){
 if(kind==='rest')return cradleSTL(values,sample)
 return stl(values,kind==='collar'&&sample?'ring':kind)
}
export function envelope(kind,v,sample=false){
 const d=opening(kind,v)
 return kind==='collar'?(sample?[round(d+6),round(d+6),2]:[round(d+24),round(d+24),20]):kind==='rest'?[round(d+18),round(d/2+8),sample?4:38]:[44,34,19]
}
function solid(root,k,v,sample,color,outline=false){
 let geo
 if(k==='rest'){
  geo=cradleGeometry(v.diam,v.gap,sample)
  geo.translate(0,0,sample?-2:-19)
 }else{
  geo=partGeom(v,sample?'ring':k)
  geo.rotateX(-Math.PI/2)
  
 }
 const fill=mat(color,outline?{transparent:true,opacity:.16,depthWrite:false,depthTest:false}:{roughness:.44,metalness:.11})
 fill.userData.signal=true
 const shape=mesh(root,geo,fill)
 if(outline){
  shape.renderOrder=4
  const line=new T.LineSegments(new T.EdgesGeometry(geo,26),new T.LineBasicMaterial({color,transparent:true,opacity:.54,depthTest:false}))
  line.renderOrder=6;shape.add(line)
 }
 return shape
}
function glass(root,diameter){
 const r=diameter*.5,h=diameter*.76
 const pale=mat('#9dcbd5',{transparent:true,opacity:.19,depthWrite:false,roughness:.19,metalness:.23,side:T.DoubleSide})
 const edge=mat('#779aa7',{transparent:true,opacity:.48,depthWrite:false,roughness:.2,metalness:.28})
 const glint=mat('#f8feff',{transparent:true,opacity:.87,depthWrite:false})
 const profile=[[0,1],[r*.84,1],[r*.92,0],[r*.961,.4],[r*.995,1.7],[r,3.4],[r,h*.8],[r*.994,h*.85],[r*.931,h*.895],[r*.931,h],[r*.895,h],[r*.895,h*.89],[r*.945,h*.81],[r*.945,4],[r*.92,3.3],[r*.73,3.25],[.01,4]]
 const jar=mesh(root,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),96),pale)
 jar.renderOrder=2
 for(const [rad,y,t] of [[.945,1.2,.009],[.98,2.25,.007],[.9,3.45,.006],[.92,h,.017],[.942,h*.94,.017],[.956,h*.875,.008],[.969,h*.82,.004]]){
   const rim=ring(root,edge,0,y,0,r*rad,r*t,'y',92);rim.renderOrder=3
 }
 for(let i=0;i<2;i++)ring(root,glint,0,h*(.993-i*.08),0,r*(i?.943:.922),.27,'y',96).renderOrder=3
 for(const [angle,width] of [[.87,.045],[-.42,.14],[3.77,.09],[-.30,.028],[1.49,.13]]){
   const gl=mesh(root,new T.CylinderGeometry(r+.05,r+.05,h*.68,6,1,true,angle,width),mat('#f9feff',{transparent:true,opacity:.72,depthWrite:false}),0,h*.446)
   gl.renderOrder=4
 }
}
function insert(root,k,v){
 const guide=group(root)
 if(k==='collar')glass(guide,v.jar)
 else if(k==='foot'){
  const c=mat('#528b9a',{transparent:true,opacity:.45,depthWrite:false,roughness:.36})
  box(guide,c,0,16,0,v.panel,32,39,.3)
  box(guide,'#578e97',0,32,0,v.panel,.38,39)
 }else{
  const r=v.diam*.5,length=Math.max(68,v.diam*1.42),steps=Math.round(length/4)
  const shell=mat('#344651',{roughness:.55})
  cyl(guide,shell,0,0,0,r*.92,length,'z',64)
  for(let i=0;i<=steps;i++)
   ring(guide,i===0||i===steps?'#475c69':'#475764',0,0,length*i/steps-length/2,r*.96,r*.04,'z',56)
  cyl(guide,'#18232b',0,0,length*.5+.03,r*.89,.1,'z',64)
 }
 return guide
}
export function assembly(root,{kind:k,values:v,compare:prior,mode,sample,lift}){
 const teal='#058794',orange='#fb5518',split=!!prior&&mode==='split',overlay=!!prior&&mode==='overlay'
 const [w,h,z]=envelope(k,v,sample),dim=prior?envelope(k,prior,sample):[w,h,z]
 const W=Math.max(w,dim[0]),D=k==='rest'?Math.max(74,W*1.35):k==='foot'?44:W
 const Y=k==='rest'?W*1.3:k==='foot'?63:W*.83+12
 const offset=split?(W*.61):0,cols=split?[[prior,-offset,teal],[v,offset,orange]]:[[v,0,orange]]
 const nodes=[],moves=[],dims=[]
 for(const [a,x,color] of cols){
  const base=group(root,x,0,0),d=opening(k,a)
  const [width,height,depth]=envelope(k,a,sample)
  solid(base,k,a,sample,color)
  const floorW=width*(k==='rest'?1.37:1.44),floorD=k==='rest'?depth*1.5+8:k==='foot'?48:width*1.38
  shade(base,0,-.22,0,floorW,floorD,.43)
  if(k==='collar'){
   // A hairline highlights the nominal bore without changing the exported surface.
   ring(base,color===teal?'#006c77':'#d64510',0,depth+.014,0,d/2+.22,.17,'y',100)
   dims.push([[-width/2+x,-.04,width*.595],[width/2+x,-.04,width*.595],width+' mm'])
  }else dims.push([[-width/2+x,0,(k==='rest'?depth:34)*.67],[width/2+x,0,(k==='rest'?depth:34)*.67],width+' mm'])
  const o=insert(base,k,a)
  nodes.push({id:'sample',obj:o,hidePin:true})
  moves.push(f=>{
    o.position.y=k==='collar'?f*(sample?W*.38:Math.max(27,W*.34)):k==='rest'?height+f*(a.diam*.5+9):3+f*26
  })
 }
 if(overlay){
  const d=opening(k,prior),guide=mat(teal,{transparent:true,opacity:.88,depthTest:false,depthWrite:false})
  solid(root,k,prior,sample,teal,true)
  if(k==='collar')for(const height of [0,sample?2:20])ring(root,guide,0,height,0,d*.5,.32,'y',100).renderOrder=8
  if(k==='rest'){
   const arc=mesh(root,new T.TorusGeometry(d/2,.32,8,88,Math.PI),guide,0,d/2+8,sample?2:19)
   arc.rotation.z=Math.PI;arc.renderOrder=8
  }
  if(k==='foot')for(let side of [1,-1])box(root,guide,side*d*.5,11,17,.14,16,.2).renderOrder=8
 }
 const spread=f=>moves.forEach(fn=>fn(f))
 spread(lift)
 const radius=split?offset+W/2:W*.54
 return {nodes,dims,spread,framing:split?1.14:1.055,flags:[],bounds:[[-radius,-2,-D*.47],[radius,Y,D*.51]],target:vec(0,Y*.42,0),dir:split?vec(.24,.59,1.3):vec(.695,.68,1.16)}
}

