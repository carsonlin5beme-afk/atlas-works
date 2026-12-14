import {T,G,B,C,wood,mesh,mat,ring,bar,pipe,vec,shade,pi,half,tau,signs,carbon,black,graphite,gun,white,orange,jade,red,amber,brass,lit,alloy,glass,clamp,smooth,ease,repeat,rounded,rim,label,fastener,studs,foot,display,vent,wheel,estop,duct,handle,screw,rail,stand,moving,frame} from './instrument.js'

export function cyclone(rig){
 const {part,cover,motion,readings,hi}=rig
 const yellow='#ec9b0f',sun='#f4b327',steel=alloy()
 const upright=part('rack','Support bracket','The support carries the separator and blower while the barrel can be removed.',[-.91,0,-.468])
 for(let s of signs){
  B(upright,graphite,s*.944,2.262,-.649,.128,4.412,.141)
  B(upright,carbon,s*.944,.075,0,.193,.147,1.674)
  B(upright,yellow,s*.845,2.816,-.259,.091,.371,.802)
  bar(upright,yellow,[s*.844,2.667,.21],[s*.844,3.327,-.593],.051)
  if(hi)repeat(9,i=>fastener(upright,s*.947,.421+i*.468,-.573,.018))
 }
 for(const s of signs){
  B(upright,yellow,s*.612,2.658,0,.669,.087,1.249)
  B(upright,yellow,0,2.658,s*.452,.571,.087,.346)
 }
 B(upright,carbon,0,4.281,-.636,1.981,.228,.216)
 const bin=cover(part('barrel','Chip barrel','Gravity carries separated chips into the sealed drum.',[0,-.37,.27]))
 C(bin,carbon,0,1.09,0,.821,2.144,'y',hi?56:20)
 for(const y of [.094,.532,1.456,2.097])C(bin,black,0,y,0,.848,.091)
 C(bin,steel,0,2.143,0,.86,.067)
 C(bin,graphite,0,2.189,0,.891,.062)
 C(bin,gun,0,2.248,0,.329,.094)
 label(bin,0,1.086,.83,.855,.153,'DUST  /  01',carbon)
 const neck=part('chute','Drop tube','The short drop tube connects the cone outlet to the lid.',[0,.09,.679])
 C(neck,gun,0,2.442,0,.218,.441)
 if(hi)repeat(10,i=>C(neck,steel,0,2.31+i*.032,0,.228,.019))
 const cone=cover(part('cone','Cyclone','The tangential inlet starts a vortex. Heavier chips move outward and spiral down the tapered wall.',[.815,.252,.487]))
 C(cone,sun,0,3.229,0,.572,1.138,'y',hi?48:22,.225)
 C(cone,yellow,0,4.059,0,.625,.628,'y',hi?48:22)
 C(cone,steel,0,3.78,0,.662,.074)
 C(cone,graphite,.436,3.968,.627,.174,.774,'z')
 C(cone,black,.436,3.968,1.05,.199,.112,'z')
 C(cone,gun,.436,3.968,1.112,.152,.014,'z')
 C(cone,black,.436,3.968,1.121,.131,.011,'z')
 label(cone,-.051,4.168,.627,.813,.167,'CYCLONE',yellow,black)
 const filter=part('filter','Pleated filter','Air reverses up the center toward the filter. Folds add surface area for collecting fine particles.',[0,.693,-.337])
 C(filter,'#e0cbaa',0,4.399,0,.33,.689)
 repeat(hi?49:17,(i)=>{const a=i*tau/(hi?49:17);B(filter,'#b29468',.336*Math.sin(a),4.391,.336*Math.cos(a),.018,.615,.06).rotation.y=a})
 for(let y of [4.07,4.719])C(filter,gun,0,y,0,.364,.056)
 const motor=part('fan','Blower','The wheel moves air through the collector. Its speed and the particle paths in this animation are illustrative.',[0,1.089,.174])
 const cap=cover(part('hood','Motor housing','The vented cover surrounds the drive and air outlet.',[.185,1.854,-.311]))
 C(cap,carbon,0,4.903,0,.591,1.033,'y',hi?48:20,.706)
 C(cap,black,0,5.403,0,.534,.187,'y',hi?48:20,.602)
 C(cap,gun,0,5.51,0,.459,.034)
 for(let y of [4.434,4.591,5.263,5.372])C(cap,graphite,0,y,0,.71-(y-4.395)*.113,.032)
 if(hi)for(let s of signs)vent(cap,s*.126,5.184,.629,.214,.102,5)
 B(cap,graphite,.676,4.736,-.086,.273,.519,.392,.048)
 C(cap,lit('#aad78c'),.682,4.855,.119,.023,.012,'z',12)
 C(motor,gun,0,5.182,0,.322,.409)
 const fan=moving(G(motor,0,4.857,0))
 C(fan,steel,0,.082,0,.476,.042);C(fan,graphite,0,0,0,.108,.15)
 repeat(12,i=>{const f=G(fan,0,0,0,i*tau/12);B(f,steel,.264,0,0,.367,.143,.03).rotation.y=.39})
 if(hi){
  const flow=moving(G(rig.parent))
  const ghost=glass('#98734c',.145)
  C(flow,ghost,0,1.09,0,.821,2.144,'y',42)
  C(flow,ghost,0,3.229,0,.572,1.138,'y',42,.225)
  C(flow,ghost,0,4.059,0,.625,.628,'y',42)
  C(flow,glass('#97734c',.17),.436,3.968,.627,.174,.774,'z')
  for(const [h,r] of [[.074,.822],[2.138,.844],[2.673,.229],[3.763,.581],[4.348,.623]])ring(flow,gun,0,h,0,r,.017,'y',32)
  const paths=[[],[]]
  repeat(98,(i,q)=>{
   const angle=3.76*pi*q,r=.48*(1-.865*q*q)
   paths[0].push([r*Math.cos(angle),3.968-2.282*q,-r*Math.sin(angle)])
   paths[1].push([.102*Math.sin(angle),2.934+q*1.111,.102*Math.cos(angle)])
  })
  paths[0].unshift([.436,3.968,1.121],[.436,3.968,.53])
  const rays=paths.map((pts,i)=>{
   const curve=new T.CatmullRomCurve3(pts.map(a=>vec(...a)))
   pipe(flow,glass(i?'#34c7e8':'#dd8534',.42),curve,.018,93,5)
   const dots=[]
   repeat(i?8:21,()=>dots.push(moving(C(flow,lit(i?'#0c97b6':'#c45f0f'),0,0,0,i?.049:.052,.067,'y',9))))
   return {curve,dots}
  })
  motion.push((t,f,track)=>{
   flow.visible=track==='operate'&&(!rig.solo||rig.context)
   rays.forEach(({curve,dots})=>dots.forEach((m,i)=>curve.getPointAt((t*2+i/dots.length)%1,m.position)))
   fan.rotation.y=t*9*tau
  })
 }
 readings([0,'Amber chips enter from the side.'],[.24,'The outer spiral descends toward the bin.'],[.56,'Blue marks air rising back to the filter.'],[.83,'The blower maintains the flow. Paths are schematic.'])
}
export function snow(rig){
 const {part,cover,hi,motion,readings}=rig
 const silver=alloy('#c8c6c5',.42,.434),X=-.829
 const support=part('support','Support table','This study reserves bench space for the two units. Site and process requirements need a qualified review.',[0,-.59,0])
 stand(support,4.644,2.39,2.67,hi,alloy())
 const local=(...args)=>G(part(...args),X,2.67,0)
 const body=local('body','Chamber shell','The solid exterior is based on the product photograph. Interior geometry is a conceptual section.',[-.31,.431,-.856])
 const door=local('front','Front panel','The real front is opaque. Switch to Operate for a diagram of the process inside.',[-.392,.052,.981],0,.549)
 cover(door.parent)
 const panel=local('console','Top controls','The screen and red control sit above the front panel.',[.292,.526,.371])
 const optics=local('optics','Scan head','The moving spot marks the selected area of a layer. The optics and beam path are schematic.',[.523,.178,.163])
 const rake=local('rake','Recoater','A traverse lays a fresh, even powder layer across the build area.',[-.395,.116,.561])
 const build=local('bed','Build piston','The bed indexes downward to leave space for the next thin layer. Vertical travel is enlarged.',[.448,0,.951])
 const gas=G(part('nitro','Nitrogen unit','The separate NitroPod supplies nitrogen. Its placement and connections here are illustrative.',[.621,.204,0]),.821,2.67,0)
 rounded(body,gun,0,.131,0,1.108,.201,1.09,.059)
 rounded(body,silver,0,1.117,-.511,1.174,2.131,.142,.091)
 for(let s of signs){
  B(body,silver,.565*s,1.12,0,.056,2.005,1.089,.016)
  if(hi)repeat(17,i=>B(body,gun,.594*s,1.533+.018*i,-.076,.004,.007,.561))
 }
 rounded(body,silver,0,2.109,0,1.18,.169,1.124,.069)
 B(body,gun,0,.273,0,1.071,.139,1.074)
 rounded(door,graphite,0,.925,.532,1.153,1.759,.104,.081)
 rounded(door,silver,0,.926,.579,1.155,1.74,.088,.078)
 label(door,0,.231,.625,.31,.044,'snowpod','#c3bfbd',white)
 rounded(panel,black,0,1.984,.472,1.173,.414,.262,.066)
 const screen=display(panel,-.032,1.993,.581,.501,.291,'SNOW X','#6498ff')
 estop(panel,.426,2.025,.604,.59)
 B(optics,carbon,0,1.674,0,.791,.277,.595,.029)
 vent(optics,0,1.701,.3,.513,.111,5)
 C(optics,gun,0,1.493,0,.155,.101);C(optics,black,0,1.437,0,.114,.047)
 const piston=moving(G(build))
 C(piston,gun,0,.622,0,.103,.496)
 B(piston,graphite,0,.909,0,.571,.101,.57,.011)
 B(piston,alloy(),0,.989,0,.482,.077,.482)
 B(piston,alloy('#a1a0a1',.764),0,1.049,0,.489,.051,.479)
 C(piston,graphite,0,1.044,0,.119,.03)
 for(const s of signs){
  B(rake,gun,s*.372,1.024,0,.243,.102,.616)
  B(rake,gun,0,1.024,s*.277,.501,.102,.061)
  B(rake,graphite,s*.406,.686,-.113,.102,.674,.221)
 }
 ring(piston,alloy(),0,1.076,0,.099,.026,'y',32)
 for(const s of signs)rail(rake,0,1.056,.36*s,.977,'x',hi)
 const blade=moving(G(rake))
 B(blade,gun,0,1.141,0,.081,.092,.781,.009)
 B(blade,brass,0,1.098,0,.037,.027,.54)
 const powder=moving(G(rake,-.244,1.079,0))
 B(powder,alloy('#a49f9b',.84),.5,-.02,0,1,.053,.472)
 const ray=moving(G(optics,0,1.423,0)),beam=C(ray,lit('#ff712b'),0,-.5,0,.005,1,'y',8)
 const point=moving(G(optics));C(point,lit('#ff8932'),0,0,0,.022,.016)
 const scan=moving(G(build));const fused=moving(pipe(scan,alloy('#405263'),Array.from({length:65},(_,i)=>[.098*Math.cos(i*tau/64),1.09,-.098*Math.sin(i*tau/64)]),.013,64,8))
 rounded(gas,white,0,.713,0,.977,1.389,.969,.064)
 rounded(gas,graphite,0,.719,.49,.887,1.333,.05,.049)
 vent(gas,0,.537,.522,.715,.709,hi?23:8)
 label(gas,0,1.214,.52,.454,.073,'NITROPOD',graphite)
 C(gas,lit('#88ffbf'),.293,1.051,.526,.027,.018,'z',12)
 if(hi)studs(gas,0,.712,.521,.798,1.202,3,.014)
 duct(gas,carbon,[[0,.89,-.461],[-.237,1.037,-.695],[-1.169,.841,-.657],[-1.619,.678,-.497]],.031)
 motion.push((t,f,mode)=>{
  const u=ease(t,.476,.889),a=u*tau
  piston.position.y=-.038*ease(t,0,.118)
  blade.position.x=-.416+.832*ease(t,.119,.444)
  powder.scale.x=.488*clamp((blade.position.x+.244)/.488)
  powder.visible=mode==='operate'&&powder.scale.x>.001
  point.position.set(.098*Math.cos(a),1.1,-.098*Math.sin(a))
  if(hi)screen.read('XYZ',[point.position.x*304.8,-point.position.z*304.8,piston.position.y*304.8])
  const v=vec().subVectors(point.position,ray.position)
  ray.scale.y=v.length()
  ray.quaternion.setFromUnitVectors(vec(0,-1,0),v.normalize())
  point.visible=ray.visible=mode==='operate'&&u>0&&u<1
  fused.visible=mode==='operate'&&u>0
  fused.geometry.setDrawRange(0,Math.floor(u*64)*48)
 })
 readings([0,'The piston lowers. Travel is exaggerated.'],[.119,'The recoater spreads a new layer.'],[.476,'The orange spot traces the fusion area.'],[.889,'One layer complete. This is a process diagram.'])
}


export function recovery(rig){
 const {part,hi,cover,motion,readings}=rig,m=alloy(),dark=alloy('#717d88',.37)
 const base=part('base','Process bench','This reserved area represents specialist recovery work. Equipment selection depends on the powder and site.',[0,-.638,0])
 stand(base,3.491,2.117,2.261,hi,m)
 const hopper=part('hopper','Catch basin','A tapered basin illustrates a collection space under the work surface. This is a layout concept.',[0,.053,.652])
 for(const s of signs){
  B(hopper,dark,0,2.56,s*.625,2.559,.094,.711).rotation.x=-s*.716
  B(hopper,m,1.239*s,2.569,0,.126,.486,1.611)
 }
 B(hopper,graphite,0,2.351,0,2.384,.177,.836)
 const shell=part('housing','Enclosure','A representative chamber separates the workspace from the surrounding room.',[-.665,.519,-.721])
 B(shell,m,0,3.482,-.801,2.993,1.683,.066)
 for(const s of signs){
  B(shell,m,1.455*s,3.459,0,.074,1.702,1.667)
  if(hi)studs(shell,s*1.459,3.528,.837,.043,1.44,6,.016)
 }
 B(shell,gun,0,4.281,0,2.976,.086,1.709,.028)
 B(shell,lit('#fffcdb'),0,4.209,0,2.648,.058,.255)
 const ports=cover(part('window','Glove ports','The front panel carries flexible gloves and a viewing pane. The section reveals the fixture behind them.',[-.093,.291,1.206],0,.528))
 rim(ports,dark,0,3.506,.853,2.917,1.609,.109,.043,.075)
 B(ports,glass('#87b8ce',.177),0,3.529,.854,2.721,1.421,.024)
 B(ports,m,0,3.106,.861,2.734,.646,.041)
 for(let s of signs){
  const a=G(ports,.639*s,3.154,.901)
  C(a,carbon,0,0,0,.224,.083,'z',22)
  ring(a,m,0,0,.043,.233,.027,'z',24)
  duct(a,graphite,[[0,0,0],[0,.023,-.23],[-s*.107,-.086,-.401],[-s*.208,-.034,-.478]],.146)
  if(hi)repeat(10,i=>fastener(a,.258*Math.cos(i*tau/10),.258*Math.sin(i*tau/10),.037,.012))
 }
 const tray=part('deck','Perforated deck','A slotted surface surrounds a tilting fixture. The fixture keeps hold of the part as its orientation changes.',[0,.496,.764])
 B(tray,m,0,2.824,0,2.858,.081,1.538)
 if(hi)repeat(23,(i,q)=>repeat(6,(j,u)=>B(tray,carbon,(q-.5)*2.556,2.866,(u-.5)*1.282,.031,.004,.162)))
 for(const s of signs){
  B(tray,dark,.841*s,3.108,0,.156,.495,.449,.032)
  C(tray,gun,.801*s,3.331,0,.179,.184,'x')
 }
 const turn=part('fixture','Tilt fixture','The pivots and disk rotate about a common axis. This sample motion illustrates access to different faces.',[.956,.886,.892])
 const disk=moving(G(turn,0,3.334,0))
 C(disk,gun,0,0,0,.049,1.653,'x')
 C(disk,m,0,0,0,.534,.101,'y',hi?48:20)
 repeat(4,i=>{const a=G(disk,0,0,0,i*half);B(a,graphite,0,.052,.361,.031,.004,.253);fastener(a,0,.061,.227,.029,'y')})
 const work=moving(G(part('work','Sample part','This compact sample represents an as-printed part awaiting inspection.',[.376,1.318,.217]),0,3.334,0))
 C(work,dark,0,.102,0,.202,.101)
 repeat(5,i=>ring(work,m,0,.151+i*.037,0,.14-.01*i,.021,'y',20))
 const pend=part('panel','Control pod','A separate control module represents the handling equipment.',[.896,.183,.262])
 B(pend,graphite,1.57,3.703,.523,.28,.948,.439,.027)
 estop(pend,1.569,3.894,.749,.844)
 for(let i=0;i<3;i++)C(pend,[jade,orange,black][i],1.566,3.417+i*.118,.762,.043,.031,'z',16)
 motion.push(t=>{work.rotation.x=disk.rotation.x=.83*Math.sin(tau*t)})
 readings([0,'The sample stays fixed to the tilting disk.'],[.25,'The front face tips toward the window.'],[.51,'The tilt reverses to expose the other face.'],[.88,'The fixture levels again.'])
}

