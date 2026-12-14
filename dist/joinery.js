import {T,G,B,C,wood,mesh,mat,ring,bar,pipe,vec,shade,pi,half,tau,signs,carbon,black,graphite,gun,white,orange,jade,red,amber,brass,lit,alloy,glass,clamp,smooth,ease,repeat,rounded,rim,label,fastener,studs,foot,display,vent,wheel,estop,duct,handle,screw,rail,stand,moving,frame} from './instrument.js'

export function joinery(rig){
 const {part,motion,hi,readings}=rig
 const table=part('base','Joinery table','A broad worktop carries the panel. Spare blanks sit below the cutting surface.',[0,-.536,0])
 stand(table,5.6,2.87,2.69,hi)
 const board=part('sheet','Panel & cut line','The strip represents the uncut connection. After the blade clears the far edge, the pieces move apart to show the kerf.',[0,.168,.426])
 const fixture=part('clamps','Clamps','The panel stays fixed throughout the cut. The clamps move clear for the final reveal.',[.216,.295,.694])
 const guide=part('guide','Guide rail','The shoe follows the raised rib. This constrains the saw to a straight line.',[.068,.527,-.312])
 const shoe=part('shoe','Saw base','The flat shoe carries the motor and disk together along the guide.',[.712,.652,.128])
 const guard=part('case','Guard & grip','A contoured housing surrounds the upper blade. The port represents a connection to extraction.',[.984,1.083,-.466])
 const drive=part('drive','Motor & arbor','The motor turns the arbor through the housing. Rotation here is slowed to show the disk.',[.274,.852,-.98])
 const cut=part('blade','Saw blade','The rim crosses the full thickness of the panel. The teeth and rotation are illustrative.',[.852,.604,.798])
 const width=4.32,halfWidth=width/2,kerf=.016,boardH=.114,boardY=2.78
 const pieces=[],clamps=[],web=moving(B(board,wood(),0,boardY,0,width,boardH,kerf))
 web.name='Uncut wood'
 for(const s of signs){
  B(table,gun,0,2.7065,s*.697,4.44,.033,1.335)
  const panel=moving(G(board,0,boardY,s*(.57+kerf/2)))
  panel.name='Panel '+s;pieces.push(panel)
  B(panel,wood(),0,0,0,width,boardH,1.14,.003)
  for(const v of signs)B(panel,'#aa7444',0,-.006,v*.569,width,.02,.003)
  if(hi)for(let j=0;j<2;j++)repeat(11,(i,q)=>C(table,carbon,s*(2.372+.217*j),2.693,2.436*(q-.5),.038,.006,'y',9))
 }
 const railObj=moving(G(guide)),lime='#9bc736',metal=alloy()
 B(railObj,metal,0,2.866,-.302,5.45,.052,.55)
 for(let z of [-.495,-.19,-.05])B(railObj,z===-.19?lime:gun,0,2.907,z,5.45,.035,.038)
 B(railObj,carbon,0,2.895,-.339,5.45,.012,.019)
 if(hi)repeat(81,(i,q)=>B(railObj,gun,5.403*(q-.5),2.894,-.429,.004,.006,i%5?.029:.061))
 const radius=.327,run=halfWidth+radius+.012
 const parts=[shoe,guard,drive,cut].map(o=>moving(G(o,-run,2.934,0)))
 const [saw,cap,motor,disk]=parts
 rig.shoe=saw
 saw.name='Carriage'
 B(saw,carbon,0,0,-.262,.94,.065,.488,.022)
 B(saw,metal,0,-.012,-.265,.939,.016,.463)
 for(const s of signs){
  C(saw,graphite,.379*s,.068,-.037,.078,.104,'z',18)
  C(saw,lime,.369*s,.081,-.291,.054,.077,'y',12)
 }
 const axis=moving(G(disk,0,.108,0))
 const blade=C(axis,metal,0,0,0,radius,kerf,'z',64)
 blade.name='Cutting disk'
 C(axis,gun,0,0,.016,.083,.022,'z')
 C(axis,carbon,0,0,.036,.049,.029,'z',6)
 if(hi)repeat(44,i=>{
  const n=G(axis);n.rotation.z=i*tau/44
  B(n,graphite,0,.318,0,.027,.017,.018).rotation.z=.333
  if(!(i%7))B(n,carbon,0,.25,0,.006,.105,.018)
 })
 // The upper guard follows a circular arc around the arbor.
 const sh=new T.Shape()
 sh.moveTo(-.382,.035);sh.lineTo(.379,.035);sh.lineTo(.372,.169)
 sh.absarc(0,.136,.374,.089,2.971,false);sh.lineTo(-.382,.134);sh.closePath()
 const arc=new T.ExtrudeGeometry(sh,{depth:.124,bevelEnabled:true,bevelThickness:.006,bevelSize:.007,bevelSegments:2})
 mesh(cap,arc,white,0,0,-.075)
 B(cap,white,0,.12,.011,.827,.134,.092,.009)
 C(cap,graphite,0,.108,.062,.083,.018,'z')
 fastener(cap,0,.108,.079,.038)
 label(cap,.182,.173,.068,.199,.074,'TS   55',black,lime)
 if(hi)repeat(9,(i,q)=>{
  const a=q*2.13+.511
  fastener(cap,.334*Math.cos(a),.126+.334*Math.sin(a),.061,.012)
 })
 C(motor,carbon,0,.244,-.301,.175,.478,'z')
 C(motor,gun,0,.108,-.088,.084,.189,'z')
 C(motor,lime,0,.244,-.552,.153,.059,'z')
 C(motor,black,0,.244,-.585,.131,.033,'z')
 if(hi)repeat(18,i=>{const x=G(motor,0,.244,-.403);x.rotation.z=tau*i/18;B(x,graphite,0,.178,0,.014,.018,.226)})
 duct(cap,carbon,[[-.238,.304,-.129],[-.186,.554,-.126],[-.032,.649,-.125],[.259,.578,-.133],[.316,.241,-.119]],.065)
 B(cap,lime,.052,.602,-.119,.204,.077,.128,.028).rotation.z=-.135
 duct(cap,gun,[[-.253,.363,-.018],[-.337,.419,-.052],[-.418,.487,-.15]],.052)
 for(let s of signs)for(let x of [-1.89,1.89]){
  const clamp=moving(G(fixture,x,0,s*1.225))
  B(clamp,carbon,0,2.785,0,.12,.41,.16,.016)
  B(clamp,gun,0,2.912,-s*.119,.099,.097,.323)
  C(clamp,black,0,2.854,-s*.242,.068,.034)
  C(clamp,lime,0,2.52,0,.062,.27)
  clamps.push(clamp)
 }
 for(let i=0;i<4;i++)B(table,wood(),-.41,.59+.116*i,0,3.18,.11,2.09,.012)
 const throughChord=Math.sqrt(radius**2-(saw.position.y+axis.position.y-(boardY-boardH/2))**2)
 rig.metrics=['Saw · mm','Through · %','Gap · mm'];rig.values=[0,0,0]
 motion.push(f=>{
  saw.position.x=run*(2*Math.min(1,f/.79)-1)
  const cut=Math.min(width,Math.max(0,saw.position.x+throughChord+halfWidth))
  web.visible=cut<width
  web.scale.x=Math.max(1e-6,(width-cut)/width);web.position.x=cut/2
  const clear=saw.position.x-radius>halfWidth
  const lift=clear?Math.min(1,Math.max(0,(f-.79)/.095)):0
  railObj.position.y=.54*lift
  for(const o of parts){o.position.x=saw.position.x;o.position.y=2.934+railObj.position.y}
  axis.rotation.z=-14*tau*Math.min(1,f/.79)
  for(const clamp of clamps)clamp.position.y=-.58*lift
  const gap=clear&&lift===1?Math.max(0,(f-.885)/.115)*.27:0
  rig.values[0]=saw.position.x*304.8;rig.values[1]=cut/width*100;rig.values[2]=gap*609.6
  pieces.forEach((piece,i)=>piece.position.z=(2*i-1)*(.57+kerf/2+gap))
 })
 readings([0,'The shoe follows the rail. Look below the guard for the teeth.'],[.23,'One panel remains connected ahead of the disk.'],[.79,'The blade clears the far edge.'],[.885,'The panels separate to reveal the through-cut.'])
}
