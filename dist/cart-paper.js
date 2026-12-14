import {fmt,palettes} from './cart-plan.js'
const ns='http://www.w3.org/2000/svg'
const v=n=>fmt(n,5)
const box=(x,y,w,h,c,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" class="'+c+'"/>'
const line=(x,y,a,b,c='guide')=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" class="'+c+'"/>'
const at=(x,y,t,s=16,anchor='middle',cls='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cls+'" font-size="'+s+'">'+t+'</text>'
const wrap=(x,y,html,transform='')=>'<g transform="translate('+x+' '+y+') '+transform+'">'+html+'</g>'
function outline(a){
 const q=a.slot
 return box(0,0,a.x,a.y,'timber')+(q?box(q.x-q.w/2,q.y-q.h/2,q.w,q.h,'opening',q.h/2):'')
}
function svg(w,h,caption,body){
 return '<svg xmlns="'+ns+'" viewBox="0 0 '+w+' '+h+'" role="group" aria-label="'+caption+'"><title>'+caption+'</title>'+body+'</svg>'
}
function measure(x,y,n,text,vert=false){
 const tick=p=>line(p,-7,p,7)+line(p-4,3,p+4,-3,'strong')
 return wrap(x,y,line(0,0,n,0)+tick(0)+tick(n)+at(n/2,-7,text,18),vert?'rotate(-90)':'')
}
export function drawing(a){
 const unit=Math.min(548/a.x,358/a.y),w=a.x*unit,h=a.y*unit,x=380-w/2,y=261-h/2
 let panel=wrap(0,0,outline(a),'scale('+unit+')')
 panel+=measure(0,h+33,w,fmt(a.x,2)+' mm')+measure(-30,h,h,fmt(a.y,2)+' mm',true)
 panel+=line(0,h+3,0,h+43)+line(w,h+3,w,h+43)+line(-40,h,-3,h)+line(-40,0,-3,0)
 panel+=box(w+25,0,a.t*unit,h,'edge')+line(w+25+a.t*unit/2,h/2,w+25+a.t*unit/2,h+22)+at(w+25+a.t*unit/2,h+43,fmt(a.t,2)+' t',15)
 panel+=at(w/2,h*.62+2,a.no,Math.min(80,h*.46),'middle','large-id')
 if(a.slot){
  const {x:cx,y:cy,w:sw,h:sh}=a.slot,q=unit*cy
  panel+=line(w/2,-14,w/2,h-5,'axis')+line(w/2-unit*sw*.57,q,w/2+unit*sw*.57,q,'axis')
  panel+=line(unit*(cx+sw/2),q,w*.79,-30,'accent')+at(w*.79,-38,fmt(sw,2)+' × '+sh+'   R'+sh/2,17,'middle','highlight')
  panel+=line(w*.25,q,w*.25,0,'accent')+line(w*.25,q,w/2-unit*sw/2,q,'accent')+at(w*.25-5,q/2+5,cy,16,'end','highlight')
 }
 return svg(800,530,a.name+' face and thickness in millimeters',wrap(x,y,panel))
}
export function stock(c,n,index,selected,copy){
 const sheet=n.sheets[index],r=sheet.largest
 const factor=Math.min(747/n.w,426/n.h),W=n.w*factor,H=n.h*factor
 let b=box(0,0,W,H,'stock')+box(c.trim*factor,c.trim*factor,W-c.trim*factor*2,H-c.trim*factor*2,'trim')
 if(r){
  b+=box(r.x*factor,r.y*factor,r.w*factor,r.h*factor,'remnant')
  if(r.w*factor>112&&r.h*factor>33)b+=at((r.x+r.w/2)*factor,(r.y+r.h/2)*factor+5,fmt(r.w)+' × '+fmt(r.h),14,'middle','rem-text')
 }
 for(const k of sheet.cuts){
  const a=k.part,w=k.w*factor,h=k.h*factor,hit=k.key===selected&&copy===k.copy
  const face=wrap(k.flip?w:0,0,outline(a),(k.flip?'rotate(90) ':'')+'scale('+factor+')')
  const txt=h>28&&w>49?at(w/2,h/2+(h>86?-1:5),k.no+(c.count>1?'·'+k.copy:''),15,'middle','number')+(h>86&&w>90?at(w/2,h/2+18,fmt(k.w)+'×'+fmt(k.h),12,'middle','number'):''):h>43&&w>14?wrap(w/2+4,h/2,at(0,0,k.no,12,'middle','number'),'rotate(-90)'):h>14&&w>22?at(w/2,h/2+4,k.no,12,'middle','number'):''
  b+='<g role="button" tabindex="0" aria-pressed="'+hit+'" aria-label="'+a.name+', cart '+k.copy+'" data-do="cut:'+k.key+':'+k.copy+'" class="cut">'+wrap(k.x*factor,k.y*factor,face+txt)+'</g>'
 }
 b+=measure(0,H+30,W,n.w+' mm')+measure(-16,H,H,n.h+' mm',true)
 return svg(840,500,'Sheet '+(index+1)+' of '+n.sheets.length,wrap(436-W/2,232-H/2,b))
}
export function travelMap(c,f){
 const d=335/609.6,x=c.depth*d,h=c.height*d,q=f.allowed*d
 return svg(760,500,'Nominal travel exceeded',wrap(380,235,
  box(-167.5,-167.5,335,335,'stock')+box(-q/2,-q/2,q,q,'limit')+box(-x/2,-h/2,x,h,'failed')+
  at(0,0,fmt(c.depth)+' × '+fmt(c.height)+' mm',23)+at(0,29,'SIDE PANEL',15)+at(0,238,'Usable square · '+fmt(f.allowed)+' mm',19)))
}
export function calculator(e,c){
 let b=at(30,43,'01   /   OPERATOR TIME',16,'start')+at(780,43,fmt(e.minutes)+' min',21,'end')
 for(const [i,r] of e.steps.entries()){
  const x=r.start/e.minutes*750,w=r.time/e.minutes*750,y=82+i*56
  b+=line(31,y+19,781,y+19)+at(31,y,r.title,17,'start')+at(781,y,fmt(r.time)+' min   ·   '+fmt(r.energy,2)+' kWh',16,'end')
  b+=box(x+31,y+10,Math.max(w,2),17,r===e.slow?'bottleneck':'task',3)
 }
 b+=at(31,375,'02   /   BATCH COST',16,'start')+at(781,375,e.total==null?'Check sheet size':'$'+e.total.toFixed(2),21,'end')
 if(e.total!=null){
  let left=31
  for(const [i,k] of ['material','hardware','labor','energy'].entries()){
   const w=e.total?e[k]/e.total*750:0
   b+=box(left,396,w,31,'cost'+i);left+=w
   b+=box(31+192*i,452,12,12,'cost'+i)+at(50+192*i,464,['Sheet','Kit','Time','Power'][i]+'  $'+e[k].toFixed(2),15,'start')
  }
 }
 return svg(812,499,'Sequential work and cost shares for '+c.count+' carts',b)
}
export function faceFile(a){
 return '<svg xmlns="'+ns+'" width="'+a.x+'mm" height="'+a.y+'mm" viewBox="0 0 '+a.x+' '+a.y+'"><title>Atlas '+a.no+' · '+a.name+' · '+a.t+' mm plywood · review only</title><g fill="none" stroke="black" stroke-width=".1">'+outline(a)+'</g></svg>'
}
export function csv(c,n){
 const header='sheet,copy,id,name,x_mm,y_mm,width_mm,height_mm,thickness_mm,rotated_cw_deg,blank_x_mm,blank_y_mm,slot_width_mm,slot_height_mm,slot_cx_blank_mm,slot_cy_blank_mm,sheet_width_mm,sheet_height_mm,kerf_mm,edge_trim_mm,drawer_finish'
 return [header,...n.sheets.flatMap((b,i)=>b.cuts.map(k=>{
  const {part:a}=k,q=a.slot
  return [i+1,k.copy,a.no,a.name,k.x,k.y,k.w,k.h,a.t,k.flip?90:0,a.x,a.y,q?.w,q?.h,q?.x,q?.y,n.w,n.h,c.kerf,c.trim,palettes[c.finish][0]].map(x=>typeof x==='number'?v(x):x).join(',')
 }))].join('\r\n')
}
// Model-space millimetres, +Y upward. Use real arcs for the grips so CAD
// imports preserve tangency on both ends of the slot.
export function dxf(n,page){
 const out=[],emit=(...args)=>out.push(...args),xy=(x,y,g=10)=>emit(g,v(x),g+10,v(y))
 emit(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,4,0,'ENDSEC',0,'SECTION',2,'ENTITIES')
 const segment=(layer,a,b)=>{emit(0,'LINE',8,layer);xy(...a);xy(...b,11)}
 const rect=(layer,x,y,w,h)=>{
  const list=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
  list.forEach((p,i)=>segment(layer,p,list[(i+1)%4]))
 }
 rect('SHEET',0,0,n.w,n.h)
 for(const k of n.sheets[page].cuts){
  const part='C'+k.copy+'_P'+k.no,q=k.part.slot
  rect(part,k.x,n.h-k.y-k.h,k.w,k.h)
  if(!q)continue
  const r=q.h/2,u=(q.w-q.h)/2
  const point=(x,y)=>[k.x+(k.flip?k.part.y-y:x),n.h-k.y-(k.flip?x:y)]
  const layer=part+'_GRIP'
  for(const sign of [-1,1]){
   segment(layer,point(q.x-u,q.y+sign*r),point(q.x+u,q.y+sign*r))
   emit(0,'ARC',8,layer);xy(...point(q.x+sign*u,q.y))
   const angle=(sign===1?270:90)-(k.flip?90:0)
   emit(40,r,50,angle,51,(angle+180)%360)
  }
 }
 emit(0,'ENDSEC',0,'EOF')
 return out.join('\r\n')+'\r\n'
}
