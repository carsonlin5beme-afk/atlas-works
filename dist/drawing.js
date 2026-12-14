import {equipment,station,rooms,load} from './works-data.js'
import {directions,special} from './shop-data.js'
const rect=(b,fill,extra='')=>'<rect x="'+b.l+'" y="'+b.a+'" width="'+b.w+'" height="'+b.d+'" fill="'+fill+'" '+extra+'/>'
const label=(x,z,t,col='#233e4d',size=.46)=>'<text x="'+x+'" y="'+z+'" font-size="'+size+'" fill="'+col+'" text-anchor="middle" dominant-baseline="central" font-family="Man,Arial,sans-serif" font-weight="bold">'+t+'</text>'
const line=(x,z,u,v,c='#abb7bf',w=.035)=>'<path d="M'+x+' '+z+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+w+'"/>'
const circle=(x,z,r,fill)=>'<circle cx="'+x+'" cy="'+z+'" r="'+r+'" fill="'+fill+'"/>'
const cols=['#d8890a','#138a76','#7964c8']
export const flowNames=['PV direct','Battery','Grid']
export const flowColors=cols
export function drawing(s,p,a,sel,tab,row,proposal,bin){
 const {w,d}=s,{l}=a,{g}=proposal?.preview||a,energy=tab==='power',route=tab==='flow',transit=tab==='storage'
 const margin=Math.max(w,d)/24*1.35,fg='#273f50',teal='#007969'
 let out='<svg id="map" viewBox="'+[-margin,-margin,w+margin*2,d+margin*2].join(' ')+'" role="group" aria-label="Scale plan, dimensions in feet"><defs><pattern id="tile" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M 0 1 V0 H1" fill="none" stroke="#c2cdd4" stroke-width=".036"/></pattern></defs>'
 out+='<rect width="'+w+'" height="'+d+'" fill="#f9fbfc" stroke="'+fg+'" stroke-width=".16"/><rect width="'+w+'" height="'+d+'" fill="url(#tile)"/>'
 out+=line(0,-margin*.54,w,-margin*.54)+line(-margin*.54,0,-margin*.54,d)
 out+='<g class="measure">'+label(w/2,-margin*.54,w+' ft',fg,margin*.44)+'<g transform="translate('+(-margin*.54)+' '+d/2+') rotate(-90)">'+label(0,0,d+' ft',fg,margin*.44)+'</g></g>'
 const e=l.entry
 out+=rect(e,l.bad.has('entry')?'#ffcaca':'#dcf3ef','stroke="#1c927d" stroke-width=".045" stroke-dasharray=".18 .12"')+line(e.l,d,e.r,d,'#dcf3ef',.21)+label(e.x,d+margin*.5,'4 ft entrance',fg,margin*.39)
 if(l.steel){
  const b=l.steel
  out+=rect(b,l.bad.has('cell')?'#fde2dd':'#e5dfed','stroke="#665178" stroke-width=".1"')+label(b.x,4.32,'STEEL  /  SEPARATE ACCESS','#614579',.443)+label(b.x,5.18,'Site approval required','#775e89',.38)
  out+=line(w-6.5,0,w-2.5,0,'#e5dfed',.16)
  for(const [id,x,bw] of [['snow',w-6.45,4.66],['finish',w-2,3.51]]){
   out+='<g data-pick="'+id+'"><rect x="'+(x-bw/2)+'" y=".46" width="'+bw+'" height="2.45" rx=".1" fill="'+(sel===id?'#ee6026':'#806a93')+'"/>'+label(x,energy?1.37:1.68,equipment[id].label,'white')+(energy?label(x,2.03,row.on.includes(id)?load(p,id)[0]+' kW':'Off','white',.37):'')+'</g>'
  }
 }
 for(const r of l.racks){
  const bad=l.bad.has(r.id),name=equipment[r.id],color=bad?'#af2d40':sel===r.id?'#dd4b15':rooms[name.room][3]
  const [u,v]=directions[r.t],z=r.z+v*(r.d/2-.11),x=r.x+u*(r.w/2-.11)
  out+='<g data-pick="'+r.id+'" class="furn" opacity="'+(proposal?.id===r.id?.35:1)+'" aria-label="'+name.title+'">'+rect(r,color,'rx=".1" stroke="'+(bad?'#fe375a':color)+'" stroke-width=".05"')+
   line(x-v*.74,z-u*.74,x+v*.74,z+u*.74,'#ffffffbb',.08)
  const size=Math.min(.52,Math.max(.32,(Math.max(r.w,r.d)-.24)*1.53/name.label.length))
  const rotate=r.d>r.w*1.17
  out+='<g transform="translate('+r.x+' '+r.z+') rotate('+(rotate?-90:0)+')">'+label(0,energy?-.29:0,name.label,'white',size)
  if(energy&&r.id!=='stock')out+=label(0,.38,row.on.includes(r.id)?load(p,r.id)[0]+' kW':'Off','#fff',.36)
  out+='</g></g>'
  const pt=g.stops[r.id]
  if(!g.ok[r.id])out+=circle(x,z,.31,'#bd233c')+label(x,z,'!','white')
  if(!energy&&pt&&sel===r.id)out+='<rect x="'+(pt[0]-s.clear/2)+'" y="'+(pt[1]-s.clear/2)+'" width="'+s.clear+'" height="'+s.clear+'" fill="#13887419" stroke="#147261" stroke-width=".053" stroke-dasharray=".17 .10"/>'
 }
 if(proposal){
  const b=proposal.box
  out+=rect(b,'#47bb9080','stroke="#015b48" stroke-width=".095" stroke-dasharray=".25 .12" pointer-events="none"')+label(b.x,b.z,'TRY','#0b3932')
 }
 if(route||transit){
  const dest=s.rack.bins[bin].to
  const legs=route?(proposal?.preview||a).legs:[g.path('stock',dest)]
  let points=[]
  for(const leg of legs.filter(Boolean)){
   const coords=leg.pts.map(pt=>pt.join(',')).join(' ')
   out+='<polyline points="'+coords+'" fill="none" stroke="'+teal+'" stroke-linejoin="round" stroke-width=".15"/>'
   points.push(...leg.pts)
  }
  if(points.length&&legs.every(Boolean)&&!(proposal?.preview||a).l.bad.size){
   out+='<circle class="runner" r=".2" fill="#ff6020" stroke="white" stroke-width=".06"><animateMotion dur="'+Math.max(3,legs.reduce((v,k)=>v+k.d,0)/5)+'s" repeatCount="indefinite" path="M'+points.map(q=>q.join(',')).join(' L')+'"/></circle>'
  }
  const routeIds=route?a.stops.slice(0,-1):['stock',dest]
  routeIds.forEach((id,i)=>{
   const pt=g.stops[id]
   if(pt)out+=circle(...pt,.408,'#fff')+circle(...pt,.341,teal)+label(...pt,id==='entry'?'↕':i+(route?0:1),'#fff',.45)
  })
 }
 if(energy){
  const cx=w/2,cz=d/2,input=[row.direct,row.out,row.grid]
  const wire=(x,y,u,v,col,value)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" fill="none" stroke="'+col+'" stroke-width="'+(.055+Math.min(.17,value*.05))+'" stroke-linecap="round" stroke-dasharray=".34 .21" class="beam"/>'
  for(const id of row.on){
   if(id==='site')continue
   const target=special(id)?{x:w-(id==='snow'?6.45:2),z:2.5}:l.byId[id]
   if(!target)continue
   const [x,z]=special(id)?[target.x,target.z]:[target.x+directions[target.t][0]*(target.w/2+.06),target.z+directions[target.t][1]*(target.d/2+.06)]
   const size=load(p,id)[0]
   out+=wire(cx,cz,x,z,fg,size)+circle(x,z,.225,fg)+circle(x,z,.122,'#fff')
  }
  input.forEach((n,i)=>{
   const x=cx+(i-1)*2.4,z=cz-2.2
   if(n>.0001)out+=wire(x,z,cx,cz,cols[i],n)
   out+=circle(x,z,.64,n>.0001?cols[i]:'#a1aab2')+label(x,z,['PV','BAT','GRID'][i],'#fff',.37)
  })
  out+='<rect x="'+(cx-1.45)+'" y="'+(cz-.48)+'" width="2.9" height=".96" rx=".16" fill="'+fg+'"/>'+label(cx,cz,row.load.toFixed(2)+' kW','#fff',.45)
 }
 return out+'</svg>'
}
export function locator(s,a){
 return '<svg viewBox="-1 -1 '+(s.w+2)+' '+(s.d+2)+'"><rect width="'+s.w+'" height="'+s.d+'" fill="#f3f7f8"/>'+a.l.bodies.map(b=>rect(b,b.id==='cell'?'#a497b4':'#8597a1')).join('')+rect(a.l.entry,'#90d8c3')+'<g id="you"><path d="M0 0L-2.7 -4.4H2.7Z" fill="#fa713685"/>'+circle(0,0,.96,'white')+circle(0,0,.74,'#f04e16')+'</g></svg>'
}
export function powerGraph(row){
 const totals=[row.direct,row.out,row.grid],sum=row.load
 let svg='<svg viewBox="0 0 325 115" class="powerGraph" role="img" aria-label="How supply serves this hour’s demand">'
 totals.forEach((v,i)=>{
  const y=20+37*i,x=113,color=cols[i],width=sum?Math.max(1,15*v/sum):1
  const d='M'+x+' '+y+' C157 '+y+' 159 57 207 57'
  svg+='<circle cx="9" cy="'+y+'" r="4" fill="'+color+'"/><text x="19" y="'+(y+4)+'">'+flowNames[i]+'</text><text text-anchor="end" x="104" y="'+(y+4)+'">'+v.toFixed(2)+'</text><path d="'+d+'" stroke="'+(v?color:'#d8e1e5')+'" stroke-width="'+width+'" fill="none" opacity=".42"/>'
  if(v>.0001)svg+='<path d="'+d+'" stroke="'+color+'" stroke-width="'+Math.min(3,width)+'" fill="none" class="pulse" stroke-dasharray="5 9"/>'
 })
 return svg+'<rect x="205" y="26" rx="11" width="117" height="62" fill="#203547"/><text x="263" y="50" text-anchor="middle" style="fill:#d7e3ea">Shop load</text><text x="263" y="73" text-anchor="middle" style="fill:white;font-size:18px;font-weight:bold">'+sum.toFixed(2)+' kW</text></svg>'
}
