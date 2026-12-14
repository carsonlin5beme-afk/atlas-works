import {initial} from './data.js'
import {seed,constraints} from './fridge/plan.js'
import {icon} from './icons.js'
export const catalog={
 collar:{name:'Herb jar collar',sample:'Test ring',fields:[['jar','Jar diameter',42,145,.1],['slack','Total clearance',.5,5,.01]],slot:'Opening',plan:'Refrigerator',lift:'Lift jar'},
 rest:{name:'Hose rest',sample:'Fit slice',fields:[['diam','Hose diameter',15,100,.1],['gap','Total clearance',0,6,.1]],slot:'Seat diameter',plan:'Vacuum',lift:'Lift hose'},
 foot:{name:'Divider foot',sample:'',fields:[['panel','Sheet thickness',1.5,8,.01],['play','Slot allowance',.15,1.8,.01]],slot:'Slot width',plan:'Refrigerator',lift:'Lift divider'}
}
export const round=x=>Math.round(100*x)/100
export const pick=(kind,values)=>Object.fromEntries(catalog[kind].fields.map(([key])=>[key,values[key]]))
export const opening=(kind,v)=>round(catalog[kind].fields.reduce((n,[k])=>n+v[k],0))
export const equal=(kind,a,b)=>!!a&&!!b&&catalog[kind].fields.every(([k])=>Math.abs(a[k]-b[k])<1e-6)
export const fits=(kind,a)=>!!a&&catalog[kind].fields.every(([k,,lo,hi,step])=>Number.isFinite(a[k])&&a[k]>=lo&&a[k]<=hi&&Math.abs(Math.round(a[k]/step)*step-a[k])<.00001)
export const revName=i=>i<26?String.fromCharCode(65+i):revName(Math.floor(i/26)-1)+String.fromCharCode(65+i%26)
const planKey=kind=>kind==='rest'?'atlas-works-v1':'crisper-studio-v1'
const activeKey=kind=>'atlas-active-'+kind
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
export function current(kind){
 const plan=read(planKey(kind))
 const values=kind==='rest'?plan:constraints(plan?.values||seed)
 return pick(kind,fits(kind,values)?values:kind==='rest'?initial:seed)
}
export function applied(kind,v=current(kind)){
 const x=read(activeKey(kind))
 return x&&equal(kind,x.values,v)&&/^[A-Z]+$/.test(x.name)&&/^[a-z0-9-]{10,50}$/.test(x.id)?x:null
}
export function useRevision(kind,rev){
 if(!fits(kind,rev.values))throw Error('Invalid measurements.')
 const key=planKey(kind),p=read(key),v=pick(kind,rev.values)
 const updated=kind==='rest'?{...initial,...p,...v}:{version:1,unit:'mm',mode:'keep',...p,values:constraints({...p?.values,...v})}
 localStorage.setItem(key,JSON.stringify(updated))
 localStorage.setItem(activeKey(kind),JSON.stringify({id:rev.id,values:v,name:rev.name}))
}
export function partLink(k,v,prefix=''){
 const kind=k==='ring'?'collar':k,selected=applied(kind,v)
 let link=prefix+'parts.html?part='+kind+(selected?'&rev='+selected.id:'&source=plan')
 return '<a class="version-link" href="'+link+'">'+icon('history',22)+'<span>Part history &amp; fit trials<small>'+(selected?'Rev '+selected.name+' in use · Review evidence':'Compare versions and record a test')+'</small></span>'+icon('chev',18)+'</a>'
}
export const blank=()=>({revisions:[],trials:[]})
let db
function openDB(){
 if(db)return db
 db=new Promise((resolve,reject)=>{
  const req=indexedDB.open('atlas-part-library',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('parts')
  req.onsuccess=()=>{
   const conn=req.result
   conn.onversionchange=()=>{conn.close();db=null}
   conn.onclose=()=>{db=null}
   resolve(conn)
  }
  req.onerror=()=>reject(req.error)
 }).catch(err=>{db=null;throw err})
 return db
}
// A transaction reads the latest journal before appending. Entries from a second
// tab cannot silently replace the revision or bench photo created in the first.
export async function journal(kind,change){
 const conn=await openDB()
 return new Promise((resolve,reject)=>{
  const tx=conn.transaction('parts',change?'readwrite':'readonly')
  const store=tx.objectStore('parts'),req=store.get(kind)
  let data,err
  req.onsuccess=()=>{
   data=req.result||blank()
   if(change)try{change(data);store.put(data,kind)}catch(e){err=e;tx.abort()}
  }
  tx.oncomplete=()=>resolve(data)
  tx.onabort=()=>reject(err||tx.error)
 })
}
export function appendRevision(data,kind,values,parent=null){
 if(!fits(kind,values))throw Error('Check each measurement and its allowed range.')
 const rev={id:crypto.randomUUID(),name:revName(data.revisions.length),when:Date.now(),parent,values:pick(kind,values)}
 data.revisions.push(rev)
 return rev
}
export function appendTrial(data,input){
 if(!data.revisions.some(r=>r.id===input.rev))throw Error('Choose a saved revision.')
 if(!['Tight','Fits','Loose'].includes(input.result))throw Error('Choose an observed fit.')
 const trial={...input,id:crypto.randomUUID(),when:Date.now()}
 data.trials.push(trial)
 return trial
}
export function mergeJournal(kind,data,src){
 const fail=()=>{throw Error('Choose a valid backup for the '+catalog[kind].name.toLowerCase()+'.')}
 const name=s=>typeof s==='string'&&/^[a-z0-9-]{10,50}$/.test(s)
 const stamp=t=>Number.isSafeInteger(t)&&t>0&&t<8640000000000000
 if(src?.format!=='atlas-part/1'||src.kind!==kind||!Array.isArray(src.revisions)||!Array.isArray(src.trials))fail()
 const known=new Map(data.revisions.map(r=>[r.id,r]))
 for(const r of src.revisions){
  if(!r||!name(r.id)||!stamp(r.when)||!fits(kind,r.values)||r.parent&&!known.has(r.parent))fail()
  if(known.has(r.id)){if(!equal(kind,known.get(r.id).values,r.values))fail();continue}
  let rev={id:r.id,when:r.when,name:revName(data.revisions.length),values:pick(kind,r.values),parent:r.parent||null}
  data.revisions.push(rev);known.set(r.id,rev)
 }
 const seen=new Set(data.trials.map(t=>t.id))
 for(const t of src.trials){
  if(!t||!name(t.id)||!stamp(t.when)||!known.has(t.rev)||!['Tight','Fits','Loose'].includes(t.result)||!['sample','full'].includes(t.target))fail()
  if(![t.notes,t.printer,t.material].every(x=>typeof x==='string'&&x.length<=2000))fail()
  if(t.measured!==null&&!(Number.isFinite(t.measured)&&t.measured>0&&t.measured<=500))fail()
  if(t.photo!==null&&(typeof t.photo!=='string'||t.photo.length>5000000||!/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(t.photo)))fail()
  if(t.point!==null&&(!Array.isArray(t.point)||t.point.length!==2||!t.point.every(x=>Number.isFinite(x)&&x>=0&&x<=1)))fail()
  if(!seen.has(t.id)){seen.add(t.id);data.trials.push({...t})}
 }
}

