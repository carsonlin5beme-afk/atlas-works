import {T,G,B,C,wood,mesh,mat,ring,bar,pipe,vec,shade,pi,half,tau,signs,carbon,black,graphite,gun,white,orange,jade,red,amber,brass,lit,alloy,glass,clamp,smooth,ease,repeat,rounded,rim,label,fastener,studs,foot,display,vent,wheel,estop,duct,handle,screw,advance,rail,stand,moving,frame} from './instrument.js'

// A unit carriage in a normalized frame. Actual widths and heights come
// from the station, including both of the alternative Modix installations.
export function printers(rig,large,size,count=2,kind='meter',bare=false){
 const {hi,part,cover,motion,readings}=rig,[W,D,H]=size
 const w=large?W:2.019,d=large?D:2.064,h=large?H:2.333,base=large||bare?0:2.5
 const ink=black,silver=alloy('#abb5c1'),accent=large?'#e74732':orange,scale=new T.Vector3(w/2,h/2.36,d/2)
 if(!large&&!bare){
  const table=part('stand','Media bench','Spools and dry boxes stay below the two independent machines.',[0,-.72,0])
  stand(table,W,D,2.5,hi)
  B(table,graphite,0,1.493,0,W-.38,.08,D-.387)
  for(const i of [-1,0,1]){
   const a=G(table,i*1.432,1.898,.031)
   B(a,'#3d4853',0,0,0,1.326,.676,1.952,.031)
   B(a,black,0,.227,0,1.384,.097,1.997)
   B(a,gun,0,.123,.982,.473,.128,.044)
   if(hi)label(a,0,-.095,.982,.547,.132,['01   PLA','02   PETG','03   TPU'][i+1],white,carbon)
  }
  repeat(6,(i,q)=>{
   const r=G(table,(q-.5)*3.591,.912,.797)
   C(r,[jade,'#cdb48e',orange,'#6389a7',white,red][i],0,0,0,.306,.367,'z',18)
   for(const s of signs)C(r,graphite,0,0,s*.185,.346,.027,'z',18)
   C(r,black,0,0,.201,.113,.024,'z',16)
   if(hi)ring(r,gun,0,0,.218,.128,.019,'z',16)
  })
 }
 const frameSet=part('frame','Rigid frame','Corner members hold the top motion plane square to the vertical guides.',[0,0,0])
 const shell=part('skin','Outer panels','Rear and side panels surround the print envelope. The frame carries the mechanical loads.',[-.17*w,.16*h,-.55*d])
 const door=cover(part('door',large?'Split doors':'Front door','The view through the front gives way to an unobstructed section in Operate.',[0,.022*h,.58*d],0,.55))
 const lid=cover(part('top',large?'Upper hood':'Roof panel','The top closes the chamber over the moving cable and filament path.',[-.07*w,.347*h,-.114*d],.017,.57))
 const motors=part('motors','Z drives',large?'Four corner screws support the moving bed. Their turns stay synchronized in this study.':'The platform descends on its Z drives. The XY mechanism stays at the top of the chamber.',[.16*w,.067*h,-.205*d])
 const gantry=part('beam','XY motion',large?'The crossbeam moves front to back. A toothed belt positions the carriage along its span.':'In CoreXY the two drive pulleys combine their motion. Watch both turn as the tool traces a circle.',[-.108*w,.19*h,.124*d])
 const carriage=part('tool','Print head','The drive feeds filament toward a heater and nozzle. Look under the fan for the brass tip.',[.279*w,.137*h,.451*d])
 const platform=part('bed','Build platform','The platform lowers by the height already deposited. The last turn stays aligned with the nozzle.',[-.127*w,-.046*h,.301*d])
 const sample=part('part','Printed wall','A continuous spiral makes the wall. Its bead and pitch are exaggerated so you can see the layers.',[.198*w,.027*h,.603*d])
 const panel=part('panel','Controls','The exterior display is fixed to the enclosure, separate from the moving gantry.',[large?-.29*w:.169*w,-.076*h,.329*d])
 rig.prints=[]
 rig.metrics=['X · mm','Y · mm','Turns'];rig.values=[0,0,0]
 repeat(large?1:count,(i,q)=>{
  const cx=large||bare?0:(q-.5)*2.45
  const local=p=>{const v=G(p,cx,base,0);v.scale.copy(scale);return v}
  const chassis=local(frameSet),skin=local(shell),doors=local(door),roof=local(lid),drive=local(motors),beam=moving(G(local(gantry))),head=moving(G(local(carriage))),bed=moving(G(local(platform))),samplePart=moving(G(local(sample))),ctrl=local(panel)
  const front=.976,mid=large?1.49:1.79,level=mid-.269,top=large?1.682:2.203,thin=large?.052:.093,span=large?.765:.592
  const dark=large?'#1e2227':'#23272c',smoke=glass('#879dab',large?.136:.114)
  B(chassis,carbon,0,.145,0,1.966,.152,1.918)
  B(chassis,ink,0,.243,0,1.845,.038,1.836)
  for(let s of signs){
   for(let v of signs){
    const a=s*(.987-thin/2),b=v*(.98-thin/2)
    B(chassis,dark,a,1.207,b,thin,2.217,thin)
    C(chassis,black,a*.939,.045,b*.957,.054,.089,'y',10)
    if(hi)B(chassis,gun,a,1.201,b+thin/2+.001,.009,2.106,.005)
   }
   for(const y of [.113,top,2.298]){
    const edge=s>0&&y>.5?doors:chassis
    B(edge,dark,0,y,s*.932,1.961,thin,.079)
   }
   B(skin,large?glass('#65727c',.305):graphite,s*.973,1.243,0,.034,2.088,1.85)
   B(chassis,dark,s*.929,mid,-.027,.106,.059,1.767)
   B(chassis,silver,s*.85,mid,-.026,.023,.045,1.643)
   if(hi)B(skin,gun,s*.996,top-.239,0,.006,.013,1.684)
  }
  B(skin,dark,0,1.192,-.947,1.889,2.163,.063)
  B(roof,dark,0,2.318,0,1.964,.061,1.946,.018)
  B(roof,lit('#d1efff'),0,2.271,.699,1.596,.018,.045)
  let readout
  if(large){
   B(doors,ink,0,1.637,.961,1.975,.198,.066)
   B(roof,smoke,0,1.997,.956,1.894,.529,.026)
   label(doors,0,1.641,1.003,.508,.127,'Modix',ink,'#ef382a')
   for(let s of signs){
    const a=G(doors,s*.469,.887,.977)
    rim(a,dark,0,0,0,.929,1.332,.032,.033,.024)
    B(a,smoke,0,0,0,.895,1.291,.017)
    handle(a,-s*.377,.033,.023,.349,.018)
    if(hi){studs(a,0,0,.021,.884,1.276,5,.009);studs(roof,0,1.978,.987,1.841,.392,3,.011)}
    for(let v of signs)B(a,graphite,s*.459,v*.482,.026,.049,.112,.049)
   }
   const pos=G(ctrl,-.69,1.634,1.031)
   B(pos,red,0,0,0,.481,.294,.077,.018)
   readout=display(pos,0,.004,.038,.439,.257,'MODIX  /  PRINT',red);readout.rotation.x=-.125
   label(doors,-.924,.541,1.004,.511,.073,kind==='meter'?'BIG-METER':kind==='big'?'BIG-60':'LARGE',carbon,'#ec5636',half)
   estop(ctrl,-.755,.126,.977,.49)
   C(ctrl,lit('#81d5a0'),-.624,.125,.997,.029,.012,'z',12)
   for(let s of signs)B(chassis,red,s*.972,.251,0,.023,.041,1.802)
  }else{
   rim(doors,ink,0,1.215,.974,1.936,2.181,.083,.049,.087)
   B(doors,smoke,0,1.213,.968,1.759,2.007,.019)
   B(doors,orange,.852,1.212,1.002,.064,1.951,.034,.012)
   B(doors,gun,-.848,1.216,1.004,.059,1.932,.026)
   for(const v of signs)B(doors,black,-.875,1.212+v*.731,1.022,.115,.299,.055,.01)
   label(doors,-.726,1.818,1.008,.637,.087,'CORE ONE L',black,white,-half)
   label(doors,-.722,.551,1.007,.356,.064,'PRUSA',black,white,half)
   B(ctrl,lit('#66d9fd'),0,.259,1.009,1.451,.017,.012)
   rounded(ctrl,black,0,.141,1.044,.678,.234,.106,.022)
   readout=display(ctrl,-.064,.139,1.087,.399,.211,'PRUSA')
   wheel(ctrl,.227,.139,1.055,.071)
  }
  // Distinct chamber fans, feed rollers and guide carriages.
  const screws=[],pulleys=[],fans=[]
  for(const s of signs){
   const a=s*.192
   B(skin,black,a,mid+.184,-.895,.351,.351,.08)
   if(hi){
    ring(skin,gun,a,mid+.184,-.851,.145,.016,'z',23)
    const fan=moving(G(skin,a,mid+.184,-.828));fans.push(fan)
    repeat(7,j=>{const r=G(fan);r.rotation.z=j*tau/7;B(r,graphite,0,.083,.001,.051,.104,.013).rotation.z=.336})
    C(skin,gun,a,mid+.184,-.811,.057,.026,'z',13)
   }
   const pulley=moving(G(chassis,.837*s,mid+.012,-.789));pulleys.push(pulley)
   C(pulley,silver,0,0,0,.068,.121,'y',16)
   B(pulley,brass,0,.065,.026,.022,.009,.069)
   B(chassis,black,.84*s,mid+.101,-.773,.174,.144,.163)
   B(beam,black,.849*s,mid,-.119,.156,.137,.242)
   B(chassis,gun,s*.797,mid+.049,-.024,.011,.029,1.605)
  }
  {
   const rear=G(skin,0,1.19,-.98,pi);rear.scale.z=.52
   vent(rear,0,0,.001,.912,.521,hi?16:7)
   if(hi)studs(rear,0,.036,.003,1.733,1.913,7,.014)
   if(hi)label(rear,-.501,-.802,.002,.516,.104,large?'MODIX':'PRUSA',graphite,white)
   B(rear,black,.637,-.817,.008,.221,.122,.018)
   B(rear,red,.663,-.817,.021,.051,.078,.009)
   for(const s of signs){
    const block=G(skin,s*.991,1.236,-.137,s*half);block.scale.z=.49
    vent(block,.031,-.674,0,.525,.198,7)
    if(hi)studs(block,0,0,0,1.292,1.516,5,.009)
   }
  }
  const supports=large?signs.flatMap(s=>signs.map(v=>[s*.829,v*.715])):[[-.73,.728],[.73,.728],[0,-.772]]
  for(const [x,z] of supports){
   const rod=moving(screw(drive,x,(mid+.13)/2,z,mid-.279,'y',.017,hi))
   screws.push(rod)
   C(drive,silver,x+(x<0?-.062:.062),(mid+.13)/2,z,.021,mid-.218,'y',10)
   B(drive,carbon,x,.321,z,.129,.149,.119)
   B(bed,graphite,x*.943,-.071,z*.914,.232,.113,.242)
   C(bed,brass,x,-.016,z,.05,.07,'y',10)
  }
  B(beam,graphite,0,mid,-.126,1.682,.114,.101)
  B(beam,silver,0,mid,-.068,1.656,.054,.022)
  for(let v of signs)B(beam,black,0,mid+.053*v,-.064,1.629,.022,.025)
  if(hi)repeat(21,(j,u)=>C(beam,black,1.528*(u-.5),mid,-.051,.011,.009,'z',8))
  rounded(head,ink,0,mid,.006,.29,.322,.207,.024)
  C(head,carbon,0,mid+.011,.119,.119,.047,'z',22)
  if(hi){
   for(let r of [.041,.068,.099])ring(head,gun,0,mid+.011,.147,r,.006,'z',21)
   studs(head,0,mid,.115,.251,.282,2,.013)
   B(head,accent,.115,mid+.158,.023,.056,.048,.081)
   for(let v of signs)B(head,graphite,v*.108,mid-.128,.081,.066,.125,.104)
  }
  B(head,silver,0,mid-.191,0,.111,.065,.096)
  C(head,brass,0,mid-.245,0,.041,.048,'y',12,.009)
  duct(head,black,[[0,mid+.134,0],[.033,mid+.262,0],[.19,mid+.349,-.119],[.276,mid+.228,-.297],[.308,mid+.048,-.163]],.018)
  B(bed,black,0,-.097,0,2*span+.084,.066,2*span+.085)
  B(bed,silver,0,-.048,0,span*2,.039,span*2)
  B(bed,large?gun:alloy('#b28f5a',.438),0,-.013,0,span*2,.026,span*2,.004)
  if(hi)for(let v of signs)for(let s of signs)fastener(bed,s*(span-.056),.001,v*(span-.057),.011,'y')
  const turns=hi?17:11,height=large?.478:.518,bead=height/turns*.695,segments=turns*(hi?37:20)
  const path=new T.CatmullRomCurve3(Array.from({length:turns*20+1},(_,j)=>{
   const a=j*tau/20,v=j/(20*turns),radius=span*(.483+.061*Math.cos(v*tau*1.434)+.043*Math.sin(5*a))
   return vec(radius*Math.sin(a),v*height+bead,radius*Math.cos(a))
  }))
  const print=moving(pipe(samplePart,large?'#59a39c':i?'#ee7739':'#ff6022',path,bead,segments,hi?6:4)),point=vec()
  rig.prints.push({head,beam,bed,print,point,level,bead})
  motion.push((t,f,track)=>{
   // Rewind and random access always address the same physical point.
   const u=track==='operate'&&(rig.solo!=='part-part'||rig.context)?t:1
   path.getPointAt(u,point)
   head.position.x=point.x;head.position.z=beam.position.z=point.z
   samplePart.position.y=bed.position.y=level-point.y-bead
   if(hi){
    rig.values[0]=scale.x*point.x*304.8;rig.values[1]=-scale.z*point.z*304.8
    rig.values[2]=turns*point.y/height-turns*bead/height
    readout.read('XYR',rig.values)
   }
   pulleys[0].rotation.y=(point.x+(large?0:point.z))/.065
   pulleys[1].rotation.y=(point.z-(large?0:point.x))/.065
   for(const s of screws)advance(s,-point.y)
   for(const fan of fans)fan.rotation.z=t*tau*3
   print.visible=u>0
   print.geometry.setDrawRange(0,Math.floor(u*segments)*(hi?36:24))
  })
 })
 readings([0,'First bead on the plate. The head moves in X and Y.'],[.246,'Follow the brass tip. The platform lowers as the wall grows.'],[.778,'The finished turns descend with the platform.'],[1,'Spiral complete. Layer heights are exaggerated.'])
}

