import * as T from './lib/three.module.min.js'
import {group as g,box as b,cyl as cy,pi,half,vec,mat,wood,bar,shade,ring,pipe,textPlate,board,mesh} from './geometry.js'
import {outline,wall} from './factory.js'
import {equipment,station,active,rooms} from './works-data.js'
const ink='#202b39',rubber='#0f161e',pale='#ecf1f5',orange='#f75516',yellow='#ffb03d',blue='#24455f',mint='#159f92',metal='#9eafbe',slate='#526377'
const steel=()=>mat('#b9cad5',{metalness:.57,roughness:.34})
const light=c=>new T.MeshBasicMaterial({color:c})
const glass=(c='#607679',opacity=.42)=>mat(c,{transparent:true,opacity,depthWrite:false,side:T.DoubleSide})
import {drawStation} from './instruments.js'
export {drawStation,machineView} from './instruments.js'
export const footprints=[[-7,-5,10,10],[1.5,-5,7,10],[8.5,-5,7,10],[-6,5,12,10],[6,5,12,10]]
export function workshop(root,p,stage,flat,only=-1){
 const nodes=[],flags=[]
 b(root,slate,0,-.287,0,24.33,.536,20.33,.067)
 b(root,metal,0,-.119,0,24.362,.127,20.365)
 for(const [i,[x,z,w,d]] of footprints.entries()){
  const color=rooms[i][3]
  b(root,only===i?'#bae1dc':['#d0e3e2','#e1e3ed','#e8e2ed','#eee2d4','#d8e1e9'][i],x,-.027,z,w,.062,d)
  for(let s=1;s<w;s+=1)b(root,'#c5ccce',x-w/2+s,.005,z,.012,.003,d)
  for(let s=1;s<d;s+=1)b(root,'#c5ccce',x,.005,z-d/2+s,w,.003,.012)
  const label=(i+1)+'   /   '+rooms[i][0].toUpperCase()
  const at=[[ -8.3,-1.11],[1.43,-.98],[8.54,-.93],[-5.64,5.69],[5.22,9.12]][i]
  textPlate(root,at[0],.029,at[1],flat?4.6:5.08,.81,label,color,'#ffffff',true)
  if(i===2&&(!p.steel||stage<5))textPlate(root,8.48,.02,-5.67,4.79,.779,'RESERVED',pale,slate,true)
 }
 function partition(x,z,w,r=0,h=.84){
  const seg=g(root,x,0,z,r)
  b(seg,'#f6f8fa',0,h/2,0,w,h,.168,.015)
  b(seg,slate,0,h,0,w,.056,.19)
  b(seg,metal,0,.079,0,w,.138,.178)
 }
 partition(-2,-5,10,half);partition(5,-5,10,half)
 partition(0,5,10,half)
 partition(-7,0,10);partition(7.8,0,8.4)
 partition(-1,0,2)
 partition(12,-7.5,5,half);partition(12,3.97,12.06,half)
 partition(-11.75,10,.5,0,.29);partition(-3.81,10,8.38,0,.29);partition(8,10,8,0,.29)
 // Define both views in world Z coordinates. A +90° rotation maps
 // the side wall's local X to negative Z.
 const westSegments=[[-10,-4],[-.32,10]]
 if(!flat){
  const back=g(root,0,0,-10),side=g(root,-12,0,0,half)
  wall(back,24,false)
  for(const [lo,hi] of westSegments){
   const span=hi-lo,segment=g(side,-(lo+hi)/2)
   if(lo>=-1)wall(segment,span,true)
   else{
    b(segment,'#d6dfe6',0,3.64,-.126,span,7.28,.245)
    b(segment,slate,0,7.28,-.11,span,.106,.278)
   }
  }
  const opening=[westSegments[0][1],westSegments[1][0]]
  b(side,slate,-(opening[0]+opening[1])/2,7.04,-.1,opening[1]-opening[0]+.36,.43,.26)
  flags.push(back,side)
  for(const [x,color,label] of [[-7,rooms[0][3],'01    PRINT'],[1.45,rooms[1][3],'02    DESIGN'],[8.53,rooms[2][3],'03    METAL  AM']]){
   textPlate(back,x,5.79,.088,3.22,.67,label,color)
  }
  for(let x of [-2,5]){b(back,slate,x,3.6,.12,.179,7.28,.294);b(back,pale,x,3.63,.291,.074,7.27,.103)}
 }else{partition(0,-10,24);for(const [lo,hi] of westSegments)partition(-12,(lo+hi)/2,hi-lo,half)}
 for(const [id,v] of Object.entries(equipment)){
  const [w,d,h]=station(p,id).size,[x,z,r]=v.at
  if(!active(p,id,stage)){
   if(['lathe','large'].includes(id)){
    const empty=g(root,x,.018,z,r)
    outline(empty,w,d,metal)
    textPlate(empty,0,.025,0,w*.77,.532,id==='lathe'?'TURNING  +':'LARGE  +','#edf1f4',slate,true)
   }
   continue
  }
  const o=g(root,x,0,z,r),c=rooms[v.room][3]
  const focus=outline(o,w+.17,d+.17,light(orange),.048,.143);focus.visible=false
  outline(o,w+.17,d+.17,flat?c:pale,.027,.055)
  if(!flat){
   shade(o,0,.026,.12,w*1.35,d*1.54,.57);drawStation(o,id,p)
  }else{
   b(o,c,0,.219,0,w,.41,d,.049)
   b(o,pale,0,.44,d/2-.159,w-.34,.04,.11)
  }
  nodes.push({id,label:v.label,obj:o,tag:vec(x,flat?.477:h+.03,z+(flat?0:.17)),center:vec(x,h*.48,z),focus,dir:vec(.31,.61,1).applyAxisAngle(vec(0,1,0),r),span:Math.max(w,h,d)*1.43})
 }
 return {nodes,flags,room:[24,20],dir:flat?vec(0,1,.0001):vec(.53,.859,1),target:vec(0,1.88,0),dims:[[[-12,.1,10.69],[12,.1,10.69],'24 ft'],[[12.75,.1,-10],[12.75,.1,10],'20 ft']]}
}
// Cutaway of a separate, illustrative solar canopy. AC energy is computed in works-data.
export function energyView(root,p,day){
 const deck=g(root)
 const panels=p.solar*2.5,rows=Math.max(1,panels/5),z0=-2.7
 b(deck,metal,0,-.155,0,16.2,.32,12.74,.13)
 b(deck,'#e2e6e5',0,.016,0,16,.053,12.62)
 for(let j=-7;j<=7;j++)b(deck,'#c0cbd1',j,.044,0,.014,.01,12.51)
 for(let j=-6;j<=6;j++)b(deck,'#c0cbd1',0,.044,j,16,.01,.014)
 const panelGroup=g(deck,-1.79,3.82,z0);panelGroup.rotation.x=.35
 if(panels){
  for(let sx of [-1,1])for(let sz of [-1,1]){
   const x=-1.79+sx*4.55,z=z0+sz*(rows*.544-.43),h=3.5-(z-z0)*.36
   b(deck,slate,x,h*.5,z,.165,h,.17);b(deck,ink,x,.108,z,.49,.161,.46)
   bar(deck,metal,[x,h-.75,z],[x-sx*1.02,h+.07,z],.066)
  }
  for(let j=0;j<rows;j++){
   const z=(j-(rows-1)*.5)*1.175
   b(panelGroup,slate,0,-.195,z,11.29,.184,.137)
   for(let i=-2;i<=2;i++){
    const a=g(panelGroup,i*2.24,0,z)
    b(a,metal,0,0,0,2.206,.107,1.146,.022)
    board(a,0,.056,0,2.13,1.072,(ctx,W,H)=>{
     const gradient=ctx.createLinearGradient(0,0,W,H);gradient.addColorStop(0,'#285484');gradient.addColorStop(.62,'#10294e');gradient.addColorStop(1,'#296298')
     ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H)
     for(let j=0;j<13;j++){ctx.fillStyle='#8aafc4';ctx.fillRect(W*j/12,0,2,H)}
     for(let j=0;j<7;j++)ctx.fillRect(0,H*j/6,W,2)
     ctx.fillStyle='#a9cbdd5e'
     for(let j=0;j<36;j++)ctx.fillRect(W*(j+.5)/36,0,1.4,H)
    },blue,true)
   }
  }
  shade(deck,-1.32,.051,z0+.49,13,rows*1.635,.43)
 }
 // Cabinet, battery modules and a small representation of the workshop.
 const inverter=g(deck,5.82,0,-3.48)
 b(inverter,slate,0,1.86,0,2.39,3.67,.923,.083)
 b(inverter,pale,0,1.96,.456,2.256,3.21,.165,.054)
 b(inverter,ink,0,2.66,.565,1.73,.79,.068,.031)
 for(let i=0;i<7;i++)b(inverter,metal,0,.64+.114*i,.556,1.45,.06,.084)
 for(let k=0;k<3;k++)cy(inverter,k===0?mint:yellow,-.52+k*.51,1.86,.594,.101,.08,'z')
 const storage=g(deck,4.911,0,2.99),bars=[]
 if(!p.batteries)outline(storage,4.9,1.56,metal,.075)
 for(let j=0;j<p.batteries;j++){
  const port=g(storage,(j-(p.batteries-1)/2)*2.38,0,0)
  b(port,slate,0,1.807,0,2.111,3.55,.893,.126)
  b(port,pale,0,1.807,.372,2.132,3.54,.372,.132)
  b(port,ink,0,1.737,.554,1.38,2.093,.039,.032)
  for(let i=0;i<10;i++){let cell=b(port,slate,0,.857+.192*i,.59,1.12,.137,.038,.015);cell.material.userData.signal=true;bars.push({cell,i})}
  textPlate(port,0,3.138,.572,1.46,.25,'13.5   kWh',pale,ink)
 }
 const shop=g(deck,-4.1,.056,3.68)
 b(shop,slate,0,.152,0,5.491,.318,3.87,.03)
 b(shop,pale,0,1.529,-1.75,5.451,2.873,.22)
 b(shop,pale,-2.62,1.53,0,.194,2.89,3.66)
 b(shop,slate,0,2.98,-1.771,5.5,.12,.268)
 if(active(p,'mill')){const m=g(shop,-1.28,.321,-.17);m.scale.setScalar(.392);drawStation(m,'mill',p)}
 if(active(p,'large')){const print=g(shop,1.19,.31,-.085);print.scale.setScalar(.392);drawStation(print,'large',p)}
 else if(active(p,'prusa')){const print=g(shop,1.19,.31,-.085);print.scale.setScalar(.392);drawStation(print,'prusa',p)}
 const pulse=new T.SphereGeometry(.124,12,8)
 function link(path,col){
  const curve=new T.CatmullRomCurve3(path.map(pt=>vec(...pt)))
  pipe(deck,'#8495a1',curve,.071,26,8)
  const tint=light(col),balls=Array.from({length:7},()=>mesh(deck,pulse,tint))
  return (f,kw)=>balls.forEach((m,i)=>{m.visible=Math.abs(kw)>.001;m.scale.setScalar(.72+Math.min(1.2,Math.abs(kw)/4));curve.getPointAt((i/7+(kw>0?f:1-f)*12)%1,m.position)})
 }
 const sunline=panels?link([[3.6,3.71,-2.5],[4.28,3.34,-2.5],[4.54,2.35,-2.91],[5.67,2.3,-3.11]],'#ffb632'):null
 const battline=p.batteries?link([[6.05,.22,-3.22],[6.39,.2,-1.42],[6.44,.2,1.45],[5.79,.2,2.96],[4.9,.24,3.08]],'#00bea2'):null
 const supply=link([[5.26,.184,-3.22],[3.675,.175,-1],[.341,.188,1.324],[-.38,.194,3.882],[-1.58,.2,3.903]],'#ff5416')
 const grid=link([[7.9,.186,-5.91],[7.581,.214,-4.23],[6.428,.213,-3.611]],'#774dce')
 const sky=mesh(deck,new T.SphereGeometry(.524,24,16),light('#ffb735'))
 const meter=light('#6ae1cc')
 b(inverter,meter,0,2.72,.609,1.28,.135,.033)
 const label=(x,y,z,w,t,col)=>textPlate(deck,x,y,z,w,.563,t,col)
 label(-4.14,.291,5.664,3.87,'WORKSHOP',ink)
 if(panels)label(-1.78,3.87-rows*.197,z0+rows*.56,3.148,p.solar+' kW   /   '+panels+' PV',blue)
 label(5.82,3.45,-2.92,2.164,'GRID',slate)
 label(4.91,.364,4.12,3.37,p.batteries?day.store+' kWh':'NO STORAGE',p.batteries?'#12766d':slate)
 let shown=-1
 const spread=f=>{
  const r=day.rows[Math.min(23,Math.floor(f*24))]
  sunline?.(f,r.solar);battline?.(f,r.charge-r.out);supply(f,r.load);grid(f,r.grid)
  const angle=pi*(f-.25)*2
  sky.visible=r.h>=6&&r.h<18;sky.position.set(-1.49-6*Math.cos(angle),4.68+2.37*Math.sin(angle),-5.52)
  if(shown===r.h)return
  shown=r.h
  meter.color.set(r.grid>.01?'#a287ed':'#6ae1cc')
  for(const {cell,i} of bars)cell.material.color.set(i<p.reserve/10?'#de9b42':i+.5<10*(r.soc/(day.store||1)+p.reserve/100)?'#39d9b7':'#485668')
 }
 spread(.5)
 return {spread,dir:vec(.48,.74,1),target:vec(0,2.46,0),bounds:[[-8,0,-6.37],[8,6.25,6.37]],framing:1.08,nodes:[],dims:[]}
}
