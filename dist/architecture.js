import * as T from './lib/three.module.min.js'
import {box,group,bar,cyl,mesh,textPlate,mat} from './geometry.js'
// Interior finishes sit inside a separate skin behind the clear room line.
// Lighting scenes are art direction. They never alter modeled machine demand.
const moods={
 day:{sky:['#a5c8cd','#e3e9dd','#fff4d8'],leaf:['#8da975','#476d52','#647d4b','#c1c992','#294d42'],floor:'#d8d1bf',pool:'#fff2c771',shade:'#4b392529',light:'#fff5d8',flash:'#fff8ed66',oak:['#b48356','#d5aa7a','#9a6844'],metal:'#23423e',panel:'#466055',board:'#efe4ce',strength:1},
 dusk:{sky:['#567177','#ddb18c','#ffdc94'],leaf:['#47553a','#393e2c','#2f4537','#906f35','#202e28'],floor:'#bb9e80',pool:'#ffc97eab',shade:'#35252048',light:'#ffedb1',flash:'#ffe3a3a0',oak:['#a26a3d','#be8953','#805131'],metal:'#263f37',panel:'#36493e',board:'#d7b68a',strength:.86},
 night:{sky:['#112836','#304e5a','#59706b'],leaf:['#233c30','#31473a','#2e4337','#516550','#14211d'],floor:'#817263',pool:'#ffd89599',shade:'#211b143e',light:'#fff0b0',flash:'#e1cc9517',oak:['#6e482f','#8c5f3b','#55361f'],metal:'#20312e',panel:'#304436',board:'#927252',strength:.7}
}
const light=color=>new T.MeshBasicMaterial({color}),ink='#273532',brass='#b08a50'
function rng(seed=641){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
}
function pigment(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map})
}
function plane(p,m,x,y,z,w,h,flat=false){
 const o=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
 o.castShadow=false;if(flat)o.rotation.x=-Math.PI/2
 return o
}
function gradient(c,x1,y1,x2,y2,...colors){
 const q=c.createLinearGradient(x1,y1,x2,y2)
 colors.forEach((color,i)=>q.addColorStop(i/(colors.length-1),color))
 return q
}
function glaze(C,seed){
 return pigment(440,144,(ctx,w,h)=>{
  const rand=rng(seed)
  ctx.fillStyle=gradient(ctx,0,0,0,h,...C.sky);ctx.fillRect(0,0,w,h)
  // Soft, layered silhouettes beyond the clerestory glass.
  for(let j=0;j<12;j++){
   const x=rand()*w,y=h*(.47+rand()*.81)
   const r=20+rand()*39
   ctx.globalAlpha=.35+j/25;ctx.strokeStyle=C.leaf[j%5];ctx.lineWidth=1.4
   ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x-7,y);ctx.stroke()
   for(let i=0;i<54;i++){
    ctx.fillStyle=C.leaf[(Math.floor(rand()*5)+j)%5]
    const a=rand()*Math.PI*2,s=rand()*r
    ctx.beginPath();ctx.ellipse(x+s*Math.cos(a),y+s*Math.sin(a),2+rand()*7,1+rand()*3,a,0,Math.PI*2);ctx.fill()
   }
  }
  ctx.globalAlpha=1
  ctx.fillStyle=gradient(ctx,0,0,w*.8,h,'#ffffff45','#ffffff05','#ffffff27','#ffffff04');ctx.fillRect(0,0,w,h)
 })
}
function veneer(C,grain){
 return pigment(384,256,(c,W,H)=>{
  const rnd=rng()
  c.fillStyle=grain==='walnut'?C.oak[2]:C.oak[0];c.fillRect(0,0,W,H)
  for(let x=0;x<W;x+=24){
   c.fillStyle='rgba(45,24,10,'+(rnd()*.19)+')';c.fillRect(x,0,24,H)
   for(let i=0;i<70;i++){
    c.fillStyle=rnd()<.5?'#fff1b21b':'#501d0714';c.fillRect(x+rnd()*24,rnd()*H*.86,1,34+rnd()*116)
   }
   c.fillStyle='#301c1082';c.fillRect(x,0,4,H)
   c.fillStyle='#ffde9a6b';c.fillRect(x+4,0,1.5,H)
  }
  c.fillStyle=gradient(c,0,0,0,H,'#ffe299cc','#ffd18861','#d8a36712','#3b1d0a26','#3418065c');c.fillRect(0,0,W,H)
 })
}
function limestone(s,C){
 const w=s.w,d=s.d
 // Keep the longest side capped. Visible tile seams mark 2 ft, with
 // brass registration points at one-foot intervals.
 const res=Math.min(66,1536/Math.max(w,d))
 return pigment(Math.round(w*res),Math.round(d*res),(c,W,H)=>{
  const rand=rng(719);c.save();c.scale(W/w,H/d)
  c.fillStyle=C.floor;c.fillRect(0,0,w,d)
  for(let x=0;x<w;x+=2)for(let z=0;z<d;z+=2){
   c.fillStyle='rgba(99,76,51,'+(rand()*.067)+')';c.fillRect(x,z,2,2)
   c.strokeStyle='#67553d42';c.lineWidth=.012;c.strokeRect(x,z,2,2)
  }
  for(let i=0;i<w*d*84;i++){
   c.fillStyle=i%3?'#473c3024':'#fff7e979'
   c.fillRect(rand()*w,rand()*d,rand()*.044,.02)
  }
  for(let x=0;x<=w;x++)for(let z=0;z<=d;z++){
   c.fillStyle='#7556366e';c.fillRect(x-.027,z-.027,.054,.054)
  }
  c.save()
  for(let i=1.5;i<w;i+=6)for(let j=1.5;j<d;j+=5){
   const glow=c.createRadialGradient(i,j,0,i,j,3.8)
   glow.addColorStop(0,C.pool);glow.addColorStop(1,'#ffe7b700')
   c.fillStyle=glow;c.fillRect(i-4,j-4,8,8)
  }
  c.transform(1,.4,0,1,0,0)
  const evening=s.mood==='dusk',x0=evening?8:3.8,end=evening?15:7
  for(let i=-4;i<d;i+=4.05){
   c.fillStyle=gradient(c,x0,0,end,0,'#ffdd9b00',C.flash,C.flash,'#ffdd9b00')
   c.fillRect(x0,i,end-x0,1.81);c.fillRect(x0,i+1.9,end-x0,1.81)
  }
  c.restore()
  for(const [x,z,u,v] of [[0,0,0,1],[0,0,1,0],[w,0,w-1,0],[0,d,0,d-1]]){
   c.fillStyle=gradient(c,x,z,u,v,C.shade,'#42302100');c.fillRect(0,0,w,d)
  }
  c.restore()
 })
}
export function shell(root,s,l){
 const {w,d}=s,C=moods[s.mood]||moods.day,b=box,g=group
 const windows=[641,380,71,91].map(seed=>glaze(C,seed)),slats=veneer(C,s.wood),led=light(C.light)
 const timber=s.wood==='walnut'?C.oak[2]:C.oak[0],trim=mat(timber,{roughness:.8})
 b(root,C.metal,w/2,-.326,d/2,w+.57,.4,d+.57,.054)
 b(root,brass,w/2,-.143,d/2,w+.54,.035,d+.54)
 b(root,C.board,w/2,-.073,d/2,w+.51,.13,d+.51)
 plane(root,limestone(s,C),w/2,0,d/2,w,d,true)
 const wash=pigment(8,320,(c,W,H)=>{
  c.fillStyle=gradient(c,0,0,0,H,C.light,'#ffc46785','#ffc46733','#ffc4670f','#ffc46700')
  c.fillRect(0,0,W,H)
 })
 wash.transparent=true;wash.depthWrite=false
 const walls=[]
 for(const [i,len,x,z,t] of [[0,w,w/2,0,0],[1,d,0,d/2,1],[2,w,w/2,d,2],[3,d,w,d/2,3]]){
  const a=g(root,x,0,z,t*Math.PI/2);walls.push(a)
  const door=i===2?w/2-l.entry.x:i===0&&l.steel?w/2-4.5:null
  for(const [lo,hi] of door===null?[[-len/2,len/2]]:[[-len/2,door-2],[door+2,len/2]]){
   const x=(lo+hi)/2,span=hi-lo
   if(span<=0)continue
   b(a,C.panel,x,4,-.198,span,8,.16)
   b(a,ink,x,7.94,-.145,span+.07,.19,.29)
   b(a,trim,x,7.79,-.118,span,.166,.262)
   b(a,ink,x,.19,-.052,span,.38,.104)
   b(a,brass,x,.41,-.04,span,.05,.078)
   const n=Math.max(1,Math.round(span/4.76))
   for(let j=0;j<n;j++){
    const size=span/n,cx=lo+(j+.5)*size,ww=size-.26
    if(ww>.12){
     b(a,ink,cx,6.64,-.083,ww,1.96,.087)
     plane(a,windows[(j+i)%windows.length],cx,6.64,-.036,ww-.1,1.78)
     b(a,ink,cx,6.64,-.021,.048,1.8,.029)
     b(a,trim,cx,5.654,-.026,ww,.12,.092)
    }
    b(a,trim,cx-size/2+.087,3.9,-.048,.164,7.8,.113)
    plane(a,slats,cx,2.977,-.08,size,5.076)
    if(i===0||j%2===1){
     for(let q=0;q<15;q++)b(a,trim,cx+(q-7)*size/16,2.97,-.072,.043,5.03,.077)
    }
    b(a,ink,cx,5.522,-.045,size-.02,.13,.122)
    b(a,led,cx,5.45,.001,size-.096,.055,.025)
    plane(a,wash,cx,4.56,-.018,size-.16,1.78)
   }
  }
  if(door!==null){
   b(a,C.metal,door,7.53,-.11,4,.98,.24)
   textPlate(a,door,7.53,.026,3.647,.51,i===2?'01    /    STUDIO':'02    /    SPECIALIST',C.metal,'#ffe1a6')
   b(a,led,door,7.06,.033,3.89,.048,.039)
  }
 }
 const entry=g(root,l.entry.x,0,d-.43)
 textPlate(entry,0,.036,0,3.85,.74,'A T L A S     /     0 1',C.metal,'#ffdeab',true)
 for(let k of [-1,1])b(entry,brass,k*1.97,.012,-1.08,.058,.015,2.95)
 const roof=g(root)
 b(roof,C.metal,w/2,8.17,d/2,w,.2,d)
 for(let z=0;z<d;z+=1.2)b(roof,trim,w/2,8,z,w,.122,1.145)
 for(let k=2;k<d;k+=5){
  b(roof,ink,w/2,7.87,k,w,.18,.188)
  for(let j=3;j<w;j+=6){
   const len=Math.min(4.82,(w-j)*2-.1)
   if(len<.5)continue
   b(roof,ink,j,7.782,k,len,.15,.343)
   b(roof,led,j,7.68,k,len-.124,.073,.289)
  }
 }
 const partitions=g(root)
 if(l.steel){
  const c=l.steel
  for(const [x,z,r,len] of [[c.x,5.835,0,9.2],[c.l+.058,3,-Math.PI/2,6]]){
   const end=g(partitions,x,0,z,r)
   b(end,C.metal,0,4,0,len,8,.094)
   for(let j=0;j<3;j++){
    const x=len/3*(j-1)
    plane(end,slats,x,5.132,.05,len/3-.05,5.407)
    b(end,trim,x-len/6+.03,4,.055,.053,8,.028)
   }
   b(end,brass,0,2.44,.052,len,.028,.043)
   b(end,led,0,7.52,.051,len-.16,.064,.043)
   if(r)textPlate(end,0,4.92,.089,len*.63,.71,'02    /    STEEL LAB',C.metal,'#ffe6ba')
   if(r)textPlate(end,0,4.35,.089,len*.44,.34,'RESTRICTED ACCESS',C.metal,'#f2d7a4')
  }
  const base=g(root,c.x,0,c.z)
  b(base,'#a19f91',0,.011,0,9.2,.02,6)
  outline(base,9.2,6,ink,.03,.125)
  textPlate(base,0,.052,1.99,6.6,.8,'STEEL    /    SEPARATE ACCESS',C.metal,'#fff2d0',true)
 }
 return {walls,roof,partitions}
}
function outline(p,w,d,color,y,t){
 for(const i of [-1,1]){
  box(p,color,0,y,d*i/2,w,.012,t)
  box(p,color,w*i/2,y,0,t,.012,d)
 }
}
// An identical finish on each purchased enclosure keeps controls, glass
// and status LEDs legible. Never recolor a safety or signal surface.
const coatings={'35516b':'#305444','24455f':'#2a524b','526377':'#465b51','202935':'#25322e','202b39':'#202e2a','dfe5e9':'#d5d5c5','ecf1f5':'#e7e6d9','f3f5f5':'#f1efe6'}
export function finish(root,mood){
 const C=moods[mood]||moods.day,scale=C.strength
 const seen=new Set()
 root.traverse(o=>{
  const m=o.material
  if(!m?.isMeshStandardMaterial||m.userData.signal||m.map||m.transparent||seen.has(m))return
  seen.add(m)
  if(coatings[m.color.getHexString()])m.color.set(coatings[m.color.getHexString()])
  m.color.multiply(new T.Color().setRGB(scale,scale*.972,scale*.895))
 })
}

// A shallow studio-side display occupies the wall finish zone. The sketch is
// a study of the selected blank and carries the same dimensions as Make.
export function projectWall(o,s,a){
 const C=moods[s.mood]||moods.day
 const m=group(o,s.w-4.6,0,5.86)
 const face=light('#f7cc83')
 box(m,ink,0,4.83,.001,6.72,3.62,.045)
 box(m,brass,0,4.83,.028,6.66,3.57,.018)
 box(m,C.metal,0,4.83,.054,6.615,3.516,.042)
 const sheet=pigment(624,455,(ctx,w,h)=>{
  ctx.fillStyle='#f0e7d2';ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#b9b09a';ctx.lineWidth=1
  for(let i=12;i<624;i+=23)for(let j=69;j<390;j+=23){
   ctx.fillStyle='#b9b09a';ctx.fillRect(i,j,1.8,1.8)
  }
  ctx.strokeRect(14,14,w-28,h-28)
  ctx.font='bold 21px Arial';ctx.fillStyle='#293932';ctx.fillText('ATLAS     /     FORM STUDIES',30,50)
  ctx.font='17px monospace';ctx.fillText('A — 0'+(s.job+1),522,49)
  const path=(coords,fill,col='#26473e',line=2)=>{
   ctx.beginPath()
   coords.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   ctx.strokeStyle=col;ctx.lineWidth=line;ctx.stroke()
  }
  function solid(x,y,w,d,h,front='#e4b788',side='#c38553',top='#ffdda7'){
   const A=[x,y],B=[x+w,y+w*.384],D=[x-d,y+d*.45],E=[x-d+w,y+d*.45+w*.384]
   const lower=([x,y])=>[x,y+h]
   path([D,E,lower(E),lower(D)],front);path([E,B,lower(B),lower(E)],side);path([A,B,E,D],top)
  }
  if(s.job===0){
   ctx.setLineDash([4,5])
   for(const x of [117,303,451])path([[x,166],[x,371]],null,'#8f745e',1.2)
   ctx.setLineDash([])
   solid(284,240,186,133,12)
   solid(261,141,9,133,112)
   solid(487,186,9,133,112)
   solid(284,69,186,133,12)
   solid(202,253,171,65,9,'#7e9684','#3f6452','#96b09b')
   for(const [x,y] of [[158,337],[330,400],[458,343]]){
    ctx.fillStyle=ink;ctx.beginPath();ctx.arc(x,y-28,11,0,2*Math.PI);ctx.fill()
    ctx.fillStyle='#f0e7d2';ctx.beginPath();ctx.arc(x,y-28,5,0,2*Math.PI);ctx.fill()
   }
   path([[95,120],[95,288]],null,'#bf6f3e');path([[87,128],[95,119],[103,128]],null,'#bf6f3e');path([[87,280],[95,289],[103,280]],null,'#bf6f3e')
  }else{
   const [w,d,h]=s.dim,k=238/Math.max(w,d,h,.4*w+.45*d+h)
   solid(320-k*(w-d)/2,92,w*k,d*k,h*k,'#b4c1ae','#769385','#d5decb')
   ctx.setLineDash([6,4]);path([[75,344],[548,344]],null,'#b46b3e')
  }
  ctx.fillStyle='#293932';ctx.font='bold 21px Arial';ctx.fillText(a.job.name.toUpperCase(),30,425,341)
  ctx.textAlign='right';ctx.font='18px monospace';ctx.fillText(s.dim.join(' × ')+' mm',593,425,214)
 })
 plane(m,sheet,-.96,4.84,.082,4.31,3.14)
 const samples=['#ddaa70','#4f6d55','#f2e7c8','#a1afad','#bc953b','#737d78','#9a653e','#a5cac0']
 textPlate(m,2.21,6.17,.084,1.78,.283,'M A T E R I A L S',C.metal,'#ffe5ae')
 for(let j=0;j<8;j++){
  const x=1.77+j%2*.86,y=5.67-Math.floor(j/2)*.548
  if(j===s.job)box(m,face,x,y,.086,.802,.49,.021)
  box(m,mat(samples[j],{metalness:[3,4,5].includes(j)?.55:.06,roughness:.54}),x,y,.109,.713,.407,.043,.019)
  if(j===0||j===6)for(let k=0;k<3;k++)box(m,'#b47f42',x,y+(k-1)*.079,.133,.63,.009,.006)
 }
 textPlate(m,2.21,3.53,.093,1.69,.297,a.job.material.toUpperCase(),C.metal,'#f8e1bb')
 box(m,ink,0,6.785,.056,5.62,.09,.086)
 box(m,light(C.light),0,6.724,.101,5.53,.045,.036)
 textPlate(m,0,2.708,.066,4.02,.314,'02   /   STEEL LAB   ·   RESTRICTED',C.metal,'#ffe6bc')
 o.traverse(q=>{if(q.isMesh)q.userData.unit='inspiration'})
}
