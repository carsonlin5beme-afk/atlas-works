import * as T from './lib/three.module.min.js'
import {box as b,cyl as cy,mat,mesh,ring,pipe,vec,group as g,pi,half,shade,textPlate,cradleGeometry,cradleSize} from './geometry.js'
const black='#101b25',gray='#697b8c',blue='#27394b',smoke='#425461',white='#eff2f4',steel='#b4c3cd',orange='#fa4a0c',copper='#c16d29'
const M=(c,op)=>mat(c,{transparent:true,side:T.DoubleSide,opacity:op,depthWrite:false})
function restMesh(o,p){
 let m=mesh(o,cradleGeometry(p.diam,p.gap),orange)
 m.geometry.translate(0,0,-19);return m
}
function pipeTube(o,r1,r2,h,y,c){
 const geo=new T.CylinderGeometry(r1,r2,h,80,1,true)
 return mesh(o,geo,c,0,y,0)
}
function blades(o){
 cy(o,steel,0,.05,0,1.02,.095,'y',64)
 cy(o,black,0,.11,0,.34,.23)
 for(let i=0;i<14;i++){
  let l=g(o,0,0,0,pi*i/7)
  let shape=new T.Shape()
  shape.moveTo(.26,0);shape.bezierCurveTo(.72,0,.70,.31,.809,.53);shape.lineTo(.846,.492)
  shape.bezierCurveTo(.75,.254,.73,-.079,.26,-.05);shape.closePath()
  let f=mesh(l,new T.ExtrudeGeometry(shape,{depth:.234,bevelEnabled:false,curveSegments:7}),gray,0,.32,0)
  f.rotation.x=half
 }
 cy(o,steel,0,.43,0,.17,.55)
 cy(o,blue,0,.534,0,.56,.19,'y',48)
 cy(o,black,0,.838,0,.391,.69)
 for(let j=0;j<14;j++){
  const a=g(o,0,.836,0,j*pi/7)
  b(a,copper,.427,.004,0,.265,.572,.173,.074)
  for(let u=0;u<5;u++)b(a,'#faab62',.562,-.155+.081*u,0,.019,.024,.146,.009)
 }
 cy(o,steel,0,1.132,0,.565,.115);cy(o,gray,0,1.222,0,.283,.098)
 cy(o,black,0,1.32,0,.117,.186)
}
function lid(o){
 cy(o,black,0,.001,0,1.675,.151,'y',80)
 cy(o,orange,0,.17,0,1.574,.224,'y',80,1.66)
 ring(o,'#ff802b',0,.051,0,1.622,.028,'y',72)
 cy(o,blue,0,.523,0,1.221,.59,'y',72,1.456)
 cy(o,black,0,.856,0,1.215,.117,'y',72)
 cy(o,orange,0,.992,0,1.076,.168,'y',72,1.199)
 cy(o,orange,0,1.102,0,.95,.09,'y',72,1.083)
 for(let j=0;j<44;j++){
  let a=g(o,0,0,0,j*pi/22)
  b(a,black,0,.58,1.305,.069,.36,.064,.017).rotation.x=-.372
 }
 for(let s of [-1,1]){
  let l=g(o,0,0,0,half*s)
  b(l,black,0,.02,1.622,.47,.406,.307,.05)
  b(l,gray,0,-.211,1.685,.427,.304,.114,.028)
  b(l,orange,0,-.32,1.74,.461,.156,.126,.026)
  b(o,black,s*.56,1.279,0,.16,.43,.33,.07)
 }
 b(o,black,0,1.506,0,1.28,.217,.33,.091)
 b(o,black,0,1.128,.669,.542,.123,.316,.052)
 b(o,'#ed4234',0,1.201,.693,.325,.068,.256,.032).rotation.x=.2
 cy(o,black,0,.388,-1.53,.286,.6,'z',32)
 cy(o,gray,0,.388,-1.841,.233,.031,'z')
}
function bin(o,xray){
 const shader=xray?M('#78a3bd',.12):M('#9db8c7',.54)
 pipeTube(o,1.55,1.336,3.52,1.76,shader)
 cy(o,blue,0,.014,0,1.35,.12,'y',64)
 ring(o,blue,0,.149,0,1.336,.052,'y',64)
 ring(o,gray,0,3.515,0,1.553,.088,'y',72)
 if(!xray){
  for(let k=0;k<2;k++)ring(o,steel,0,3.26-k*.197,0,1.547,.039,'y',72)
  let badge=g(o,0,1.684,0,-.32)
  b(badge,white,0,0,1.483,1,.74,.057,.048)
  textPlate(badge,0,.10,1.514,.951,.188,'A T L A S',white,black)
  textPlate(badge,0,-.148,1.515,.919,.202,'DRY   /   05',orange)
 }
 for(let i=0;i<43;i++){
  let j=g(o,0,0,0,i*2.397)
  b(j,i%2?'#957c64':'#c39b70',.19+((i*43)%100)/105,.131+(i%4)*.023,.084,.135,.084,.108,.021)
 }
}

function bowl(o){
 cy(o,black,0,-.029,0,.75,.133,'y',56)
 cy(o,blue,0,-.791,0,.5,1.45,'y',40,.459)
 for(let i=0;i<52;i++){
  let k=g(o,0,0,0,i*pi/26)
  b(k,i%2?'#fec979':'#ffdda7',.544,-.829,0,.216,1.409,.044,.018)
 }
 cy(o,black,0,-1.582,0,.699,.137,'y',56)
 cy(o,steel,0,-1.661,0,.419,.047,'y',56)
}
function base(o){
 b(o,blue,0,.437,0,3.886,.165,3.599,.081)
 b(o,gray,0,.528,0,3.851,.07,3.552,.031)
 cy(o,black,0,.57,0,1.43,.045,'y',64)
 for(let i of [-1,1])for(let j of [-1,1]){
  const x=i*1.536,z=j*1.297
  b(o,steel,x,.311,z,.456,.107,.427,.033)
  cy(o,black,x,.143,z,.17,.26,'x')
  for(let u of [-1,1]){b(o,steel,x+.139*u,.214,z,.05,.229,.229,.021);cy(o,orange,x+.169*u,.157,z,.081,.065,'x')}
  cy(o,steel,x,.574,z,.113,.034,'y',6)
  cy(o,black,x,.597,z,.041,.026,'y',6)
 }
}
const hosePoints=[[-3.339,-.238,2.141],[-3.467,.013,1.871],[-3.915,.66,1.591],[-4.31,2.145,1.383],[-4.139,3.351,1.209],[-3.276,4.282,1.19],[-1.763,4.193,1.741],[-.917,3.961,2.332],[0,3.837,2.292],[0,3.828,1.48]]
function makeHose(o,ps){
 let path=new T.CatmullRomCurve3(ps.map(t=>vec(...t)))
 pipe(o,black,path,.179,100,16)
 for(let i=2;i<105;i++){
  const l=ring(o,'#404c58',...path.getPointAt(i/110).toArray(),.18,.041,'y',16)
  l.quaternion.setFromUnitVectors(vec(0,0,1),path.getTangentAt(i/110))
 }
 cy(o,blue,0,3.828,1.751,.304,.781,'z')
 cy(o,orange,0,3.828,1.904,.315,.157,'z')
 cy(o,black,0,3.828,1.42,.352,.32,'z')
 const end=g(o,-3.36,-.342,2.317,-.31)
 b(end,blue,0,-.104,0,1.621,.314,.762,.092)
 b(end,black,0,-.21,.032,1.721,.124,.778,.032)
 b(end,orange,0,.056,.031,1.385,.051,.141,.02)
 cy(end,gray,0,.116,-.15,.237,.434,'y').rotation.x=-.54
}
export function vacuum(root,p,explode=1,air=false){
 const nodes=[],e=explode
 function item(id,x,y,z,center,tag= center){
  let obj=g(root,x,y,z),m=vec(x,y,z)
  nodes.push({id,obj,center:vec(...center).add(m),tag:vec(...tag).add(m)})
  return obj
 }
 base(item('base',0,0,0,[0,.33,0],[-1.44,.53,1.34]))
 const lift=.637+e*.568
 bin(item('shell',0,lift,0,[0,1.62,0],[1.255,1.96,.593]),air)
 const fy=lift+3.52+2.014*e
 let fil=item('filter',0,fy,0,[0,-.8,0],[.418,-.8,.37]);bowl(fil);fil.visible=air||e>.1
 const motorY=fy+.16+e*.544
 let imp=item('fan',0,motorY,0,[0,.55,0],[.616,.64,.24])
 blades(imp);imp.visible=e>.1||air
 const cover= item('head',0,lift+3.6+e*4.555,0,[0,.5,0],[.76,.93,.42])
 lid(cover)
 if(air)cover.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.material.opacity=.195;m.material.depthWrite=false}})
 const hose=item('hose',-.36*e,lift,.66*e,[-3.459,2.58,1.76],[-4.236,2.82,1.41])
 makeHose(hose,hosePoints)
 const holder=item('rest',2.735+e*.156,.026,1.61,[0,.253,0],[0,.375,.19]);holder.rotation.y=-.42
 const a=restMesh(holder,p);a.scale.setScalar(.0174);shade(holder,0,.002,0,1.63,1.21)
 shade(root,0,-.025,0,6.04,5.36,.58)
 shade(root,-3.46,.001,2.54,2.45,1.4,.33)
 let markers=[],motion
 if(air){
  const line=[[-3.32,.19,2.391],...hosePoints.map(([x,y,z])=>[x,y+lift,z]),[0,4.27,.78],[0,3.46,.962],[.069,2.33,.834],[.416,2.236,.381],[.65,2.86,.09],[.43,3.413,0],[0,3.843,0],[0,4.405,0],[.449,4.595,-.052],[1.4,4.729,-.35],[2.501,4.743,-.472],[3.14,4.826,-.469]]
  motion=new T.CatmullRomCurve3(line.map(t=>vec(...t)))
  const track=pipe(root,M('#00c4ea',.53),motion,.044,160,8)
  track.material.depthTest=false;track.renderOrder=15
  for(let i=0;i<27;i++){
   const dot=mesh(root,new T.SphereGeometry(.079,10,8),new T.MeshBasicMaterial({color:'#0081ac',depthTest:false,transparent:true}))
   dot.renderOrder=16;dot.position.copy(motion.getPointAt(i/27));markers.push(dot)
  }
 }
 // All offsets are relative to the rigid groups. Move label anchors along with them.
 for(const n of nodes){
  n.localCenter=n.center.clone().sub(n.obj.position)
  n.localTag=n.tag.clone().sub(n.obj.position)
 }
 const spread=f=>{
  const ease=(a,b)=>{let x=T.MathUtils.clamp((f-a)/(b-a),0,1);return x*x*(3-2*x)}
  const unlock=ease(0,.30),rise=ease(.06,.86),open=ease(.34,1),roll=ease(.58,1)
  const tank=.637+.568*roll, filter=tank+3.52+2.014*rise
  const offsets={shell:[0,tank,0],head:[0,filter+.08+1.69*unlock+.851*open,0],
   filter:[0,filter,0],fan:[0,filter+.16+.544*open,0],
   hose:[-.36*unlock,tank,.66*unlock],rest:[2.735+roll*.156,.026,1.61]}
  for(const n of nodes){
   if(offsets[n.id])n.obj.position.set(...offsets[n.id])
   n.center.copy(n.localCenter).add(n.obj.position)
   n.tag.copy(n.localTag).add(n.obj.position)
   n.obj.visible=air||!(n.id==='fan'&&unlock<.5||n.id==='filter'&&f<=.025)
   n.hidePin=!air&&(n.id==='filter'&&rise<.55||n.id==='fan'&&unlock<.82)
  }
  const top=cover.position.y+1.73
  scene.bounds[1][1]=top
  scene.target.y=top*.485
 }
 const trace=f=>{imp.rotation.y=-f*18;markers.forEach((m,i)=>m.position.copy(motion.getPointAt(i?(i/27+f)%1:f)))}
 if(air){markers[0].scale.setScalar(2.15);markers[0].material.color.set('#ff590b');markers[0].renderOrder=17;trace(0)}
 const scene={nodes,flags:[],bounds:[[-4.95,0,-1.8],[3.56,6.1,3.08]],target:vec(-.62,2.967,.5),dir:vec(.44,.27,1),dims:[],spread:air?trace:spread,trace:air?trace:null}
 spread(e)
 return scene
}
export function cradle(root,p){
 let [w,h,z]=cradleSize(p)
 const rest=restMesh(root,p)
 const edges=new T.LineSegments(new T.EdgesGeometry(rest.geometry,23),new T.LineBasicMaterial({color:'#962d11',transparent:true,opacity:.53}))
 rest.add(edges)
 shade(root,0,-.3,0,w*1.63,z*1.89,.4)
 const r=p.diam*.5,guide=cy(root,M('#546576',.26),0,h,0,r,68,'z',64)
 for(let i=-4;i<=4;i++)ring(root,M('#56718b',.22),0,h,7.46*i,r-.6,.68,'z',48)
 const bands=root.children.filter(x=>x===guide||x.geometry?.isTorusGeometry||x.geometry?.type==='TorusGeometry')
 return {nodes:[],flags:[],spread:f=>bands.forEach(m=>m.position.y=h+f*(r+9)),bounds:[[-w*.6,-4,-37],[w*.6,h+2*r+11,37]],target:vec(0,h*.83,0),dir:vec(.635,.476,1.21),dims:[[[-w/2,-3,26],[w/2,-3,26],w+' mm'],[[-r,h+3,36],[r,h+3,36],'Ø '+p.diam+' mm']]}
}
// Unmounted body, prepared for an independently measured deck footprint.
export function canister(p){
 const o=g(p)
 bin(o,false);lid(g(o,0,3.6,0))
 return o
}
