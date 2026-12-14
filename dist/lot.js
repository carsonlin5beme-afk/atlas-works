import * as T from './lib/three.module.min.js'
import {box as b,group as g,cyl as cy,wood,shade,mat,vec,pi,half,mesh,bar,textPlate} from './geometry.js'
export const finishes=[
 ['Cedar','#ce8750',7.5,'Pre-cut timber faces. Confirm the actual surface mass, movement and finish with your supplier.'],
 ['Painted ply','#3c817d',9,'Use factory-cut panels and make a reusable hardware jig in the shop. Check the specified sheet grade and coating.'],
 ['Aluminum','#91a3ae',4.2,'Order folded skins from a sheet-metal supplier. The compact mill can make small sample gauges.']
]
export const initialLot=()=>({cols:5,rows:4,tiles:[6,7,8,11,12,13],finish:0,fix:true,kg:7.5})
export function neighbors(cell,p){
 const x=cell%p.cols,z=Math.floor(cell/p.cols)
 return [z?cell-p.cols:-1,x>0?cell-1:-1,z+1<p.rows?cell+p.cols:-1,x+1<p.cols?cell+1:-1]
}
export function connected(tiles,p){
 if(!tiles.length)return false
 const visited=new Set([tiles[0]])
 for(let n of visited)for(let t of neighbors(n,p))if(tiles.includes(t))visited.add(t)
 return visited.size===tiles.length
}
export function valid(p){
 return !!p&&[4,5,6].includes(p.cols)&&[3,4,5].includes(p.rows)&&Array.isArray(p.tiles)&&new Set(p.tiles).size===p.tiles.length&&p.tiles.every(x=>Number.isInteger(x)&&x>=0&&x<p.cols*p.rows)&&connected(p.tiles,p)&&[0,1,2].includes(p.finish)&&typeof p.fix==='boolean'&&Number.isFinite(p.kg)&&p.kg>=.1&&p.kg<=200
}
export function takeoff(p){
 const edges=[]
 for(const cell of p.tiles)neighbors(cell,p).forEach((target,side)=>{if(!p.tiles.includes(target))edges.push({cell,side})})
 const door=edges.filter(q=>q.side===2).sort((a,b)=>b.cell-a.cell)[0]
 door.door=true
 const window=edges.filter(q=>q.side===0).sort((a,b)=>a.cell-b.cell)[0]
 window.window=true
 const area=p.tiles.length*16,wall=edges.length*32-21-9,meters=wall*.3048**2,mass=meters*p.kg
 return {edges,area,wall,meters,mass,weight:mass*9.81,plates:p.fix?edges.length*2:0,perimeter:edges.length*4}
}
function plant(o,x,z,h,tree=false){
 const a=g(o,x,0,z)
 shade(a,0,.057,0,2.53,2.12,.35)
 if(tree)cy(a,'#73452e',0,h*.3,0,.126,h*.6,'y',8,.22)
 for(let i=0;i<5;i++){
  const r=i*pi*.4
  const obj=mesh(a,new T.DodecahedronGeometry(h*(tree?.212:.36),0),['#63975e','#438463','#93b769','#365d46','#71a657'][i],Math.cos(r)*h*.18,(tree?.643:.42)*h+i*h*.041,Math.sin(r)*h*.16)
  obj.scale.y=1.39
 }
}
function skinFace(skin,finish,woodC,x,y,w,h){
  const accent=finishes[finish][1]
  const count=finish===0?Math.max(1,Math.round(w*2)):1
  for(let i=0;i<count;i++){
   const X=x-w*.5+(i+.5)*w/count
   b(skin,accent,X,y,-.221,w/count-.012,h-.019,.113,.012)
   if(finish===0)b(skin,woodC,X,y,-.281,w/count-.051,h-.029,.017)
  }
  if(finish===2)for(let i=0;i<w/.27;i++)b(skin,'#677a86',x-w/2+.097+i*.27,y,-.295,.043,h-.026,.054)
}
function panel(parent,p,edge,parts,detail=false){
 const woodC=wood(),dark='#6c4933',slate='#233d47',light='#fcf3dd',accent=finishes[p.finish][1]
 const frame=g(parent),skin=g(parent),inside=g(parent),irons=g(parent)
 const add=(obj,x,y,z)=>{const original=obj.position.clone(),delta=vec(x,y,z);parts.push(f=>obj.position.copy(original).addScaledVector(delta,f))}
 add(skin,0,.48,detail?-1.4:-.8)
 add(inside,0,.22,detail?1.65:1.04)
 add(irons,detail?.25:.08,0,detail?2.63:1.71)
 add(frame,0,.17,0)
 const window=edge.window,door=edge.door,dist=door||window?1.582:1.87
 for(const s of [-1,1])b(frame,woodC,dist*s,4,0,.164,7.68,.301,.013)
 if(!window&&!door)b(frame,woodC,0,4,0,.144,7.68,.29,.012)
 for(const y of (door?[7.11,7.92]:window?[.08,2.91,6.09,7.92]:[.08,7.92]))b(frame,woodC,0,y,0,3.952,.16,.326,.013)
 function cover(x,y,w,h){
  skinFace(skin,p.finish,woodC,x,y,w,h)
  b(inside,window?light:p.finish===0?'#f4e1bc':accent,x,y,.161,w-.033,h-.025,.056,.012)
  if(!window&&!door&&p.finish===0)for(let i=-3;i<=3;i++)b(inside,'#d9b992',i*.52,y,.228,.017,h-.07,.012)
 }
 if(window||door){
  for(let j of [-1,1])cover(j*1.75,4,.5,8)
  cover(0,door?7.5:7,3,door?1:2)
  if(window){
   cover(0,1.5,3,3)
   b(frame,mat('#80bcc9',{transparent:true,opacity:.47,depthWrite:false}),0,4.5,.02,2.92,2.94,.06)
   for(let x of [-1.47,0,1.47])b(frame,slate,x,4.5,.12,.084,3.02,.214)
   for(let y of [3.05,4.5,5.96])b(frame,slate,0,y,.125,3.02,.092,.223)
   b(inside,dark,0,2.978,.345,3.319,.144,.569,.019)
  }
 }else {cover(0,4,4,8);b(inside,dark,0,.19,.241,3.95,.261,.091)}
 b(frame,dark,0,8.042,0,4,.107,.49,.014)
 if(p.fix)for(let s of [-1,1]){
  const q=g(irons,s*dist,7.65,.235)
  b(q,slate,0,0,0,.155,.579,.069,.017)
  b(q,slate,-s*.202,.22,0,.508,.138,.065,.017)
  for(let [x,y] of [[0,-.181],[0,.128],[-s*.285,.22]])cy(q,'#dce1e0',x,y,.041,.041,.046,'z',8)
 }
}
export function lotScene(root,p,mode){
 const nodes=[],parts=[],take=takeoff(p),plan=mode==='plan',detail=mode==='panel'
 if(detail){
  shade(root,0,-.024,0,6.1,3.46,.42)
  panel(root,p,{},parts,true)
  return {nodes,dims:[],bounds:[[-2.27,-.15,-1.75],[2.36,8.67,2.99]],target:vec(0,4,.2),dir:vec(.93,.46,1.1),framing:1.02,spread:f=>parts.forEach(fn=>fn(f))}
 }
 const W=p.cols*4,D=p.rows*4
 const lawn=g(root)
 b(lawn,'#846447',0,-.596,0,W+4,1.28,D+4,.37)
 b(lawn,'#8eaa69',0,-.131,0,W+4.1,.439,D+4.08,.2)
 b(lawn,'#a5bf76',0,.104,0,W+4.05,.144,D+4.03,.073)
 const tree=g(root,0,.176,0)
 if(!plan){
  for(let j of [-1,1]){
   plant(tree,j*(W/2+1.02),-D/2-.81,4.27+(j+.93)*.65,true)
   plant(tree,j*(W/2+1.19),D/2-.22,1.63)
   plant(tree,j*(W/2-.48),D/2+1.04,.95)
   plant(tree,j*(W/2+1.06),-.68,1.39)
  }
  for(let i=0;i<6;i++)plant(tree,-W/2+2+i*1.62,-D/2-1.2,1.04+.25*(i%3))
 }
 const timber=wood()
 for(let j=0;j<p.rows*p.cols;j++){
  const active=p.tiles.includes(j),x=(j%p.cols+.5)*4-W/2,z=(Math.floor(j/p.cols)+.5)*4-D/2
  const tile=g(root,x,.19,z)
  nodes.push({obj:tile,hidePin:true,id:'tile'+j,label:'Plot tile '+(j+1),center:vec(x,0,z),tag:vec(x,.65,z)})
  if(!active){
   const allowed=neighbors(j,p).some(k=>p.tiles.includes(k))
   b(tile,allowed?'#bed397':'#aac57f',0,.018,0,3.87,.04,3.87,.02)
   if(allowed)for(let r=0;r<2;r++)b(tile,'#eaf1cd',0,.065,0,r?.728:.126,.035,r?.126:.728,.017)
   continue
  }
  b(tile,'#65686a',0,.222,0,3.99,.44,3.99,.052)
  const floor=g(tile,0,.449,0,j%2*half)
  for(let i=0;i<7;i++){
   const plank=b(floor,timber,0,.062,(i-3)*.57,3.981,.128,.555,.016)
   parts.push(f=>plank.position.y=.062+f*(.19+.034*(i%2)))
  }
  for(let edge of take.edges.filter(e=>e.cell===j)){
   const r=[0,half,pi,-half][edge.side],place=g(tile,-Math.sin(r)*1.97,.584,-Math.cos(r)*1.97,r)
   const cut=plan||edge.side>=2&&mode!=='closed'
   if(cut){
    if(edge.door){for(const s of [-1,1])b(place,'#395553',s*1.75,.28,0,.45,.55,.36,.021)}
    else b(place,edge.window?'#529bad':finishes[p.finish][1],0,.216,0,3.99,.432,.383,.024)
    continue
   }
   panel(place,p,edge,parts)
   parts.push(f=>place.position.y=.584+f*1.072)
  }
  if(mode==='closed'){
   const top=g(tile,0,8.736,0)
   b(top,'#394d56',0,.071,0,4,.27,4,.026)
   for(let x=-2;x<2;x+=.8)b(top,'#66818b',x+.03,.246,0,.059,.092,3.99)
   parts.push(f=>top.position.y=8.736+3.64*f)
  }
 }
 return {nodes,tiles:true,dir:plan?vec(0,1,.0001):vec(.63,.867,1),target:vec(0,2,0),framing:1.035,bounds:[[-W/2-2.8,-1.26,-D/2-2.35],[W/2+2.8,plan?1.35:mode==='closed'?12.9:10.4,D/2+2.35]],dims:[],spread:f=>parts.forEach(fn=>fn(f))}
}

// Independent of frame rate and play direction. Time is physical elapsed time
// from release. The final sample is the limit immediately before contact.
export function fall(feet,f,density){
 const g=9.81,H=feet*.3048,duration=Math.sqrt(2*H/g)
 const progress=Math.max(0,Math.min(1,f)),time=duration*progress
 const height=H*(1-progress*progress),speed=g*time,mass=32*.3048**2*density
 return {height,speed,time,duration,mass,initial:mass*g*H,potential:mass*g*height,kinetic:.5*mass*speed**2}
}
export function gravityScene(root,feet){
 const dark='#26394a',slate='#475f72',pale='#dce4e6',orange='#fe5717'
 const cases=[],timber=wood()
 const base=g(root,0,-.64,0)
 b(base,dark,0,0,0,17.83,1.04,3.64,.16)
 b(base,slate,0,.53,0,17.7,.16,3.48,.05)
 shade(root,0,-1.24,0,21,5.5,.65)
 const rule=g(root,-8.25,0,.15)
 b(rule,dark,0,feet*.5,-.5,.56,feet+.18,.16,.04)
 for(let j=0;j<=feet*4;j++){
  const major=j%4===0
  b(rule,major?orange:pale,.1,j/4,-.402,major?.36:.18,major?.056:.028,.031)
 }
 for(let i=0;i<3;i++){
  const x=-5.05+5.23*i
  const col=g(root,x,0,0)
  const body=g(col,0,feet,0,pi)
  body.name='Skin '+i
  skinFace(body,i,timber,0,4,4,8)
  b(col,pale,0,-.085,.15,4.57,.17,1.17,.032)
  for(const side of [-1,1]){
   b(col,slate,side*2.23,feet/2,-.62,.146,feet+.15,.166,.04)
   b(col,pale,side*2.23,feet/2,-.52,.051,feet+.15,.04)
   b(col,orange,side*2.23,feet,-.52,.271,.124,.194,.021)
  }
  const marker=g(col,0,feet,-.32)
  for(const side of [-1,1])b(marker,orange,side*2.23,.095,.374,.278,.124,.228,.022)
  textPlate(col,0,-.64,1.84,3.87,.663,finishes[i][0],dark)
  const shadow=shade(col,0,.012,.15,5.67,1.68,.65)
  cases.push({body,shadow,marker})
 }
 const dims=[[[-9.18,0,0],[-9.18,feet,0],feet+' ft']]
 const spread=f=>{
  const remaining=fall(feet,f,1).height/.3048
  for(const {body,marker,shadow} of cases){
   body.position.y=remaining-.0095
   marker.position.y=remaining
   shadow.material.opacity=.18+.52/(1+remaining)
  }
 }
 spread(0)
 return {spread,nodes:[],dims,bounds:[[-9.74,-1.3,-1.82],[9.44,8+feet,1.88]],dir:vec(.38,.225,1),target:vec(0,4+feet*.5,0),framing:1.09}
}
