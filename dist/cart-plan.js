// Cabinet geometry is in mm. The existing Make panel uses X (depth across
// a side blank), Y (side height) and Z (sheet thickness).
import {active,load,station} from './works-data.js'
export const settings={
 width:[320,780,480],depth:[300,730,440],height:[300,720,380],ply:[12,24,18],
 span:[225,620,340],rim:[0,50,15],grip:[80,185,138],margin:[0,65,25],
 count:[1,12,1],kerf:[0,8,3.2],trim:[0,30,8],price:[0,1000,84],
 hardware:[0,1000,52],wage:[0,150,28],draw:[1,120,16],saw:[1,120,19],
 cnc:[1,180,14],bench:[1,240,42],pick:[1,90,6]
}
export const fresh=()=>({...Object.fromEntries(Object.entries(settings).map(([k,a])=>[k,a[2]])),grain:false,sheet:'full',finish:'pine'})
export const sheets={full:[2440,1220],half:[1220,1220],short:[1525,762]}
export const palettes={pine:['Forest','#254c41'],clay:['Terracotta','#a55031'],ink:['Slate','#32404a']}
export function cleanCart(raw){
 const v=fresh()
 for(const [k,[min,max]] of Object.entries(settings)){
  const x=raw?.[k]
  if(!Number.isFinite(x)||x<min||x>max||k==='count'&&!Number.isInteger(x))throw Error('Invalid cart '+k)
  v[k]=x
 }
 if(!Object.hasOwn(sheets,raw.sheet)||!Object.hasOwn(palettes,raw.finish)||typeof raw.grain!=='boolean')throw Error('Invalid sheet or finish')
 return {...v,grain:raw.grain,sheet:raw.sheet,finish:raw.finish}
}
export const side=c=>[c.depth,c.height,c.ply]
export function useSide(c,dims){
 const [depth,height,ply]=dims
 try{return cleanCart({...c,depth,height,ply})}catch{return null}
}
export function cabinet(c){
 const {width:w,depth:d,height:h,ply:t,grip}=c
 const wheel=100,floor=wheel+t,deck=floor+h+t,inside=w-2*t
 const boxW=inside-26,boxD=d-2*t-24,frontH=136,boxH=104
 const drawerTop=floor+h-98,drawerBase=drawerTop-boxH
 const parts=[]
 function add(key,name,x,y,loc,plane,explode,drawer=false,slot=null){
  const item={key,name,x,y,t,loc,plane,explode,drawer,slot,no:String(parts.length+1).padStart(2,'0')}
  parts.push(item)
 }
 const opening={w:grip,h:34,x:d/2,y:54}
 // Drawing origin is top left. In the assembly local Y points up.
 for(const sign of [1,-1])add(sign===1?'right':'left',sign===1?'Right side':'Left side',d,h,[sign*(w-t)/2,floor+h/2,0],'side',[sign*w*.538,26,-d*.085],false,opening)
 add('deck','Top deck',w,d,[0,deck-t/2,0],'flat',[0,h*.74,0])
 add('base','Base',w,d,[0,wheel+t/2,0],'flat',[0,-h*.254,0])
 add('rail','Rear stretcher',inside,82,[0,floor+h-41,(-d+t)/2],'face',[0,.186*h,-.49*d])
 add('sill','Rear sill',inside,66,[0,floor+33,(-d+t)/2],'face',[0,-.08*h,-.531*d])
 const cz=-d/2+t+24+boxD/2
 add('front','Drawer front',inside-5,frontH,[0,drawerTop-49,(d-t)/2],'face',[0,0,1.022*d],true)
 add('floor','Drawer bottom',boxW,boxD,[0,drawerBase+t/2,cz],'flat',[0,-.144*h,.536*d],true)
 for(const sign of [1,-1])add(sign===1?'east':'west',sign===1?'Right drawer side':'Left drawer side',boxD,boxH-t,[sign*(boxW-t)/2,drawerBase+(boxH+t)/2,cz],'side',[sign*w*.323,h*.15,d*.522],true)
 add('back','Drawer back',boxW-2*t,boxH-t,[0,drawerBase+(boxH+t)/2,cz-(boxD-t)/2],'face',[0,h*.369,d*.362],true)
 return {parts,w,h,d,t,deck,inside,drawerTop,drawerBase,boxW,boxD,cz,wheel,travel:Math.min(boxD*.65,310),opening,area:parts.reduce((n,a)=>n+a.x*a.y,0)}
}
export const fmt=(n,k=1)=>String(Number(n.toFixed(k)))
export const bedLimit=609.6
export function testFit(c,p){
 const gapX=(c.width-c.span)/2,gapY=(c.depth-c.span)/2
 const edge=Math.min(gapX,gapY),allowed=bedLimit-2*c.margin
 const jobs=['cad','stock','saw','dust','router','bench'],missing=jobs.filter(id=>!active(p,id))
 const excess=Math.max(c.height,c.depth)-allowed
 const fit=edge+1e-7>=c.rim,router=excess<=1e-7
 return {edge,gapX,gapY,allowed,missing,excess,router,fit,minimum:c.span+2*c.rim,ready:fit&&router&&!missing.length}
}
// Multi-start guillotine packing. Each free rectangle can split along either
// axis. Separate sister pieces by the full user-supplied kerf.
function pack(c,order,choice){
 const [w,h]=sheets[c.sheet],k=c.kerf,trim=c.trim,bins=[]
 for(const part of order){
  let best
  function consider(sheet,j){
   for(const [i,r] of sheet.free.entries())for(const flip of c.grain?[false]:[false,true]){
    const a=flip?part.y:part.x,b=flip?part.x:part.y,dx=r.w-a,dy=r.h-b
    if(dx< -1e-7||dy< -1e-7)continue
    const score=choice%2?Math.min(dx,dy)*1e5+Math.max(dx,dy):r.w*r.h-a*b
    if(!best||score<best.score)best={j,i,a,b,dx,dy,score,flip}
   }
  }
  bins.forEach(consider)
  if(!best){
   const sheet={cuts:[],free:[{x:trim,y:trim,w:w-2*trim,h:h-2*trim}]}
   bins.push(sheet);consider(sheet,bins.length-1)
  }
  if(!best)return null
  const {j,i,a,b,dx,dy,flip}=best,s=bins[j],r=s.free.splice(i,1)[0]
  const {x,y}=r
  s.cuts.push({key:part.key,no:part.no,copy:part.copy,part,x,y,w:a,h:b,flip})
  const vert=choice<2?dx*b>=dy*a:dx>=dy
  if(dx>k)s.free.push({x:x+a+k,y,w:dx-k,h:vert?r.h:b})
  if(dy>k)s.free.push({x,y:y+b+k,w:vert?a:r.w,h:dy-k})
 }
 return bins
}
export function nest(c,m=cabinet(c)){
 const [w,h]=sheets[c.sheet],all=[]
 for(let n=1;n<=c.count;n++)for(const part of m.parts)all.push({...part,copy:n})
 let best=null,biggest=-1
 for(const rank of [p=>p.x*p.y,p=>Math.max(p.x,p.y),p=>p.x,p=>p.y]){
  const sorted=all.slice().sort((a,b)=>rank(b)-rank(a))
  for(let choice=0;choice<4;choice++){
   const bins=pack(c,sorted,choice)
   if(!bins)continue
   const large=Math.max(0,...bins.flatMap(b=>b.free.map(r=>r.w*r.h)))
   if(!best||bins.length<best.length||bins.length===best.length&&large>biggest){best=bins;biggest=large}
  }
 }
 if(!best)return null
 for(const sheet of best){
  sheet.area=sheet.cuts.reduce((n,r)=>n+r.w*r.h,0)
  sheet.largest=sheet.free.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0]
 }
 const area=m.area*c.count
 return {sheets:best,w,h,area,yield:area/(best.length*w*h),cost:best.length*c.price}
}
export function estimate(c,p,rate,nesting=nest(c)){
 // This study replaces the daily schedule and takes nameplate-independent
 // average loads from the user's configuration. All work is sequential.
 const seq=[['cad','draw',1],['stock','pick',c.count],['saw','saw',c.count],['router','cnc',c.count],['bench','bench',c.count]]
 let minutes=0,kWh=0
 const dust=load(p,'dust')[0],site=load(p,'site')[0]
 const steps=seq.map(([id,key,mult])=>{
  const time=c[key]*mult,start=minutes,support=id==='saw'||id==='router'
  const kw=site+load(p,id)[0]+(support?dust:0),energy=kw*time/60
  minutes+=time;kWh+=energy
  return {id,key,time,start,kw,energy,support,title:station(p,id).title,active:active(p,id)&&(!support||active(p,'dust'))}
 })
 const slow=steps.reduce((a,b)=>a.time>=b.time?a:b)
 const energy=kWh*rate,labor=minutes*c.wage/60,hardware=c.hardware*c.count,material=nesting?.cost??null
 const total=material==null?null:material+energy+labor+hardware
 return {steps,slow,minutes,kWh,site:site*minutes/60,hardware,material,labor,energy,total,each:total==null?null:total/c.count,dust:dust*(c.saw+c.cnc)*c.count/60}
}

