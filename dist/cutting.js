import {T,G,B,C,wood,mesh,mat,ring,bar,pipe,vec,shade,pi,half,tau,signs,carbon,black,graphite,gun,white,orange,jade,red,amber,brass,lit,alloy,glass,clamp,smooth,ease,repeat,rounded,rim,label,fastener,studs,foot,display,vent,wheel,estop,duct,handle,screw,advance,rail,stand,moving,frame} from './instrument.js'

const silver='#bcc6d0',blue='#387698',steel='#7e8c98'
function enclosure(rig,base,x){
 const {part,cover,hi}=rig
 const sh=G(part('housing','Splash enclosure','The deep tray and the framed side windows surround the moving bridge.',[.38,.69,-1.53]),x)
 const front=G(cover(part('doors','Twin doors','Two separately framed windows meet at the handles. The motion view hides this layer to show the tool.',[-.56,.16,1.71],0,.57)),x)
 const desk=G(part('panel','Control arm','The display rides on a separate arm, clear of the work area.',[-.88,.42,.43]),x)
 for(const s of signs){
  for(const v of signs){
   const leg=G(base,s*1.48,1.26,v*1.69);leg.rotation.z=s*.063
   B(leg,carbon,0,0,0,.338,2.18,.323)
   B(leg,graphite,0,.744,.144,.46,.652,.07)
   foot(base,s*1.55,v*1.69,.23)
   if(hi)studs(leg,0,.722,.182,.263,.47,3)
  }
  B(base,graphite,0,2.26,s*1.78,3.42,.205,.215)
  bar(base,gun,[1.49*s,.3,-1.7],[-1.48*s,2.24,-1.7],.031)
  B(base,carbon,1.56*s,2.28,0,.17,.189,3.64)
  const side=G(sh,1.84*s,4.321,0,s*half)
  rim(side,carbon,0,0,0,4.47,3.25,.376,.061,.123)
  if(hi)rim(side,gun,0,0,.014,3.787,2.56,.069,.062,.092)
  B(side,glass('#a5bdca',.18),0,0,0,3.66,2.48,.024)
  const door=G(front,s*.767,4.371,2.226)
  rim(door,graphite,0,0,0,1.52,2.62,.149,.086,.113)
  B(door,glass('#abc9d2',.19),0,0,-.023,1.322,2.41,.021)
  handle(door,-s*.65,.002,.063,.766,.036)
  for(const v of signs)C(door,black,s*.748,v*.91,.076,.034,.204)
  if(hi){
   rim(door,black,0,0,.022,1.317,2.419,.055,.036,.104)
   studs(door,0,0,.049,1.377,2.48,6,.016)
   for(const v of signs)repeat(5,(i,q)=>fastener(door,q-.5,v*1.24,.05,.016))
  }
 }
 B(sh,graphite,0,4.31,-2.204,3.69,3.26,.108)
 const coverPanel=G(cover(part('top','Overhead panel','The roof and work light lift clear of the moving axes.',[-.716,1.762,-.918])),x)
 B(coverPanel,carbon,0,5.914,0,3.727,.101,4.48)
 B(coverPanel,lit('#f8f8df'),0,5.843,.88,2.975,.05,.078)
 rim(front,black,0,4.337,2.188,3.724,3.241,.282,.082,.002)
 label(front,-1.712,5.231,2.236,.68,.159,'MR-1',black,white,half)
 label(front,.797,2.878,2.236,1.44,.089,'LANGMUIR SYSTEMS',black)
 if(hi){label(front,1.54,5.801,2.235,.378,.086,'CAUTION',red);B(front,white,1.54,5.735,2.236,.378,.039,.012)}
 B(base,carbon,0,2.534,0,3.698,.354,4.472)
 B(base,gun,0,2.732,0,3.54,.045,4.228)
 B(base,black,.23,.41,-.48,1.516,.737,1.23,.059)
 B(base,graphite,.23,.761,-.48,1.61,.091,1.305)
 duct(base,carbon,[[.57,.82,-.48],[.603,1.63,-.842],[.87,2.347,-.746]],.065)
 B(base,graphite,-1.151,1.731,.872,.356,1.23,.843)
 estop(base,-1.152,1.372,1.3,.83)
 if(hi)vent(base,-1.149,1.951,1.31,.245,.465)
 bar(desk,carbon,[-1.603,1.764,.722],[-2.669,3.126,1.213],.086)
 C(desk,graphite,-2.66,3.112,1.222,.099,.206)
 const monitor=display(desk,-2.664,3.552,1.262,1.36,.848,'MR-1    /    MILL',blue)
 monitor.rotation.y=.21;monitor.rotation.x=-.136
 rig.monitor=monitor
 {
  const plate=G(sh,0,4.31,-2.26,pi)
  B(plate,gun,0,0,0,3.269,2.812,.019)
  B(plate,graphite,0,0,.012,3.236,2.783,.018)
  if(hi)studs(plate,0,0,.025,3.106,2.648,9)
  vent(plate,-.864,.865,.029,.923,.53,hi?14:6)
  if(hi)label(plate,.982,-1.081,.035,.836,.12,'MR-1   /   SYSTEMS',black)
  for(const s of signs)B(plate,carbon,s*.846,-.243,.026,1.392,.024,.015)
 }

}
export function gantry(rig,mill,job){
 const {hi,part,motion,readings}=rig,x=mill?.741:0,y=mill?2.804:2.745,L=mill?3.602:3.534,R=mill?1.459:1.783
 const base=G(part('support',mill?'Stand & reservoir':'Worktable',mill?'Four legs support the chip tray and the reservoir underneath.':'The table carries both side drives and supports the whole fixture.',[0,-.66,0]),x)
 if(mill)enclosure(rig,base,x)
 else stand(base,4.329,4.141,2.553,hi)
 const table=G(part('bed',mill?'Fixture plate':'Hybrid bed',mill?'The plate stays fixed. The hole pattern gives the vise a choice of mounting points.':'Replaceable strips sit between aluminum tracks. The tracks hold clamps clear of the toolpath.',[0,.13,.95]),x,y)
 const work=G(part('work','Workholding',mill?'Opposing vise jaws locate the blank. Follow the tip over the top face.':'Low profile clamps bear on the stock outside the traced contour.',[.075,.683,1.75]),x,y)
 const ways=G(part('ways','Y drives','Paired rails run front to back. The two screws advance together so the bridge stays square.',[.11,.393,-.44]),x,y)
 const bridge=moving(G(part('bridge','X beam','The bridge moves along Y and carries the X rails, screw and tool slide.',[-.67,1.02,-.965]),x,y))
 const slide=moving(G(part('slide','Z carriage','The cross slide follows the X screw. Vertical guides on its face keep the spindle aligned.',[.953,1.537,.086]),x,y))
 const head=moving(G(part('head','Spindle & tool','The Z slide plunges and retracts. The rotating shaft, collet and cutter sit inside a stationary housing.',[1.545,.823,1.33]),x,y))
 const dark=mill?graphite:carbon,shiny=alloy(),deckW=2*R-.385,zbase=job?.top??(mill?.334:.153)
 B(table,dark,0,-.081,0,2*R+.349,.192,L+.164)
 if(mill){
  B(table,shiny,0,.012,0,2.292,.113,2.641,.023)
  repeat(hi?14:6,(i,q)=>repeat(hi?17:6,(j,u)=>{
   const a=2.131*(q-.5),b=2.463*(u-.5)
   C(table,graphite,a,.069,b,.021,.005,'y',8)
   if(hi)C(table,black,a,.072,b,.014,.003,'y',8)
  }))
  B(work,gun,0,.127,0,1.81,.119,1.566,.016)
  for(const s of signs){
   B(work,shiny,0,.24,s*.585,1.658,.181,.255,.011)
   B(work,graphite,0,.29,s*.463,1.588,.101,.035)
   B(work,carbon,s*.736,.183,0,.129,.032,1.361)
  }
  C(work,carbon,0,.232,.762,.086,.124,'z',6)
  B(work,alloy('#a4b2bf'),0,.262,0,1.341,.147,.885,.007)
 }else{
  repeat(6,(i,q)=>{
   const a=deckW/6*(i-2.5)
   B(table,wood(),a,.047,0,deckW/6-.091,.089,L-.272,.006)
   if(hi)for(const s of signs)for(const m of signs)fastener(table,a+.137*s,.093,m*(L/2-.25),.019,'y')
  })
  repeat(7,i=>{for(const s of signs)B(table,gun,(i-3)*deckW/6+s*.028,.052,0,.036,.069,L-.269)})
  if(job)job.mount(work)
  else {
  const blank=wood()
  blank.color.set('#ffe2bb')
  B(work,blank,0,.122,0,2.031,.062,1.648,.004)
  if(hi)for(let v of signs)for(let j=0;j<3;j++)B(work,'#b78155',0,.101+j*.017,v*.825,2.024,.005,.003)
  for(const s of signs)for(const v of signs){
   B(work,graphite,s*1.109,.19,v*.664,.32,.073,.146,.014)
   C(work,shiny,s*1.153,.182,v*.664,.035,.207)
   C(work,black,s*1.153,.24,v*.664,.058,.037,'y',6)
  }
  }
  if(hi)repeat(25,(i,q)=>{for(const s of signs)fastener(table,(q-.5)*3.391,-.085+s*.046,(L+.166)/2,.014)})
 }
 const drives=[]
 for(const s of signs){
  const a=s*R
  B(ways,dark,a,.111,0,.328,.312,L)
  rail(ways,a+.062*s,.298,0,L-.068,'z',hi)
  drives.push(moving(G(ways,a-.078*s,.285,0)))
  drives.at(-1).thread=screw(drives.at(-1),0,0,0,L,'z',.028,hi)
  for(const v of signs){
   rounded(ways,graphite,a,.171,v*(L/2),.376,.465,.108,.049)
   if(hi)studs(ways,a,.167,v*L/2+.058,.279,.355,2)
   C(ways,black,a-.078*s,.285,v*(L/2+.057),.069,.039,'z',10)
  }
  B(ways,black,a,.194,-L/2-.157,.238,.245,.276)
  if(hi){
   repeat(34,(i,q)=>B(ways,carbon,a+s*.216,.364,(q-.5)*(L-.18),.134,.092,.089,.006))
   for(let n=0;n<4;n++)B(ways,gun,a,.168,-L/2-.074-n*.056,.248,.259,.011)
  }
  const yp=mill?1.058:.928
  B(bridge,dark,a,.342,-.542,.329,.123,.667)
  rounded(bridge,dark,a,.725,-.542,.307,yp-.055,.472,.042)
  B(bridge,black,a,.368,-.542,.351,.107,.384)
  if(hi)studs(bridge,a,.773,-.3,.213,.602,3)
 }
 const yb=mill?1.122:1.007
 B(bridge,dark,0,yb,-.581,2*R,.459,.298)
 for(let s of signs)rail(bridge,0,yb+s*.158,-.407,2*R-.189,'x',hi)
 const sx=moving(G(bridge,0,yb,-.386))
 const tsx=screw(sx,0,0,0,2*R,'x',.027,hi)
 B(bridge,black,R-.216,yb,-.637,.366,.237,.36)
 if(hi){
  repeat(24,(i,q)=>B(bridge,carbon,(q-.5)*(2*R-.18),yb+.284,-.64,.098,.097,.141))
  for(const s of signs)B(bridge,gun,0,yb+s*.219,-.588,2*R,.015,.312)
 }
 rounded(slide,graphite,0,yb,-.294,.613,1.046,.129,.028)
 for(const s of signs){
  rail(slide,s*.198,yb,-.211,.917,'y',hi)
  B(slide,black,s*.18,yb+.168,-.36,.132,.148,.098)
 }
 const sz=moving(G(slide,0,yb,-.206))
 const tsz=screw(sz,0,0,0,.913,'y',.024,hi)
 B(slide,black,0,yb+.621,-.263,.239,.198,.233,.012)
 C(slide,gun,0,yb+.707,-.263,.105,.06)
 if(hi)studs(slide,0,yb,-.221,.534,.945,5,.014)
 const shell=mill?carbon:shiny
 C(head,shell,0,.777,0,.146,.939,'y',hi?40:14)
 C(head,graphite,0,1.312,0,.153,.162)
 C(head,black,0,1.406,0,.087,.041)
 for(let h of [.476,.942]){
  B(head,dark,0,h,-.123,.415,.116,.205,.012)
  C(head,gun,0,h,0,.191,.116)
  if(hi)studs(head,0,h,.114,.283,.036,1,.023)
 }
 if(hi){
  repeat(7,i=>C(head,black,0,1.196+.027*i,0,.158,.013))
  for(let s of signs){
   C(head,alloy(),s*.178,.516,-.142,.035,.067,'y',6)
   C(head,s>0?brass:gun,s*.083,.106,.022,.031,.057,'x',12,.019)
   duct(head,s>0?blue:graphite,[[s*.171,.484,-.136],[s*.194,.52,-.162],[s*.293,.468,.052],[s*.216,.23,.042],[s*.08,.101,.022]],.022)
  }
  duct(head,black,[[0,1.416,0],[-.063,1.538,-.117],[-.114,1.552,-.284],[-.171,1.218,-.165],[-.116,1.197,-.048]],.027)
  for(let s of signs){
   for(let h of [.476,.942]){
    B(head,graphite,s*.123,h,.148,.067,.102,.081,.011)
    fastener(head,s*.123,h,.191,.019)
   }
  }
  repeat(3,i=>ring(head,gun,0,.335+i*.031,0,.148,.006,'y',32))
  repeat(9,i=>ring(head,gun,0,.596+.026*i,0,.146,.002,'y',32))
  label(head,0,.722,.148,.232,.096,mill?'MR-1':'CNC',black)
 }
 const rotor=moving(G(head))
 C(rotor,shiny,0,.252,0,.107,.118,'y',16,.07)
 C(rotor,carbon,0,.163,0,.073,.082,'y',8)
 C(rotor,shiny,0,.062,0,job?job.radius:.021,.124,'y',16)
 if(hi){
  repeat(3,(j)=>{
   const helix=[]
   repeat(18,(i,q)=>{const a=4.23*q+j*tau/3;helix.push([.019*Math.sin(a),.006+.084*q,.019*Math.cos(a)])})
   if(job)for(const v of helix){v[0]*=job.radius/.025;v[2]*=job.radius/.025}
   pipe(rotor,graphite,helix,job?.003:.006,17,5)
  })
  for(const y of [.175,.195,.265])ring(rotor,gun,0,y,0,y<.2?.07:.103,.005,'y',24)
 }
 B(rotor,brass,0,.124,.072,.02,.035,.006)
 if(!mill){
  C(ways,black,R,.171,L/2+.077,.086,.066,'z')
  ring(ways,lit('#a3e567'),R,.171,L/2+.117,.054,.009,'z',18)
  label(table,0,-.083,L/2+.087,1.102,.089,'S H A P E O K O',dark)
 }
 // The path and the tool share coordinates, including the start & end of the pass.
 const route=job?.route||new T.CatmullRomCurve3(Array.from({length:48},(_,j)=>{
  const a=tau*j/48;return vec((mill?.495:.746)*Math.tanh(Math.cos(a)*2.3),zbase+.003,(mill?.277:.565)*Math.tanh(Math.sin(a)*2.3))
 }),true)
 const trace=job?null:moving(pipe(work,mill?'#52748b':'#855630',route,.013,160,5)),pt=vec()
 rig.probe={head,bridge,slide,work,trace,route}
 rig.metrics=['X · mm','Y · mm','Lift · mm']
 rig.values=[0,0,0]
 motion.push(t=>{
  const u=clamp((t-.126)/.758)
  route.getPointAt(u,pt)
  const lift=job?job.lift(t):.167*(1-ease(t,0,.126)+ease(t,.884,1))
  bridge.position.z=slide.position.z=head.position.z=pt.z
  slide.position.x=head.position.x=x+pt.x
  head.position.y=y+zbase+lift
  sx.rotation.x=tau*pt.x/tsx.userData.lead;advance(tsz,lift)
  for(const m of drives)m.rotation.z=tau*pt.z/m.thread.userData.lead
  rotor.rotation.y=t*tau*15
  rig.values[0]=pt.x*304.8;rig.values[1]=-pt.z*304.8;rig.values[2]=lift*304.8
  if(hi&&rig.monitor)rig.monitor.read('XYZ',rig.values)
  if(job)job.update(u,t)
  else {trace.geometry.setDrawRange(0,Math.floor(u*160)*30);trace.visible=u>0}
 })
 readings([0,'Z lowers the cutter to the blank.'],[.126,'Two Y drives move the bridge. X moves the spindle across it.'],[.884,'Z retracts clear of the finished contour.'])
}


export function turning(rig){
 const {part,hi,motion,cover,readings}=rig
 const box=part('base','Chip cabinet','The stand supports the bed. The recessed tray below the ways collects chips.',[0,-.64,0])
 const casework=part('case','Enclosure','Folded end shields and work light surround the cutting space.',[-.73,.68,-1.21])
 const door=cover(part('door','Viewing window','The front cover separates the operator from the chuck. Operate gives a cutaway view.',[-.56,.697,1.51],0,.51))
 const ctrl=cover(part('panel','Operator console','The screen and jog controls sit on the right, outside the work envelope.',[1.71,.28,.363]))
 const bed=part('ways','Bed & ways','Two ground ways establish the spindle axis. On a lathe the long axis is called Z.',[0,.076,.54])
 const spindle=part('chuck','Headstock & chuck','Three jaws grip a round bar. Watch the work rotate with the spindle.',[-1.11,.59,.314])
 const saddle=part('saddle','Z carriage','The saddle runs parallel to the axis of the bar. A screw advances it along the ways.',[.036,.383,1.212])
 const tool=part('tool','X slide & insert','The cross slide brings the gold insert toward the centerline. Axial feed leaves a smaller diameter behind.',[.182,1.023,1.91])
 const tail=part('tail','Tailstock','The quill can support long work from the right. Here it stays parked clear of a short blank.',[1.05,.69,-.273])
 const gray='#485058',ivory='#eeece4',metal=alloy(),cy=3.557,zc=.238
 B(box,gray,-.173,1.33,0,2.665,2.274,2.413,.033)
 for(const s of signs){
  for(const v of signs)foot(box,-.17+s*1.211,v*1.069,.265)
  for(const [h,H] of [[1.027,1.118],[1.99,.492]]){
   rounded(box,carbon,s*.81-.17,h,1.207,.962,H,.026,.023)
   rounded(box,'#59616a',s*.81-.17,h,1.247,.924,H-.044,.072,.017)
   B(box,carbon,s*.81-.17,h+H/2-.128,1.291,.871,.098,.068,.019)
   if(h<1.5)B(box,metal,s*.45-.17,h,1.283,.041,.221,.022)
  }
 }
 vent(box,-.17,1.317,1.22,.444,.812,16)
 B(box,gray,0,2.47,0,3.468,.163,3.214,.046)
 B(box,ivory,-.184,2.694,0,3.051,.348,2.806,.043)
 B(box,carbon,-.184,2.871,0,2.944,.027,2.684)
 if(hi)repeat(21,(i,q)=>B(box,gun,(q-.5)*2.7-.17,2.897,.818,.047,.021,.562))
 B(casework,ivory,-.181,3.627,-1.294,3.051,1.743,.195)
 const canopy=cover(part('canopy','Top panel','The top panel and light cover the machine bed. The section view removes them for visibility.',[-.82,1.474,-.85]))
 B(canopy,ivory,-.181,4.453,0,3.066,.123,2.635,.035)
 B(canopy,lit('#fff9df'),-.185,4.38,.517,2.699,.046,.077)
 B(casework,ivory,-1.341,3.625,0,.722,1.677,2.798,.037)
 B(casework,ivory,1.292,3.642,0,.096,1.714,2.69)
 label(casework,-1.34,3.88,1.403,.57,.255,'8L',ivory,carbon)
 estop(casework,-1.446,3.066,1.408,1)
 rim(door,gray,.175,3.829,1.369,2.322,1.304,.122,.107,.076)
 B(door,glass('#8fb4bd',.192),.175,3.829,1.366,2.135,1.13,.045)
 B(door,ivory,.175,3.004,1.333,2.348,.355,.174)
 handle(door,1.217,3.797,1.431,.573,.025)
 bar(ctrl,gray,[1.331,1.822,.115],[1.619,1.822,.79],.057)
 bar(ctrl,gray,[1.619,1.822,.79],[1.619,3.443,1.413],.057)
 const monitor=G(ctrl,1.228,4.016,1.559,-.209)
 rounded(monitor,gray,0,0,0,.921,1.263,.201)
 const panel=display(monitor,0,.091,.105,.816,.776,'8L  /  TURN',jade)
 estop(monitor,.267,-.425,.11,.716)
 repeat(4,i=>C(monitor,i===1?jade:black,-.31+.116*i,-.424,.149,.046,.084,'z',10))
 B(monitor,gray,0,-.641,.123,.912,.079,.404)
 B(monitor,carbon,0,-.579,.188,.812,.084,.246,.012)
 for(let s of signs){
  B(bed,gray,-.016,3.015,zc+s*.257,2.455,.234,.201)
  B(bed,metal,-.016,3.155,zc+s*.257,2.451,.079,.147)
 }
 const feed=moving(G(bed,0,3.079,zc+.387))
 const stud=screw(feed,0,0,0,2.311,'x',.031,hi)
 const chuck=moving(G(spindle,-.984,cy,zc))
 for(let [x,r,d,c] of [[.017,.376,.082,graphite],[.153,.329,.209,alloy('#838990')],[.269,.322,.035,metal],[.292,.217,.024,gun]]){
  C(chuck,c,x,0,0,r,d,'x',hi?48:18)
 }
 repeat(3,i=>{
  const jaw=G(chuck);jaw.rotation.x=tau*i/3
  B(jaw,graphite,.323,.211,0,.077,.199,.124)
  B(jaw,metal,.393,.159,0,.124,.102,.103)
  if(hi){fastener(jaw,.364,.26,0,.021,'x');fastener(jaw,.295,-.268,0,.025,'x')}
 })
 const bronze=alloy('#d4a35f'),round=alloy('#f1c881')
 const barStart=.405,barEnd=1.294
 const unturned=moving(G(chuck,barStart))
 C(unturned,bronze,.5,0,0,.108,1,'x',36)
 C(chuck,round,(barStart+barEnd)/2,0,0,.079,barEnd-barStart,'x',32)
 C(chuck,graphite,barEnd+.002,0,0,.019,.005,'x',16)
 const car=moving(G(saddle,0,0,zc)),slide=moving(G(tool,0,0,zc))
 B(car,gray,0,3.239,.189,.461,.101,1.241,.021)
 B(car,ivory,0,3.121,.771,.452,.318,.177,.011)
 B(car,carbon,0,3.126,.876,.241,.206,.121,.02)
 for(let s of signs)rail(car,s*.152,3.302,.179,1.057,'z',hi)
 B(slide,metal,0,3.383,.181,.408,.095,.648)
 B(slide,black,.034,3.509,.263,.246,.183,.271,.008)
 B(slide,graphite,-.119,cy-.029,.142,.079,.068,.32)
 B(slide,brass,-.119,cy,-.006,.053,.023,.049).rotation.y=.35
 for(let v of signs)for(let s of signs)C(slide,gun,.036+s*.074,3.615,.275+v*.073,.024,.043,'y',6)
 B(tail,ivory,.946,3.379,zc,.355,.393,.347,.022)
 C(tail,ivory,.939,cy,zc,.159,.361,'x',18)
 C(tail,metal,.733,cy,zc,.075,.174,'x')
 C(tail,metal,.587,cy,zc,.073,.141,'x',20,0)
 ring(tail,carbon,1.187,cy,zc,.213,.024,'x',24)
 repeat(3,i=>bar(tail,gun,[1.184,cy,zc],[1.184,cy+.214*Math.cos(i*tau/3),zc+.214*Math.sin(i*tau/3)],.014))
 if(hi){
  duct(casework,graphite,[[-1.019,3.996,-.501],[-.606,4.061,-.368],[-.477,3.864,-.072]],.032)
  C(casework,orange,-.477,3.845,-.072,.046,.068)
  studs(car,0,3.116,.868,.378,.208,2,.019)
  studs(door,.175,3.83,1.429,2.203,1.192,3)
 }
 rig.probe={car,slide,chuck,unturned}
 rig.metrics=['Axial · mm','Infeed · mm','Turns'];rig.values=[0,0,0]
 motion.push(t=>{
  const travel=.584*ease(t,.181,.843)
  chuck.rotation.x=-tau*7*t;feed.rotation.x=-tau*travel/stud.userData.lead
  car.position.x=slide.position.x=.429-travel
  slide.position.z=zc+.115+.14*(1-ease(t,0,.181)+ease(t,.843,1))
  unturned.scale.x=barEnd-barStart-travel
  rig.values[0]=-travel*304.8;rig.values[1]=(zc+.255-slide.position.z)*304.8;rig.values[2]=t*7
  if(hi)panel.read('ZXR',rig.values)
 })
 readings([0,'X approaches the rotating bar.'],[.181,'Z feeds left. The reduced diameter grows behind the insert.'],[.843,'X backs away. The chuck still holds the part.'])
}

