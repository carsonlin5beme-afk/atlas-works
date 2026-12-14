import {T,G,machineBase,batch,vec,shade} from './instrument.js'
import {station} from './works-data.js'
import {bench,rack,computer} from './factory.js'
import {gantry,turning} from './cutting.js'
import {joinery} from './joinery.js'
import {printers} from './printers.js'
import {snow,cyclone,recovery} from './process.js'

// Offsets are in the station's native axes. Peel away the cover first,
// then separate the drive, moving head and fixture along distinct paths.
function arrange(rig,id,w,d,h){
 const positions={
  mill:{housing:[-3.88,1.27,-1.132],doors:[3.061,.273,1.55],top:[-2.64,2.188,-.97],panel:[-1.135,-.819,.784],bridge:[-.038,2.337,-.676],slide:[1.483,2.653,-.241],head:[2.495,2.77,.59],bed:[0,.486,.721],work:[0,1.767,1.398],ways:[0,1.096,-.569],support:[0,-.551,0]},
  router:{support:[0,-.842,0],bed:[0,.166,.745],work:[0,1.262,1.037],ways:[0,.738,-.558],bridge:[-.614,2.016,-.102],slide:[1.172,1.976,.471],head:[2.265,1.345,.902]},
  lathe:{base:[0,-.786,0],case:[-1.536,1.204,-1.65],canopy:[-.383,2.256,-1.351],door:[1.93,-.099,1.847],panel:[2.451,.388,.327],ways:[0,0,0],chuck:[-1.221,.236,.294],saddle:[.04,.438,.94],tool:[.734,1.624,1.358],tail:[1.113,1.552,-.291]},
  saw:{base:[0,-.701,0],guide:[.216,.789,-.72],sheet:[.022,.115,.29],clamps:[.152,.344,.628],case:[2.773,2.366,.305],drive:[1.098,2.127,-.45],blade:[4.262,2.109,.413],shoe:[2.511,1.357,-.132]},
  dust:{barrel:[0,-.544,.158],rack:[-1.964,0,-.478],chute:[0,.044,.344],cone:[0,.57,.007],filter:[1.348,1.388,-.54],fan:[-.297,1.268,0],hood:[-1.721,.903,-.452]},
  snow:{support:[0,-.55,0],body:[-.536,.251,-.577],front:[-1.416,-.175,.93],console:[.194,.795,.212],optics:[.556,.474,.138],rake:[.482,.186,.831],bed:[.653,-.274,1.251],nitro:[.755,.182,0]},
  finish:{base:[0,-.755,0],housing:[-1.357,.633,-.883],window:[1.168,.513,1.454],deck:[0,.062,.645],fixture:[.806,1.564,.104],work:[.905,2.161,.212],panel:[1.191,.653,-.058]},
  large:{skin:[-.69*w,.025*h,-.435*d],door:[.599*w,.101*h,.654*d],top:[-.39*w,.529*h,-.353*d],motors:[.231*w,.156*h,-.251*d],beam:[.062*w,.439*h,.134*d],tool:[.538*w,.478*h,.323*d],bed:[.238*w,-.13*h,.639*d],part:[.337*w,.211*h,.895*d],panel:[-.23*w,-.174*h,.662*d]},
  prusa:{stand:[0,-.546,0],skin:[-.571,.542,-1.527],door:[.717,.049,1.52],top:[-.515,1.658,-1.292],motors:[.41,.327,-.32],beam:[-.19,1.344,.216],tool:[.991,1.31,.83],bed:[.042,-.06,.787],part:[.335,.443,.992],panel:[.847,-.25,.731]}
 }[id]
 if(!positions)return
 for(const n of rig.nodes){
  const key=n.obj.userData.part,delta=positions[key]
  if(!delta)continue
  n.offset=delta
  if(['canopy','top','door','doors','front','window','case','housing','skin','hood'].includes(key)){n.start=.008;n.end=.632}
  else if(['head','tool','work','blade','part','filter','fixture','bed'].includes(key)){n.start=.226;n.end=.999}
 }
}
function make(root,p,id,hi,job){
 const rig=machineBase(G(root),hi)
 const size=station(p,id).size
 switch(id){
 case 'cad':computer(rig.parent,rig);break
 case 'bench':bench(rig.parent,size[0],size[1],rig);break
 case 'stock':rack(rig.parent,size[0],rig);break
 case 'lathe':turning(rig);break
 case 'router':case 'mill':gantry(rig,id==='mill',job);break
 case 'large':case 'prusa':printers(rig,id==='large',size,2,p.large==='big'?'big':'meter');break
 case 'snow':snow(rig);break
 case 'finish':recovery(rig);break
 case 'dust':cyclone(rig);break
 case 'saw':joinery(rig);break
 default:throw new Error('Unknown station '+id)
 }
 if(hi){
  arrange(rig,id,...size)
  const pads=[]
  rig.parent.traverse(o=>{if(o.userData.pad)pads.push(o)})
  for(const pad of pads){
   const {x,z}=pad.position
   shade(pad.parent,x,.005,z,.266,.266,.64)
  }
 }
 batch(rig.parent)
 return rig
}
export function drawStation(o,id,p){
 const r=make(o,p,id,false)
 const show=()=>r.set(0,'exterior')
 show()
 return show
}
export function machineView(root,p,id,track=['router','saw'].includes(id)?'operate':'explode',job){
 const [w,d]=station(p,id).size,rig=make(root,p,id,true,job),{nodes}=rig
 const extents=new T.Box3(),running=track==='operate'
 const result={track,nodes,rig,framing:1.023,dims:[],dir:vec(track==='explode'?id==='mill'||id==='large'?-.246:.312:id==='lathe'?-.184:id==='mill'?.295:.421,track==='explode'?.418:id==='saw'||id==='router'?.927:running?.495:.312,1)}
 // Sample both stages of each move. Rigid translations have known endpoints.
 // Allow for the swept corners of rotating and tilting subassemblies.
 for(const f of running?Array.from({length:21},(_,i)=>i/20):[0,1]){
  rig.set(f,track);rig.parent.updateMatrixWorld(true)
  extents.expandByObject(rig.parent)
 }
 extents.expandByScalar(running?.046:.008)
 const details={mill:[.748,3.729,.41,3.454],router:[.012,3.362,.105,3.96],lathe:[-.1,3.553,.46,2.739],prusa:[-1.224,3.904,.162,2.576],large:[0,d*.804,.084,w*.982],saw:[0,3.11,0,4.98],dust:[.05,3.869,.24,3.532],snow:[-.829,3.802,.213,2.45],finish:[0,3.394,.342,3.348],bench:[-.494,3.341,.17,3.694],cad:[0,3.486,0,4.538],stock:[0,2.613,0,3.94]}
 const [a,b,c,span]=details[id]
 result.detail={target:vec(a,b,c),span}
 if(id==='saw'&&running){
  result.detail.span=1.858
  result.detail.follow=rig.shoe
 }
 result.bounds=[extents.min.toArray(),extents.max.toArray()]
 result.target=extents.getCenter(vec())
 const shadow=shade(root,0,extents.min.y+.013,.03,w*1.409,d*1.44,.342)

 let amount=0
 result.spread=f=>{
  amount=f;rig.set(f,track)
  shadow.position.y=.011+(track==='explode'?f*extents.min.y:0)
  rig.parent.updateMatrixWorld(true)
  if(result.detail.follow){
   result.detail.target.copy(result.detail.follow.position)
   result.detail.target.y+=.16
  }
  for(const n of nodes){
   n.hidePin=track!=='explode'||f<.43||!!rig.solo
   if(!rig.solo)n.base=n.obj.visible
   n.obj.visible=rig.solo?n.id===rig.solo||!!rig.context&&n.base:n.base
   {
    n.box.setFromObject(n.obj)
    n.box.getCenter(n.center);n.box.getSize(n.size)
    n.tag.copy(n.center);n.span=n.size.length()
    if(id==='prusa'&&n.id!=='part-stand'){
     n.box.setFromObject(n.obj.children[0]);n.box.getCenter(n.center);n.box.getSize(n.size);n.span=n.size.length();n.tag.copy(n.center)
    }
   }
  }
 }
 // Preserve the actual surfaces, including any live camera style and maps.
 const frozen=new Map()
 let ghost
 result.dispose=()=>{
  for(const [o,[mat,shadow]] of frozen){o.material=mat;o.castShadow=shadow}
  frozen.clear();ghost?.dispose();ghost=null
 }
 result.isolate=(id,context=false)=>{
  result.dispose()
  if(rig.solo)for(const n of nodes)n.obj.visible=n.base
  rig.solo=id;rig.context=!!id&&context
  if(rig.context){
   ghost=new T.MeshBasicMaterial({color:'#52798a',transparent:true,opacity:.087,depthWrite:false})
   for(const n of nodes)if(n.id!==id)n.obj.traverse(o=>{
    if(!o.isMesh)return
    frozen.set(o,[o.material,o.castShadow]);o.material=ghost;o.castShadow=false
   })
  }
  result.spread(amount)
  if(shadow)shadow.visible=!id
 }
 result.spread(0)
 return result
}

