import {layout,catalogJobs,shape,quarter,overlaps,outside,openPoint,directions,special,clamp} from './shop-data.js'
// Half-foot cardinal graph. A square padded by half the travel width sweeps
// the entire edge. All physical obstacles are wider than a grid cell.
export function navigatorGrid(s,l,mult=2){
 const nx=mult*s.w+1,nz=mult*s.d+1,n=nx*nz,r=s.clear/2
 const solid=new Uint8Array(n),prev=new Int32Array(n),queue=new Int32Array(n)
 for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)solid[x+z*nx]=+(x<mult*r||x>nx-1-mult*r||z<mult*r||z>nz-1-mult*r)
 for(const b of l.bodies){
  const left=clamp(Math.floor((b.l-r)*mult+1e-6)+1,0,nx),end=clamp(Math.ceil((b.r+r)*mult-1e-6),0,nx)
  for(let z=Math.max(0,Math.floor((b.a-r)*mult+1e-6)+1);z<Math.min(nz,Math.ceil((b.b+r)*mult-1e-6));z++)solid.fill(1,z*nx+left,z*nx+end)
 }
 const point=k=>[k%nx/mult,Math.floor(k/nx)/mult],index=(x,z)=>Math.round(x*mult)+nx*Math.round(z*mult)
 const entry=index(l.entry.x,Math.floor(mult*(s.d-Math.max(1.5,r)))/mult)
 const ports={entry:solid[entry]?null:entry}
 for(const b of l.racks){
  const [u,v]=directions[b.t],fx=b.x+u*(b.w/2+r+.25),fz=b.z+v*(b.d/2+r+.25)
  let best=Infinity,k=null
  for(let i=-1.5*mult;i<=1.5*mult;i++)for(let j=-1.5*mult;j<=1.5*mult;j++){
   const x=Math.round(fx*mult)/mult+i/mult,z=Math.round(fz*mult)/mult+j/mult
   if(x<0||x>s.w||z<0||z>s.d||solid[index(x,z)])continue
   const dist=(x-fx)*u+(z-fz)*v,cross=Math.abs((x-fx)*v-(z-fz)*u)
   if(dist<-.251||dist>.751||cross>Math.min(1,(u?b.d:b.w)/2))continue
   const score=cross*cross+dist*dist
   if(score<best){best=score;k=index(x,z)}
  }
  ports[b.id]=k
 }
 const delta=[1,-1,nx,-nx]
 function flood(a,b=-1){
  prev.fill(-1)
  if(a==null||solid[a])return
  let head=0,tail=1;queue[0]=a;prev[a]=a
  while(head<tail){
   const k=queue[head++]
   if(k===b)break
   for(let i=0;i<4;i++){
    const next=k+delta[i]
    if(!solid[next]&&prev[next]===-1){prev[next]=k;queue[tail++]=next}
   }
  }
 }
 flood(ports.entry)
 const ok=Object.fromEntries(Object.entries(ports).map(([id,k])=>[id,k!=null&&prev[k]!==-1]))
 function path(from,to){
  if(!ok[from]||!ok[to])return null
  const a=ports[from],b=ports[to]
  flood(a,b)
  const pts=[point(b)]
  let k=b,last=0,d=0
  while(k!==a){
   const edge=prev[k]-k
   if(last&&last!==edge)pts.push(point(k))
   k=prev[k];d+=1/mult;last=edge
  }
  pts.push(point(a))
  return {pts:pts.reverse(),d,from,to}
 }
 const stops=Object.fromEntries(Object.entries(ports).map(([id,k])=>[id,k==null?null:point(k)]))
 return {path,ok,stops}
}
export function analyze(s,p,l=layout(s,p)){
 const g=navigatorGrid(s,l),blocked=Object.keys(g.ok).filter(id=>!g.ok[id]),job=catalogJobs[s.job]
 const stops=['entry',...job.path.filter(id=>!special(id)),'entry']
 const legs=stops.slice(1).map((id,i)=>g.path(stops[i],id))
 const valid=!l.bad.size&&legs.every(Boolean)
 const length=valid?legs.reduce((d,a)=>d+a.d,0):null
 return {g,blocked,job,stops,legs,length,l}
}
// A bounded search keeps all other machines fixed. Score every candidate
// using the same drawing, walking envelope and entry as the live planner.
export function improve(s,p,id,mode='route',to=null){
 const base=analyze(s,p),r=base.l.byId[id]
 if(!r||base.l.bad.size&& !base.l.bad.has(id))return null
 const orig=mode==='pick'?base.g.path(id,to)?.d:base.length
 let best=null,checked=0,score=base.l.bad.size||base.blocked.length?Infinity:orig??Infinity
 const ctx={...s,pos:{...s.pos}}
 const others=base.l.bodies.filter(b=>b.id!==id).concat(base.l.entry)
 function trial(x,z,t){
  const pose=[quarter(x),quarter(z),t]
  const b=shape(s,p,id,pose)
  if(outside(s,b)||others.some(o=>overlaps(o,b)))return
  ctx.pos[id]=pose
  checked++
  const result=analyze(ctx,p)
  if(result.blocked.length||result.l.bad.size)return
  const value=mode==='pick'?result.g.path(id,to)?.d:result.length
  if(value==null||value>=score)return
  score=value;best={pose,score,orig,route:result.length}
 }
 for(let t=0;t<4;t++){
  const b=shape(s,p,id,[0,0,t]),x0=Math.ceil(2*b.w+.5)/4,z0=Math.ceil(2*b.d+.5)/4
  for(let offset of [.25,2.75,5.25,7.75]){
   if(t%2===0)for(let x=x0;x<=s.w-x0;x+=.5)trial(x,t===2?s.d-z0-offset:z0+offset,t)
   else for(let z=z0;z<=s.d-z0;z+=.5)trial(t===1?x0+offset:s.w-x0-offset,z,t)
  }
 }
 return best&&{...best,checked,id}
}
export function place(s,p,id,prefer=null){
 const l=layout(s,p),other=l.bodies.filter(r=>r.id!==id).concat(l.entry)
 const openings=navigatorGrid(s,{...l,racks:l.racks.filter(b=>b.id!==id),bodies:l.bodies.filter(b=>b.id!==id)}).ok
 const preserve=Object.keys(openings).filter(k=>openings[k])
 const valid=pose=>{
  const b=shape(s,p,id,pose)
  if(outside(s,b)||other.some(a=>overlaps(a,b,.05)))return false
  const {ok}=navigatorGrid(s,layout({...s,pos:{...s.pos,[id]:pose}},p))
  return ok[id]&&preserve.every(k=>ok[k])
 }
 if(!prefer&&valid(s.pos[id]))return true
 for(const t of prefer?[prefer[2],(prefer[2]+1)%4,(prefer[2]+3)%4,(prefer[2]+2)%4]:[0,2,1,3]){
  const b=shape(s,p,id,[0,0,t]),x0=Math.ceil(2*b.w+.25)/4,z0=Math.ceil(2*b.d+.25)/4
  for(let offset=0;offset<Math.max(s.w,s.d);offset+=.5)
   for(let k=0;k<=(t%2?s.d-2*z0:s.w-2*x0);k+=.5){
    const x=(prefer?.[0]??0)?s.w-x0-k:x0+k,z=(prefer?.[1]??0)?s.d-z0-k:z0+k
    const pose=t%2?[t===1?x0+offset:s.w-x0-offset,z,t]:[x,t===2?s.d-z0-offset:z0+offset,t]
    if(valid(pose)){s.pos[id]=pose;return true}
   }
 }
 return false
}
