import {machineBase,batch,moving,label,fastener,rail,stand,ease} from './instrument.js'
import {gantry,turning} from './cutting.js'
import {printers as buildPrinter} from './printers.js'
import * as T from './lib/three.module.min.js'
import {box as b,ring,cyl as cy,pipe,bar,group as g,vec,pi,half,mat,board,textPlate,wood,shade} from './geometry.js'
import {printers,rooms} from './data.js'
const ink='#202935',black='#121a23',steel='#8796a4',light='#dfe5e9',white='#f3f5f5',red='#e94313',orange='#ff5817',safety='#f6ad28',blue='#35516b',cyan='#55dcff',teal='#198180',steel2='#546476',rubber='#303942'
const glass=()=>mat('#5094ab',{transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,metalness:.23})
const on=c=>new T.MeshBasicMaterial({color:c})
function legs(p,w,d,h,c=ink){
 for(let x of [-w/2+.14,w/2-.14])for(let z of [-d/2+.12,d/2-.12]){
  b(p,c,x,h/2,z,.155,h-.10,.155)
  cy(p,black,x,.065,z,.13,.12,'y',10)
  cy(p,steel,x,.16,z,.065,.12,'y',10)
 }
}
function drawers(p,x,y,z,w,h,d,c,num=4){
 const a=g(p,x,y,z)
 b(a,ink,0,h/2,0,w,h,d,.03)
 for(let i=0;i<num;i++){
  let v=(i+.5)*(h-.08)/num+.04
  b(a,c,0,v,d/2,w-.07,(h-.08)/num-.034,.08,.015)
  b(a,steel2,0,v+.1,d/2+.048,w-.115,.068,.052)
  b(a,light,0,v+.115,d/2+.078,w-.14,.022,.02)
  b(a,white,-w*.32,v-.04,d/2+.048,.26,.09,.018)
 }
}
function table(p,w,d,h,top=steel2){
 legs(p,w,d,h);b(p,ink,0,h-.19,0,w-.21,.21,d-.14)
 b(p,top,0,h-.07,0,w,.14,d,.035)
 b(p,steel2,0,.44,0,w-.3,.095,d-.27)
}
function reel(p,x,y,z,color,r=.37,axis='z',l=.29){
 cy(p,color,x,y,z,r*.88,l,axis,24)
 for(let sign of [-1,1]){
  let X=x+(axis==='x'?sign*l/2:0),Z=z+(axis==='z'?sign*l/2:0)
  cy(p,ink,X,y,Z,r,.046,axis)
  cy(p,steel,X,y,Z,r*.41,.058,axis)
  cy(p,black,X,y,Z,r*.27,.063,axis)
  ring(p,color,X+(X-x)*.17,y,Z+(Z-z)*.17,r*.68,.038,axis,22)
 }
}
function low(o,construct){
 const root=g(o),rig=machineBase(root,false)
 construct(rig);batch(root);rig.set(0,'exterior')
}
function fdm(p,w,h,d,main,kind){low(p,r=>buildPrinter(r,main,[w,d,h],1,kind,true))}
function machine(p,turn){low(p,r=>turn?turning(r):gantry(r,true))}
function bench(p,w=6,d=2.95,rig){
 const store=rig?.part('drawers','Tool storage','Drawers hold the tools used at this station.',[-.68,0,.731])||p
 const rotor=rig?.part('test','Test assembly','The seal lifts first, followed by the flange. Eight bolts locate the joint.',[0,.678,.341])||p
 const scope=rig?.part('meter','Bench instrument','Keep the readout behind the work so the mat stays clear.',[.652,.45,-.413])||p
 const vise=rig?.part('vise','Bench vise','The movable jaw slides toward the fixed jaw along guides.',[-.618,.414,.628])||p
 const seals=rig?.part('seal','O-ring','The elastomer ring fits against the machined shoulder.',[0,1.291,.474])||p
 if(rig)p=rig.part('bench','Assembly table','The mat establishes a working area between the vise and the instrument.')

 table(p,w,d,3.02,wood());drawers(store,-w/2+1.33,.54,0,2.07,2.16,d-.49,blue,5)
 for(let i=0;i<2;i++){
  let x=w/2-1.28
  b(p,i?steel2:orange,x,.75+.5*i,.11,1.63,.49,1.51,.055)
  b(p,black,x,.95+.5*i,.11,1.69,.093,1.56,.026)
  b(p,white,x,.76+.5*i,.882,.45,.168,.015)
 }
 b(p,'#274452',-.34,3.038,.16,2.9,.029,1.95,.027)
 for(let i=0;i<7;i++)b(p,'#63808a',-1.61+.416*i,3.055,.16,.011,.007,1.9)
 for(let i=0;i<4;i++)b(p,'#63808a',-.34,3.055,-.622+.5*i,2.8,.008,.01)
 let k=g(rotor,0,3.07,.12,.25)
 cy(k,steel,0,.117,.02,.50,.22);cy(k,ink,0,.222,.02,.42,.16);const gasket=moving(g(seals,0,3.07,.12,.25));ring(gasket,orange,0,.309,.02,.34,.047)
 for(let i=0;i<8;i++){let a=i*pi/4;cy(k,light,.45*Math.cos(a),.239,.02+.45*Math.sin(a),.032,.034,'y',6)}
 for(let i=0;i<3;i++){let h=g(p,-1.35+i*.187,3.1,-.06,.09)
 cy(h,steel,0,0,0,.031,.92,'z',8);cy(h,i===0?orange:ink,0,0,.31,.074,.38,'z',8)}
 b(scope,light,w/2-1.08,3.39,-.61,1.4,.73,.92,.061)
 b(scope,ink,w/2-1.33,3.41,-.129,.71,.51,.05)
 b(scope,teal,w/2-1.33,3.41,-.09,.56,.34,.025)
 for(let i=0;i<2;i++)cy(scope,i?orange:steel,w/2-.752,3.26+.3*i,-.074,.099,.14,'z')
 if(rig?.hi){
  label(scope,w/2-1.33,3.411,-.074,.46,.157,'0.000',ink,cyan)
  for(let i=0;i<16;i++)b(scope,steel2,w/2-1.425+i*.055,3.761,-.603,.021,.011,.416)
  for(let i=0;i<8;i++)fastener(k,.45*Math.cos(i*pi/4),.262,.02+.45*Math.sin(i*pi/4),.025,'y')
 }
 const jaw=moving(g(vise))
 b(vise,steel2,-w/2+.28,3.34,.83,.62,.42,.73,.03)
 b(vise,steel,-w/2+.28,3.64,.53,.65,.19,.123)
 b(jaw,steel,-w/2+.28,3.64,1.17,.65,.19,.123)
 for(const v of [-1,1])cy(vise,ink,-w/2+.28+v*.184,3.51,.83,.042,.698,'z')
 cy(jaw,steel,-w/2+.28,3.354,1.285,.059,.416,'z')
 const crank=moving(g(jaw,-w/2+.28,3.354,1.481))
 bar(crank,ink,[-.245,-.209,0],[.245,.209,0],.041)
 rig?.motion.push((f,_,track)=>{jaw.position.z=-.374*f;crank.rotation.z=-6*pi*f;gasket.position.y=3.07+(track==="operate"?.414*(1-ease(f,0,.67)):0)})
 rig?.readings([0,'The O-ring descends onto the flange.'],[.662,'Watch the front vise jaw advance as the handle turns.'])
}
function computer(p,rig){
 const screens=rig?.part('screens','Displays','The left display holds parameters. The right shows a three-dimensional study.',[0,.78,-.62])||p
 const input=rig?.part('input','Input devices','The keyboard and pointer stay inside the near reach zone.',[.59,.466,.539])||p
 const seat=rig?.part('seat','Task chair','A rotating seat and five casters let the operator turn toward the next station.',[-.51,0,1.06])||p
 if(rig)p=rig.part('table','Desk','Two supports carry the monitors above the desktop.')
 table(p,4.8,2.16,2.58,wood())
 drawers(p,-1.48,.52,-.03,1.28,1.75,1.73,steel2,3)
 for(let i of [-1,1]){
  const m=g(screens,i*1.047,2.60,-.38,-i*.2)
  b(m,black,0,.6,0,.15,1.2,.12)
  b(m,ink,0,1.13,0,2.08,1.31,.106,.044)
  board(m,0,1.13,.061,1.977,1.207,(c,W,H)=>{
   c.fillStyle='#123347';c.fillRect(0,0,W,H)
   c.fillStyle='#99d7f4';c.fillRect(0,0,W,26)
   for(let u=0;u<11;u++){c.fillStyle=u%3?'#82c5d7':'#2f7283';c.fillRect(16,42+u*26,85+(u%2)*29,9)}
   if(i===1){for(let u=0;u<9;u++){c.strokeStyle='#70e5fa';c.lineWidth=3;c.beginPath();c.ellipse(388,144+u*19,122-u*4,62-u*2,-.14,0,pi*2);c.stroke()}}
   else{for(let u=0;u<9;u++){c.fillStyle=u%2?'#ffd093':'#8de0cd';c.fillRect(178,61+u*33,190+120*Math.sin(u*3.5),11)}}
  })
 }
 b(input,black,0,2.644,.51,1.61,.095,.54,.052)
 for(let i=0;i<5;i++)b(input,steel2,0,2.695,.314+.093*i,1.486,.014,.044)
 b(input,steel2,1.31,2.619,.46,.78,.012,.7);b(input,white,1.32,2.682,.476,.21,.12,.35,.056)
 if(rig?.hi){
  for(let j=0;j<5;j++)for(let i=0;i<15;i++)b(input,black,(i-7)*.099,2.72,.314+.093*j,.088,.034,.078,.006)
  for(const v of [-1,1])b(screens,ink,v*1.047,2.602,-.371,.804,.043,.519,.027)
 }
 const chair=moving(g(seat,.34,0,1.788,-.24))
 rig?.motion.push(t=>{chair.rotation.y=-.24+ease(t,.149,.92)*1.37})
 rig?.readings([0,'Face the CAD displays.'],[.28,'The chair pivots to hand a drawing to the next station.'])
 cy(chair,steel,0,.884,0,.09,1.56);cy(chair,ink,0,1.62,0,.71,.25);ring(chair,steel,0,.62,0,.52,.04)
 for(let i=0;i<5;i++){let u=g(chair,0,0,0,i*2*pi/5);bar(u,black,[0,.23,0],[0,.136,.69],.057);cy(u,ink,0,.137,.685,.125,.152,'x',10)}
 b(chair,black,0,2,.668,.192,1.23,.115);b(chair,blue,0,2.46,.634,1.2,.88,.186,.09)
}
function rack(p,w=4.5,rig){
 if(rig)p=rig.part('frame','Racking','Uprights carry the shelf beams. The stock groups pull forward for inspection.')
 const shelves=p
 if(rig)p.scale.z=1.02/1.82
 rig?.readings([0,'A material bin slides forward.'],[.51,'Return the bin to the labeled shelf.'])

 let d=1.82
 for(let x of [-1,1])for(let z of [-1,1])b(p,steel2,x*(w/2-.06),3.28,z*(d/2-.07),.103,6.55,.107)
 for(let i=0;i<5;i++){
  let y=.36+i*1.41
  b(p,steel,0,y,0,w,.113,d)
  b(p,orange,0,y-.02,d/2,w,.12,.058)
  const bin=rig?moving(g(rig.part('shelf'+i,['Hardware','Fittings','Spools','Blanks','Reserves'][i],['Heavy hardware stays close to the floor.','Working bins keep small parts together.','The spool diameter is visible from the aisle.','Boxed stock sits above the parts bins.','Seldom used stock occupies the highest shelf.'][i],[i%2?-.45:.45,i*.063,1.264+i*.211]))):shelves
  if(rig){bin.scale.z=1.02/1.82;if(i===1)rig.motion.push(t=>bin.position.z=Math.sin(t*pi)*.974)}
  let count=i===2?4:3
  for(let j=0;j<count;j++){
   let x=(j-(count-1)/2)*(w-.3)/count
   if(i===2){reel(bin,x,y+.56,.31,[white,orange,'#1aa2aa',safety][j],.456);continue}
   let h=.81+.144*((i+j)%3),c=i>=3?'#c49563':i===1?blue:rubber
   b(bin,c,x,y+h/2+.06,.063,(w-.47)/count-.036,h,1.39,.038)
   b(bin,i>=3?'#e5bb86':black,x,y+h+.067,.07,i>=3?.225:(w-.45)/count,.07,1.43)
   b(bin,white,x,y+h*.6,.767,.45,.233,.023)
   b(bin,steel2,x-.04,y+h*.6,.789,.263,.058,.011)
  }
 }
}

function wall(p,len,side){
 const lightwall='#d6dfe6'
 b(p,lightwall,0,3.64,-.126,len,7.28,.245,.03)
 b(p,steel2,0,7.28,-.11,len+.05,.106,.278)
 b(p,steel,0,.215,.012,len,.43,.055)
 for(let x=-len/2;x<=len/2+.04;x+=2)b(p,'#b1bec9',x,3.69,.005,.019,7.15,.01)
 b(p,steel,0,6.8,.03,len,.085,.074)
 if(!side){
  cy(p,steel,.12,6.58,.46,.277,len-1,'x')
  for(let i=0;i<len-1;i+=2.48)cy(p,'#72808f',-len/2+.84+i,6.58,.46,.299,.094,'x')
  for(let i of [-len/4,len/4]){
   b(p,ink,i,7.12,.34,4.84,.11,.445)
   b(p,on('#fdfbde'),i,7.056,.56,4.68,.068,.094)
  }
 }else{
  let x=-len*.5+2.7
  b(p,steel2,x,5.26,.076,4.6,2.6,.134,.035)
  for(let i=0;i<11;i++)for(let k=0;k<3;k++)cy(p,ink,x-2+i*.395,4.46+k*.76,.16,.038,.032,'z',6)
  for(let i=0;i<6;i++){
   let m=g(p,x-1.78+.37*i,5.297,.23)
   cy(m,steel,0,0,0,.052,1.08-i*.09)
   ring(m,light,0,.534-i*.047,0,.108,.038,'z',12)
   cy(m,i%2?orange:ink,0,-.31,0,.074,.41)
  }
  for(let i=0;i<3;i++){b(p,orange,x+1.28,4.62+.59*i,.32,1.12,.34,.4,.034);b(p,white,x+1.26,4.63+.59*i,.529,.43,.1,.017)}
  b(p,ink,x,6.7,.295,4.79,.1,.59);b(p,on('#ffffe7'),x,6.62,.55,4.51,.058,.083)
 }
}
function outline(p,w,d,color,y=.017,t=.047){
 const o=g(p)
 for(let s of [-1,1]){
  b(o,color,0,y,s*d/2,w,t*.18,t)
  b(o,color,s*w/2,y,0,t,t*.18,d)
 }
 return o
}
export function layout(p){
 const [W,D]=rooms[p.room]
 const line=[['prusa',5.22,2.78,5.08]]
 if(p.large!=='none'){
  let [w,d]=printers[p.large][4].map(t=>t/.3048)
  line.push(['large',w,d,p.large==='meter'?6.424:p.large==='giga'?5.15:4.94])
 }
 if(p.mill)line.push(['mill',5.25,55/12,6])
 if(p.turn)line.push(['lathe',3.5,3,4.7])
 const gap=(W-line.reduce((s,r)=>s+r[1],0))/(line.length+1),offset=-D/2+.52
 let s=-W/2+gap
 let cells=line.map(([id,w,d,h])=>{
  let r={id,w,d,h,x:s+w/2,z:offset+d/2,rot:0}
  s+=w+gap;return r
 })
 let compact=D===12
 cells.push({id:'cad',w:4.8,d:2.16,h:4.39,x:-W/2+1.27,z:D/2-2.84,rot:half})
 if(!compact)cells.push({id:'stock',w:4.36,d:1.82,h:6.85,x:-W/2+1.12,z:-D/2+6.28,rot:half})
 else cells.push({id:'stock',w:4.35,d:1.82,h:6.85,x:W/2-1.1,z:D/2-2.58,rot:-half})
 cells.push({id:'bench',w:compact?5.4:6.28,d:compact?2.46:2.92,h:3.76,x:compact?0:1.48,z:D/2-(compact?1.78:3.54),rot:0})
 return cells
}
export function factory(root,p,flat=false){
 const [W,D]=rooms[p.room],cells=layout(p),nodes=[],flags=[]
 b(root,'#8b9aa8',0,-.228,0,W+.22,.405,D+.22,.072)
 b(root,'#c3cfd6',0,-.063,0,W+.19,.118,D+.19,.016)
 b(root,'#e1e6e9',0,-.02,0,W,.037,D)
 for(let i=-W/2;i<=W/2;i+=2)b(root,'#abb9c4',i,.002,0,.017,.005,D)
 for(let i=-D/2;i<=D/2;i+=2)b(root,'#abb9c4',0,.002,i,W,.005,.017)
 const back=g(root,0,0,-D/2),left=g(root,-W/2,0,0,half)
 if(!flat){wall(back,W,false);wall(left,D,true);flags.push(back,left)}
 for(let s of [-1,1])for(let t of [-1,1]){
  let x=s*(W/2-.25),z=t*(D/2-.25)
  b(root,ink,x-s*.3,.015,z,.63,.02,.068);b(root,ink,x,.015,z-t*.3,.068,.02,.63)
 }
 const lane=g(root,0,0,.05)
 const len=W-7.4
 for(let i=0;i<len;i+=1.0){b(lane,'#fafafa',i-len/2+.31,.012,-.44,.56,.02,.064)}
 for(let {id,x,z,w,d,h,rot} of cells){
  const o=g(root,x,0,z,rot),cx=id==='mill'?.75:0
  const pad=g(o)
  outline(pad,w+.32,d+.33,id==='lathe'||id==='mill'?safety:'#ffffff',.014,.058)
  const focus=outline(o,w+.32,d+.34,on(orange),.032,.112);focus.visible=false
  if(!flat)shade(o,0,.024,.16,w*1.47,d*1.56,.55)
  const tag=vec(x+cx,h+.12,z+.23),center=vec(x+cx,h*.51,z)
  nodes.push({id,obj:o,tag:flat?vec(x,1,z):tag,center,focus})
  if(!flat){
   if(id==='prusa'){
    table(o,w,d,2.51,wood())
    for(let i=0;i<p.qty;i++){let u=g(o,(i-(p.qty-1)/2)*2.46,2.52,.02);fdm(u,2.03,2.31,2.07,false);shade(u,0,.012,0,2.44,2.4)}
    for(let j=0;j<6;j++)reel(o,-1.91+j*.76,1.108,.66,[teal,light,'#f1c480',orange,white,blue][j],.362)
    b(o,steel2,0,1.676,0,w-.27,.098,d-.24)
    for(let j=0;j<3;j++){
     b(o,blue,j*1.51-1.52,1.96,.26,1.389,.518,1.76,.032)
     b(o,light,j*1.51-1.52,2,1.151,.432,.104,.016)
    }
   }
   if(id==='large')fdm(o,w,h,d,true,p.large)
   if(id==='mill'||id==='lathe')machine(o,id==='lathe')
   if(id==='bench')bench(o,w,d)
   if(id==='cad')computer(o)
   if(id==='stock')rack(o,w)
   if(id==='prusa'||id==='large'){
    const delta=6.58-h
    pipe(back,steel,[[x,6.59,.46],[x,6.55,.81],[x,6.45,1.09],[x,6.58-delta*.6,1.2],[x,h-.1,1.2]],.17,16)
   }
  }else{
   b(o,id==='large'||id==='prusa'?'#354858':id==='bench'||id==='cad'?'#c5854d':'#7d92a3',0,.22,0,w,.41,d,.091)
   let k=g(o,0,0,d/2+.131);b(k,orange,0,.14,0,w*.65,.063,.068)
   if(id==='cad')cy(o,steel2,0,.194,2.02,.71,.3)
   if(id==='prusa')for(let j=0;j<p.qty;j++)b(o,ink,(j-(p.qty-1)/2)*2.46,.444,0,2.03,.065,2.07,.018)
  }
 }
 if(!flat){
  const mat=g(root,W/2-2.8,0,D/2-1.12)
  if(D>12){
   textPlate(mat,0,.021,0,3.97,.78,'A T L A S    /    W O R K S','#b9c6ce','#536374',true)
   for(let j=0;j<3;j++){let v=b(mat,orange,-2.37-j*.27,.027,0,.153,.022,.68);v.rotation.y=.37}
  }
 }
 return {nodes,flags,room:[W,D],bounds:[[-W/2,-.5,-D/2],[W/2,flat?.35:7.4,D/2]],target:vec(0,flat?0:2.72,0),dir:flat?vec(0,1,.00001):vec(.64,.70,1),dims:[[[-W/2,0,D/2+1],[W/2,0,D/2+1],W+' ft'],[[W/2+1,0,-D/2],[W/2+1,0,D/2],D+' ft']]}
}

export {fdm,machine,table,computer,bench,rack,outline,reel,wall}
