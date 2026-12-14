import * as T from '../lib/three.module.min.js'
import {OrbitControls} from '../lib/OrbitControls.js'
import {RoundedBoxGeometry} from '../lib/RoundedBoxGeometry.js'
import {notes} from './plan.js'
import {partGeom} from './parts.js'

const V=T.Vector3
const colors=['#376e36','#43934b','#7bb340','#9cca4c','#648e2f','#5ba357','#a7cc4f']
const color=(i=0)=>colors[Math.abs(i)%colors.length]
function group(parent,x=0,y=0,z=0){let m=new T.Group();parent.add(m);m.position.set(x,y,z);return m}
function mesh(parent,g,c,x,y,z,op=1){
 const mat=new T.MeshStandardMaterial({color:c,roughness:.58,transparent:op<1,opacity:op,depthWrite:op===1,side:op<1?T.DoubleSide:T.FrontSide})
 const m=new T.Mesh(g,mat);parent.add(m);m.position.set(x,y,z);return m
}
function box(p,x,y,z,w,h,d,c,r=0,op=1){
 w=Math.max(.1,w);h=Math.max(.1,h);d=Math.max(.1,d)
 return mesh(p,r?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.46,h*.46,d*.46,r)):new T.BoxGeometry(w,h,d),c,x,y,z,op)
}
function oval(p,x,y,z,rx,ry,rz,c,op=1){const m=mesh(p,new T.SphereGeometry(1,14,10),c,x,y,z,op);m.scale.set(rx,ry,rz);return m}
function cyl(p,x,y,z,rt,rb,h,c,op=1){return mesh(p,new T.CylinderGeometry(rt,rb,h,26),c,x,y,z,op)}
function bar(p,a,b,r,c){
 let u=new V(...a),v=new V(...b),s=u.clone().lerp(v,.5),m=cyl(p,s.x,s.y,s.z,r,r,u.distanceTo(v),c)
 m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m
}
function tray(p,w,h,d,c,lid=false){
 let a='#d2e7e9',rim='#a0bebe'
 box(p,0,3,0,w,6,d,rim,2,.85)
 box(p,0,h/2,0,w-1,h-1,d-1,a,8,.19)
 for(let s of [-1,1]){
  box(p,0,h-3,s*(d/2-2.5),w,6,5,rim,2,.75)
  box(p,s*(w/2-2.5),h-3,0,5,6,d,rim,2,.72)
  box(p,s*(w/2-3),h/2,d/2-2,4,h,4,'#efffff',2,.8)
 }
 if(lid)box(p,0,h-3,0,w,6,d,c,3,.86)
 box(p,0,h-10,d/2,Math.min(92,w*.44),13,7,c,3)
}
function lettuce(p,x,y,z,s,index){
 const root=group(p,x,y,z)
 root.scale.setScalar(Math.max(.04,s))
 for(let i=0;i<15;i++){
  const a=i*2.4,outer=1-i/15,leaf=group(root)
  leaf.rotation.y=a
  const geo=new T.PlaneGeometry(1,1,8,9),pos=geo.attributes.position
  for(let j=0;j<pos.count;j++){
   const u=pos.getX(j)*2,t=.5-pos.getY(j)
   const curl=t*t*(.44+outer*.72),w=(11+outer*20)*Math.sin(Math.pow(t,.82)*2.92)
   const flute=t*t*Math.sin(23*u+i)*3.5
   pos.setXYZ(j,u*w, t*(76-outer*13)+flute+u*u*4, (4+outer*9)+curl*35-u*u*w*.34+flute*.5)
  }
  geo.computeVertexNormals()
  const m=mesh(leaf,geo,i>10?'#b6cc63':color(index+i),0,0,0)
  m.material.side=T.DoubleSide
  bar(leaf,[0,2,4+outer*9],[0,38-outer*6,9+outer*16],1.12,'#cfe180')
 }
}
function chile(p,r){
 const points=[[0,-1.12],[.12,-1.06],[.25,-.72],[.39,.2],[.38,.64],[.3,.81],[.13,.89],[0,.85]]
 const g=new T.LatheGeometry(points.map(([a,b])=>new T.Vector2(a*r,b*r)),16)
 const a=g.attributes.position
 for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)+Math.pow(Math.max(0,-a.getY(i)/r),2)*r*.23)
 g.computeVertexNormals()
 mesh(p,g,'#34662b',0,0,0)
 bar(p,[0,.8*r,0],[-.12*r,1.21*r,0],.07*r,'#6e852c')
}
function fruit(p,w,d,h,pepper,chosen){
 let cols=Math.max(1,Math.floor((w-10)/67)),rows=Math.min(3,Math.max(1,Math.floor((d-7)/77)))
 for(let z=0;z<rows;z++)for(let i=0;i<cols;i++){
  let r=Math.max(1,Math.min(34,(w-10)/cols*.421,h*.315,(d-15)/2.12)),u=group(p,((i+.5)/cols-.5)*(w-9),r+9,d/2-r-9-z*77)
  u.rotation.z=(i%3-1)*.23
  if(pepper&&((i===0&&z===0&&chosen==='chile')||(i===cols-1&&z===0&&cols>1))){
   chile(u,r*.87)
  }else if(pepper){
   let c=['#df3927','#ffa51d','#a4bc35','#e6522d'][(z+i)%4]
   for(let j=0;j<4;j++)oval(u,r*.49*Math.sin(j*Math.PI*.5),r*.19,r*.49*Math.cos(j*Math.PI*.5),r*.53,r*1.15,r*.53,c)
   bar(u,[0,r,0],[9,r+19,0],5,'#537239')
  }else{
   oval(u,0,0,0,r*.91,r*1.03,r*.91,(i+z)%3===0?'#709c21':(i+z)%3===1?'#93b822':'#558827')
   oval(u,0,r*.95,0,4,3,4,'#577b28')
  }
 }
}
function produce(p,w,h,d,chosen,v,plan){
 const [length,panelHeight,thickness]=plan.panel
 const stalk=Math.max(40,Math.min(d-16,v.veg))
 const dx=w/4+9
 let size=Math.max(.08,Math.min(1,(w-62)/240,(h-7)/95))
 for(let i=0;i<6;i++){
   if(chosen==='turmeric'){
    if(i>=3&&d<188)continue
    const rhizome=group(p,-dx+(i%3-1)*36*size,19*size+7,d*.5-53-88*Math.floor(i/3))
    rhizome.rotation.y=-.11+i*.075
    for(let k=0;k<6;k++)oval(rhizome,Math.sin(k*.7)*6*size,0,k*11-27,13*size,13*size,12,k%2?'#b57537':'#ca8e48')
    continue
   }
   let len=Math.min(stalk-3,(i%3)*13+224)
   let m=cyl(p,-dx+(i%3-1)*38*size,24*size+7+Math.floor(i/3)*33*size,d*.5-len*.5-9,18*size,5*size,len,i%2?'#ec7725':'#ff8b18')
   m.rotation.x=Math.PI*.5
   cyl(p,m.position.x,m.position.y,d*.5-8,8*size,8*size,7,'#94aa40').rotation.x=Math.PI*.5
 }
 for(let i=0;i<7;i++){
  let x=dx+(i%3-1)*28*size,y=19*size+6+Math.floor(i/3)*25*size
  const front=d/2-8
  if(chosen==='celery'){
   cyl(p,x,y,front-stalk/2,14*size,8*size,stalk,i%2?'#a5ba58':'#b9cd68').rotation.x=Math.PI*.5
   cyl(p,x,y+9*size,front-stalk/2,5*size,3*size,stalk*.96,'#d9e899').rotation.x=Math.PI*.5
  }else{
   cyl(p,x,y,front-stalk/2-5,10*size,8*size,stalk-10,i%2?'#559537':'#78ad42').rotation.x=Math.PI*.5
   cyl(p,x,y,front-stalk*.19,10.2*size,10*size,stalk*.24,'#dce8b8').rotation.x=Math.PI*.5
   oval(p,x,y,front-14,11*size,11*size,14,'#ecedcc')
  }
 }
 box(p,0,9+panelHeight/2,0,thickness,panelHeight,length,'#d9e7e5',1,.72)
 for(let z of [-1,1]){
  const g=partGeom(v,'foot');g.rotateX(-Math.PI/2)
  const foot=mesh(p,g,'#65a693',0,6,z*(d/2-34))
  foot.name='Divider foot'
 }
}
function herb(p,b,v){
 let r=v.jar/2,ht=Math.min(122,b.h*.53)
 let ge=partGeom(v,'collar');ge.rotateX(-Math.PI/2)
 mesh(p,ge,'#488777',0,0,0)
 cyl(p,0,ht*.5,0,r,r,ht,'#d1f5f7',.28);cyl(p,0,ht,0,r+3,r+3,7,'#9ab7bf',.65)
 cyl(p,0,25,0,r-2,r-2,42,'#66b1ca',.35)
 for(let i=0;i<14;i++){
  let a=i*2.4,rad=(i/14)*b.w*.4,x=Math.cos(a)*rad,z=Math.sin(a)*rad,y=(b.h-22)*(1-(i%5)*.044)
  bar(p,[x*.13,9,z*.13],[x,y,z],2,color(i))
  for(let j=-1;j<=1;j++){let o=oval(p,x+j*10,y-Math.abs(j)*11,z,13,20,11,color(i+3));o.rotation.z=-j*.6}
 }
}
function pitcher(p,w,h,d){
 let cw=w*.83,cd=d*.74
 box(p,-w*.052,h*.47,-d*.105,cw,h*.91,cd,'#badce3',cw*.33,.56)
 box(p,-w*.052,h*.282,-d*.105,cw-13,h*.52,cd-9,'#6cb0ce',cw*.28,.65)
 box(p,-w*.052,h*.81,-d*.105,cw-12,h*.25,cd-15,'#f6faf8',cw*.24)
 box(p,-w*.052,h*.945,-d*.105,cw+2,h*.09,cd+7,'#fffdf5',12)
 box(p,-w*.052,h*.99,-d*.105,cw*.28,6,cd*.27,'#385f70',3)
 const a=[[0,.85,.195],[.24,.82,.44],[.27,.72,.46],[.27,.31,.45],[.18,.23,.4],[0,.22,.205]].map(x=>new V(x[0]*w,x[1]*h,x[2]*d))
 mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(a),16,Math.min(13,w/11),9,false),'#e8efe9',0,0,0)
}
function food(p,b,v,l){
 let {w,h,d,id}=b
 if(id==='water')return pitcher(p,w,h,d)
 if(id==='herbs')return herb(p,b,v)
 if(id==='leaves'){
  let num=b.h>200?2:1
  for(let i=0;i<num;i++){
   let hh=h/num-2,t=group(p,0,i*h/num,0);tray(t,w,hh,d,'#54875a',l.flex)
   let cols=w>=235?2:1,rows=Math.min(3,Math.max(1,Math.floor(d/100)))
   let s=Math.min(w/cols/150,hh/92,d/rows/132)
   for(let j=0;j<cols*rows;j++)lettuce(t,((j%cols+.5)/cols-.5)*w,6,d/2-(.5+Math.floor(j/cols))*d/rows,s,i+j)
  }return
 }
 if(id==='yogurt'){
  tray(p,w,36,d,'#436b91')
  for(let i=0;i<Math.min(l.capacity,v.cups,48);i++){
   let u=group(p,(i%l.lanes-(l.lanes-1)/2)*(v.cup+4),7+Math.floor(i/(l.lanes*l.rows))*v.ch,((l.rows-1)/2-Math.floor(i/l.lanes)%l.rows)*(v.cup+4))
   let r=v.cup*.5,ch=v.ch-5,c=['#315f83','#8a6798','#c37c78'][i%3]
   cyl(u,0,ch/2,0,r-3,r*.75,ch,'#fffdf0');cyl(u,0,ch,0,r,r,5,c)
   cyl(u,0,ch*.32,0,r*.87,r*.8,ch*.23,c)
   oval(u,0,ch*.7,r*.916,11,6,1.6,c)
  }return
 }
 if(id==='meat'){
  tray(p,w,Math.min(45,h*.5),d,'#994635')
  box(p,0,h*.48,0,w-19,h-16,d-18,'#bf756b',10)
  box(p,0,h-6,0,w-12,12,d-10,'#873e38',5)
  box(p,0,h-1,0,w*.33,3,d*.25,'#f1eee1',1);return
 }
 if(id==='long'){tray(p,w,h,d,'#bca25e',l.flex);produce(p,w,h,d,l.chosen,v,l);return}
 if(id==='citrus'||id==='peppers'){tray(p,w,h*.72,d,id==='citrus'?'#dfad40':'#db7c44');fruit(p,w,d,h,id==='peppers',l.chosen);return}
 if(id==='cheese'){
  tray(p,w,h,d,'#d2af54',l.flex)
  for(let i=0;i<3;i++)box(p,0,6+(i+.5)*(h-18)/3,0,w*(.72-.07*i),(h-20)/3,d*.78,['#ffa534','#ffe59b','#ffd264'][i],5);return
 }
 if(id==='first'){
  tray(p,w,h,d,'#669888',true)
  if(l.chosen==='sliced'){
   for(let ring=0;ring<7;ring++)cyl(p,0,29+ring*.55,d*.2,37-ring*5,33-ring*5,37,ring%2?'#f0efc9':'#bb759a')
   return
  }
  for(let j=0;j<2;j++)for(let i=0;i<5;i++)box(p,(j-.5)*w*.45,15+i*14,0,w*.4,12,d*.82,j%2?'#a6ca51':'#de6b42',5)
 }
}
function door(root,plan,v){
 let w=v.doors+32,height=plan.height
 box(root,0,height/2,-56,w+42,height+45,42,'#ced9d7',16)
 box(root,0,height/2,-34,w,height,18,'#f6f8f4',8)
 let cap=Math.max(1,Math.floor((w-44)/(v.bottle+6))),n=Math.min(v.bottles,plan.doorCapacity)
 for(let j=0;j<3;j++){
   let y=30+j*(height-30)/3, p=group(root,0,y,43)
   let r=v.bottle/2
   tray(p,w-20,Math.min(100,height/9),Math.max(112,v.bottle+15),'#829d99')
   let q=Math.min(n,cap,Math.ceil(n/(3-j)))
   for(let i=0;i<q;i++){
    let t=group(p,(i-(q-1)/2)*(v.bottle+6),6,0),c=['#ae4031','#c88e31','#603e2c','#6b8b47','#c35827'][(i+j*3)%5],h=Math.min(height*.212,100+((i*113+j*63)%110))
    cyl(t,0,h*.35,0,r,r*.92,h*.70,c);cyl(t,0,h*.775,0,r*.5,r,h*.15,c);cyl(t,0,h*.908,0,r*.48,r*.48,h*.145,c);cyl(t,0,h*.98,0,r*.55,r*.55,16,i%2?'#253f32':'#eee3c9');cyl(t,0,h*.35,0,r+1,r+1,h*.33,'#feecc1')
   }n-=q
 }
}
function shadow(p,x,y,z,w,d){
 const cc=document.createElement('canvas');cc.width=cc.height=96
 let c=cc.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'#172b2c77');g.addColorStop(.6,'#172b2c38');g.addColorStop(1,'#172b2c00');c.fillStyle=g;c.fillRect(0,0,96,96)
 let t=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(cc),transparent:true,depthWrite:false}));p.add(t);t.rotation.x=-Math.PI/2;t.position.set(x,y,z);t.userData.shade=true
}
export function makeFridge(root,v,l,view){
 const {height:H,W,depth:D}=l,sp=view==='open',units=[]
 if(view==='door'){const unit=group(root);door(unit,l,v);units.push({unit,id:'sauces',pin:new V(0,H*.5,110),base:0,slide:0});return units}
 let boxcol='#e3ebe8',rail='#c6d4d1'
 const cabinet=group(root),shelves=[]
 {
  box(cabinet,0,H/2,-D/2-12,W+56,H+50,25,boxcol,10)
  box(cabinet,0,H/2,-D/2+2,W+2,H+4,9,'#cddad9',4)
  for(let u of [-1,1]){
   box(cabinet,u*(W/2+14),H/2,0,28,H+38,D+12,'#f6faf6',12)
   box(cabinet,u*(W/2+13),H/2,D/2+5,22,H+28,9,'#b1c4be',3)
  }
  for(let y of [-15,H+15])box(cabinet,0,y,0,W+56,30,D+20,'#f4f8f6',11)
  box(cabinet,0,H-12,-D*.26,W*.36,23,D*.39,'#eaf0e8',9)
  for(let i=-5;i<=5;i++)box(cabinet,12*i,H-61,9-D/2,6,29,6,'#91a8a5',2)
  shadow(cabinet,0,-32,0,W*1.9,D*2.1)
 }
 const finish=[]
 cabinet.traverse(obj=>{if(obj.isMesh){
  obj.material.userData.fadeSurface=obj.material.opacity===1
  finish.push([obj.material,obj.material.opacity])
 }})
 for(let [i,y] of [0,...l.shelves.slice().reverse()].entries()){
  const shelf=group(root,0,y,0)
  box(shelf,0,-6,0,W,10,D-9,'#c4dedc',3,.65)
  box(shelf,0,-6,D/2-5,W,12,16,rail,3)
  box(shelf,0,-2,D/2+3,W,3,3,'#f5feff',1)
  if(!l.flex&&i===0)box(shelf,0,v.base/2,0,9,v.base,v.dd,'#c7d6d4',4,.72)
  shelves.push({shelf,y,i})
 }
 for(let b of l.boxes){
  let k=l.shelves.filter(s=>s<=b.y).length
  let x=b.x-W/2+b.w/2, y=b.y, z=D/2-b.front-b.d/2

  let unit=group(root,x,y,z);unit.userData.bin=b.id
  food(unit,b,v,l)
  shadow(unit,0,.4,0,b.w*1.17,b.d*1.18)
  if(l.issues.find(o=>o.id===b.id)){
   let edges=new T.EdgesGeometry(new T.BoxGeometry(b.w,b.h,b.d)),highlight=new T.LineSegments(edges,new T.LineBasicMaterial({color:0xb03c0a}))
   highlight.position.y=b.h/2;unit.add(highlight)
  }
  units.push({unit,k,x,y,z,base:z,slide:Math.min(b.d*.61,180),id:b.id,pin:new V(0,Math.max(18,b.h*.32),b.d/2+6)})
 }
 units.spread=amount=>{
  const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t))
  const slide=smooth(amount/.37),gap=smooth((amount-.23)/.77)
  cabinet.position.z=-slide*D*1.13;cabinet.visible=slide<1
  for(const [m,alpha] of finish){
   m.opacity=alpha*(1-slide)
   m.transparent=m.opacity<1;m.depthWrite=!m.transparent
  }
  for(const {shelf,y,i} of shelves){
   shelf.position.y=y+(i-1.5)*116*gap;shelf.visible=i>0||slide>.005
  }
  for(const u of units){
   u.unit.position.x=u.x*(1+.29*gap)
   u.unit.position.y=u.y+(u.k-1.5)*116*gap
   const last=u.base
   u.base=u.z+gap*28;u.unit.position.z+=u.base-last
  }
 }
 units.spread(sp?1:0)
 return units
}


// A dry rack is separate from the cold cabinet. Both are measured in millimeters.
function bulb(p,x,z,r,isGarlic,index){
 const root=group(p,x,9,z)
 root.rotation.y=index*1.55
 const rings=isGarlic?9:1
 if(isGarlic){
  for(let i=0;i<rings;i++){
   const a=i*Math.PI*2/rings,seg=group(root,Math.sin(a)*r*.49,0,Math.cos(a)*r*.49)
   seg.rotation.y=a
   const lobe=oval(seg,0,.81*r,0,r*.36,r*.78,r*.48,['#efe3be','#e4cfbb','#fff4d6'][i%3])
   lobe.rotation.x=-.23
  }
  cyl(root,0,r*1.02,0,r*.085,r*.54,r*1.94,'#e4d6b0')
 }else{
  const shape=[[0,0],[.22,.035],[.55,.13],[.81,.32],[.95,.62],[.99,.91],[.94,1.15],[.79,1.38],[.44,1.61],[.16,1.83],[.1,2],[0,2.04]]
  const col=['#bd6c27','#cf8c38','#d69d4a','#b85c2b'][index%4]
  const g=new T.LatheGeometry(shape.map(([a,b])=>new T.Vector2(a*r,b*r)),32)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const f=1+.017*Math.sin(9*Math.atan2(pos.getX(i),pos.getZ(i)))
   pos.setXYZ(i,pos.getX(i)*f,pos.getY(i),pos.getZ(i)*f)
  }
  g.computeVertexNormals()
  mesh(root,g,col,0,0,0)
  for(let i=0;i<4;i++)bar(root,[0,1.85*r,0],[Math.sin(i*2)*.18*r,(2.05+.08*(i%2))*r,Math.cos(i*2)*.12*r],r*.038,'#bc8538')
 }
}
export function makePantry(root,l){
 const units=[],W=l.W,D=l.depth,H=l.height,oak='#bd8553',brass='#ad8753'
 const rack=group(root)
 for(let y of [-10,H+10]){
  box(rack,0,y,0,W+48,20,D+10,oak,4)
  box(rack,0,y+1,D/2+5,W+42,8,1,'#cb9560')
 }
 for(let side of [-1,1])for(let end of [-1,1]){
  cyl(rack,side*(W/2+10),H/2,end*(D/2-13),7,7,H+64,brass)
  for(let y of [-9,H+11])cyl(rack,side*(W/2+10),y,end*(D/2-13),10,10,24,'#826843')
 }
 for(let y of [26,41])bar(rack,[-W/2-10,y,-D/2+13],[W/2+10,y,-D/2+13],3,brass)
 shadow(rack,0,-34,0,W*1.76,D*1.4)
 for(const {id,x,w,d,h} of l.boxes){
  const g=group(root,x+w/2-W/2,0,0),garlic=id==='garlic'
  const color=garlic?'#4b6659':'#48554e'
  box(g,0,3,0,w,6,d,color,3)
  for(const s of [-1,1]){
   for(const y of [10,h-5]){
    box(g,0,y,(d/2-3)*s,w,9,6,color,2)
    box(g,(w/2-3)*s,y,0,6,9,d,color,2)
   }
   for(let z=-d/2+7;z<d/2-4;z+=22)box(g,(w/2-3)*s,h/2,z,4,h-12,3,color,1)
   for(let t=-w/2+7;t<w/2-4;t+=22)box(g,t,h/2,(d/2-3)*s,3,h-12,4,color,1)
  }
  box(g,0,h-7,d/2-2,Math.min(80,w*.6),15,10,'#d7a36b',4)
  const size=garlic?55:79,nx=Math.max(1,Math.floor((w-16)/size)),nz=Math.max(1,Math.floor((d-16)/size))
  const r=Math.min(size-4,(w-16)/nx-1,(d-16)/nz-1)*.5
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)bulb(g,((i+.5)/nx-.5)*(w-16),((j+.5)/nz-.5)*(d-16),r*(.92+(i+j)%3*.04),garlic,j*nx+i)
  units.push({unit:g,base:0,slide:d*.64,id,pin:new V(0,h*.62,d/2+10)})
 }
 return units
}
