import {active,cost,clean,totals} from './works-data.js'
import {extras} from './extra-tools.js'
import {photographs} from './photos.js'
const links={
 "router": "https://shop.carbide3d.com/products/shapeoko5-2x2",
 "saw": "https://www.toolnut.com/products/festool-577014-6-1-4-in-plunge-cut-track-saw-with-55-in-guide-rail-ts-55-feq-f-plus-fs",
 "dust": "https://woodworkingsourcedirect.com/products/oneida-air-system-1-5hp-120v-mini-gorilla-portable-22-gal-hepa-gfm-cyclone-dust-collector-xxpm010100h",
 "table": "https://www.woodcraft.com/products/sawstop-3-hp-professional-cabinet-saw-230v-1-phase-36-professional-t-glide-fence-system",
 "band": "https://www.homedepot.com/p/309893852",
 "prusa": "https://www.prusa3d.com/p/3d-printers/3d-printers-for-makers/prusa-core-one-l/",
 "big": "https://www.modix3d.com/big60-order/",
 "meter": "https://www.modix3d.com/big-meter/",
 "mill": "https://shop.app/products/6863425470542/mr-1-cnc-gantry-mill",
 "lathe": "https://www.tormach.com/quote_requests/",
 "welder": "https://www.easternweldingsupply.com/products/miller-multimatic-215-pro-multiprocess-welder-907840",
 "fixture": "https://store.cyberweld.com/products/strong-hand-nomad-pro-welding-table-w-clamping-kit-30-x-20-tup3020-tk1",
 "fumes": "https://store.cyberweld.com/products/miller-fume-extractor-filtair-130-300595",
 "helmet": "https://store.cyberweld.com/products/miller-throttle-digital-performance-clearlight-4x-welding-helmet-402740",
 "cad": "https://www.dell.com/en-us/shop/desktop-computers/spd/dellpromaxtowert2fct2250",
 "bench": "https://www.homedepot.com/p/312145945",
 "stock": "https://akro-mils.com/product/wire-shelving-6-shelves-w-24-akrobins-aws184830260/",
 "snow": "https://snowx.com/en-US/quotation"
}
const images={
 "lathe": "https://cnc.tormach.com/hs-fs/hubfs/8L-Model-50521-On-White-Left_High_960w.png?height=1144&name=8L-Model-50521-On-White-Left_High_960w.png&width=1920",
 "big": "https://www.modix3d.com/wp-content/uploads/2022/11/Printer-Big60-V4.jpg",
 "meter": "https://www.modix3d.com/wp-content/uploads/2024/04/BIG-Meter-V4_web.jpg",
 "band": "https://images.thdstatic.com/productImages/fbfc69ed-c38f-492c-9b00-8fe58297fe25/svn/grizzly-industrial-stationary-band-saws-g0555-64_1000.jpg",
 "bench": "https://images.thdstatic.com/productImages/636ab6b3-be72-460f-8f0a-b2605e3126ee/svn/husky-workbenches-75809ah-64_600.jpg",
 "fumes": "https://store.cyberweld.com/cdn/shop/files/fume-extractors-miller-fume-extractor-filtair-130-300595-none-1205646594.jpg?v=1763577977",
 "cad": "https://www.lfcgoverno.com.br/storage/uploads/produtos/soXE5MOp8RAHbVeNTpFiJawWcSFNRriHmKf3zVk0.jpg",
 "stock": "https://akro-mils.com/wp-content/uploads/2024/12/AWS184830260G-2.jpg",
 "dust": "https://woodworkingsourcedirect.com/cdn/shop/files/Mini-Gorilla_1200x1200.png?v=1752460582",
 "saw": "https://www.toolnut.com/cdn/shop/files/hks_ts55f_576703_sod_01b_us_1_1.jpg?v=1778305808",
 "helmet": "https://store.cyberweld.com/cdn/shop/files/welding-helmets-miller-throttle-digital-performance-clearlight-4x-welding-helmet-402740-1261733932.jpg?v=1791574328",
 "welder": "https://www.easternweldingsupply.com/cdn/shop/files/Multimatic215PROPackage.jpg?v=1774540304",
 "fixture": "https://store.cyberweld.com/cdn/shop/files/machine-accessories-strong-hand-nomad-pro-welding-table-w-clamping-kit-30-x-20-tup3020-tk1-1265348304.jpg?v=1793409878",
 "table": "https://www.woodcraft.com/cdn/shop/files/847462_000_001.jpg?v=1740418307&width=2200"
}
// Sticker prices are a single US reference. The station budget can include
// multiple items, tooling and support. No assumption of live inventory.
const lines=[
 ['router','wood','CNC router','Shapeoko 5.1 Pro · 2 × 2','Carbide 3D',2980,'Repeat curved profiles and handholds in small panels. The starting option includes a compact router without legs. Allow for a table, bits and workholding.'],
 ['saw','wood','Track saw station','Festool TS 55 F · 55″ rail','Tool Nut',818,'Square pre-cut panels and trim long edges. The station allowance also covers the mobile table, joinery jig, clamps and sander.'],
 ['welder','weld','Multiprocess welder','Miller Multimatic 215 PRO','Eastern Welding Supply',2125,'Plan welded fixtures and small steel frames. Budget separately for process-specific accessories, shielding, consumables and instruction.'],
 ['prusa','print','Desktop printer pair','2 × Prusa CORE One L+','Prusa',1999,'Test fit on one printer while the other repeats a proven design. Two 300 × 300 × 330 mm build volumes. Reference price is for one printer.'],
 ['dust','wood','Wood dust collection','Oneida Mini-Gorilla · 1.5 hp','Woodworking Source Direct',1999,'Budget for source capture. This reference cyclone is only one component. Match the system to each machine and include dedicated portable extraction for small tools.'],
 ['bench','setup','Assembly bench','Husky 52″ · 9 drawers','Home Depot',698,'Provide a flat inspection and assembly surface. Allow for hand tools, measuring tools, clamps and a vise. The linked item is the base cabinet.'],
 ['table','wood','Cabinet saw','SawStop PCS · 3 hp / 36″','Woodcraft',3531,'Repeat straight, parallel edges on furniture parts. Budget for sheet support, space, dust capture and electrical review.'],
 ['band','wood','Bandsaw','Grizzly G0555 · 14″','Home Depot',895,'Shape curved blanks and rough out small components. Allow for blades, stock support and setup.'],
 ['fixture','weld','Welding table','Strong Hand Nomad Pro + clamps','Cyberweld',418.5,'Locate parts against a repeatable reference. This table includes a clamping kit. Add fixtures to suit the actual project.'],
 ['fumes','weld','Fume extractor','Miller FILTAIR 130','Cyberweld',2513,'Set aside funds for dedicated weld fume capture. An extractor alone cannot establish acceptable exposure. Have a qualified person assess your setup.'],
 ['helmet','weld','Welding protection','Miller Digital Performance','Cyberweld',313.45,'The price reference is a helmet. The allowance also reserves funds for appropriate eye, skin and hand protection. Obtain a task-specific assessment.'],
 ['mill','metal','CNC mill','Langmuir Systems MR-1','Langmuir on Shop',5195,'Make custom plates, flat interfaces and fixtures. The plan adds an enclosure, workholding, cutters and inspection equipment to the base mill.'],
 ['lathe','metal','CNC lathe','Tormach 8L','Tormach',null,'Plan concentric sleeves, rollers and turned stock. Request an 8L quote with a suitable chuck, toolholding, freight and training.'],
 ['big','print','Large printer','Modix BIG-60','Modix',5700,'Mock up parts up to 600 × 600 × 660 mm. The installed allowance includes enclosure and setup. Shares a single station with the BIG-Meter.'],
 ['meter','print','Meter-scale printer','Modix BIG-Meter','Modix',15300,'Build large one-piece shells. Use 980 × 1,000 × 1,000 mm in the plan pending confirmation of usable width. Replaces the BIG-60.'],
 ['snow','steel','Steel print cell','SnowX SnowPod + support','SnowX',5299,'The quote is a crowdfunding reference. The cell combines the printer allowance with a separate recovery and finishing provision. Confirm delivery, gas, site qualification and support in writing.'],
 ['cad','setup','Design desk','Dell Pro Max Tower T2','Dell',1476,'Design from measured dimensions. The listing is the tower. Include displays, CAD software, calipers and measurement gear in your workstation budget.'],
 ['stock','setup','Bin shelving','Akro-Mils · 24 AkroBins','Akro-Mils',null,'Build repeatable parts kits and track small stock. Follow Where to Buy on the 6-shelf product page. Align your rack height and shelf count with the actual order.']
]
export const categories={wood:'Woodworking',weld:'Welding',print:'3D printing',metal:'Machining',steel:'Steel printing',setup:'Design & assembly'}
export const list=lines.map(([id,cat,title,model,store,price,summary])=>{
 const large=['big','meter'].includes(id),ref=photographs(id,{})[0]
 return {id,cat,title,model,store,price,summary,link:links[id],photo:images[id]?'shop-photos/'+id+'.webp':ref.photo,original:images[id]||ref.url,photoBy:images[id]?new URL(images[id]).hostname:ref.by,
 station:extras[id]?null:large?'large':id,button:id==='lathe'||id==='snow'?'Get quote':id==='stock'?'Find seller':id==='big'||id==='meter'||id==='cad'?'Configure':'View seller'}
})
export const byId=Object.fromEntries(list.map(a=>[a.id,a]))
export const recipes={
 wood:[
 ['Straight panel cuts','saw dust'],['Repeat cabinet strips','table dust'],['Curved wood blanks','band dust'],['CNC templates','router dust cad'],['Rolling vacuum cart','saw dust router cad stock bench','build.html']],
 weld:[
 ['Joint practice kit','welder helmet fumes'],['Clamped steel frame kit','welder helmet fumes fixture'],['Repeat fixture kit','welder helmet fumes fixture cad'],['Machined fixture base kit','welder helmet fumes fixture cad mill']],
 print:[
 ['Print an existing part','prusa|big|meter'],['Fridge divider prototype','cad prusa|big|meter','fridge/?view=parts&part=foot'],['Half-meter mock-up','cad big|meter'],['One-piece 750 mm shell','cad meter'],['Hose rest fit check','cad prusa|big|meter bench','parts.html']],
 metal:[
 ['Turned spacer','lathe'],['Slotted test plate','mill'],['Custom mounting plate','cad mill bench'],['Matched roller assembly','cad lathe mill bench']],
 steel:[
 ['Stainless sample kit','snow'],['Custom metal pull kit','snow cad'],['Polymer trial and steel sample','snow cad prusa|big|meter'],['Post-machined insert kit','snow cad mill bench']],
 setup:[
 ['Measured drawing','cad'],['Hardware kits','stock'],['Assembly & inspection','bench'],['Repeatable drawer sets','cad stock bench saw dust']]
}
export const groupIds=Object.keys(categories)
export const tasks=groupIds.flatMap(cat=>recipes[cat].map(([title,requisites,url],i)=>({cat,title,url,code:cat+i,needs:requisites.split(' ').map(g=>g.split('|'))})))
const ordinary=['cad','bench','stock','prusa','saw','dust','router','mill']
const amount=n=>Number.isFinite(n)&&n>=0&&n<=999999
export const usd=n=>Math.round(n*100)/100||0
export const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:Math.abs(n%1)>.00001?2:0,minimumFractionDigits:Math.abs(n%1)>.00001?2:0})
export function draft(p,budget,fromPlan=false){
 const selected=list.filter(a=>fromPlan&&(a.station?active(p,a.station)&&(a.station!=='large'||p.large===a.id):Object.hasOwn(p.addons||{},a.id))).map(a=>a.id)
 const prices=Object.fromEntries(list.map(({id,station})=>[id,station?station==='large'?cost({...p,large:id},'large'):cost(p,id):p.addons?.[id]??extras[id][1]]))
 prices.finish=cost(p,'finish')
 return {budget,full:fromPlan,selected,prices}
}
export function readDraft(data){
 if(!Number.isInteger(data?.budget)||data.budget<0||data.budget>5000000||typeof data.full!=='boolean'||!Array.isArray(data.selected))throw Error('Invalid budget')
 const selected=[...new Set(data.selected)]
 if(selected.some(id=>typeof id!=='string'||!Object.hasOwn(byId,id))||selected.includes('big')&&selected.includes('meter'))throw Error('Check the order')
 const prices={}
 for(const id of [...Object.keys(byId),'finish']){
  const v=data.prices?.[id]
  if(!amount(v))throw Error('Check your quote')
  prices[id]=v
 }
 return {budget:data.budget,full:data.full,selected,prices}
}
export const allowance=(d,id)=>d.prices[id]+(id==='snow'?d.prices.finish:0)
export function add(d,id){
 const selected=d.selected.filter(k=>!(['big','meter'].includes(id)&&['big','meter'].includes(k)))
 if(!selected.includes(id))selected.push(id)
 return {...d,selected}
}
export function toggleItem(d,id){
 return d.selected.includes(id)?{...d,selected:d.selected.filter(k=>k!==id)}:add(d,id)
}
export function planned(d,original){
 const p=clean(original),has=id=>d.selected.includes(id)
 p.omit=ordinary.filter(k=>!has(k));p.steel=has('snow');p.lathe=has('lathe')
 p.large=has('meter')?'meter':has('big')?'big':'none'
 delete p.addons
 for(const id of d.selected){
  if(extras[id])(p.addons??={})[id]=d.prices[id]
  else{
   p.prices[id]=d.prices[id]
   if(id==='snow')p.prices.finish=d.prices.finish
  }
 }
 return clean(p)
}
export function balance(d,p){
 const config=planned(d,p),t=totals(config)
 const equipment=d.selected.reduce((sum,k)=>sum+allowance(d,k),0),reserved=cost(p,'site')+cost(p,'launch')+t.pv+t.bank
 const total=d.full?t.total:equipment
 return {config,equipment:usd(equipment),reserved:usd(reserved),full:usd(t.total),total:usd(total),left:usd(d.budget-total),pv:t.pv,bank:t.bank}
}
// A project contributes one equal share to its category. Alternative machines
// satisfy a single requirement. Missing purchases use the cheapest valid option.
export function capability(d){
 const has=id=>d.selected.includes(id),states=tasks.map(task=>{
  const missing=task.needs.filter(g=>!g.some(has)).map(g=>g.slice().sort((a,b)=>allowance(d,a)-allowance(d,b))[0])
  const ratio=(task.needs.length-missing.length)/task.needs.length
  const next=missing.reduce(add,d),diff=next.selected.reduce((sum,k)=>sum+allowance(d,k),0)-d.selected.reduce((sum,k)=>sum+allowance(d,k),0)
  return {...task,missing,ratio,diff:usd(diff),complete:!missing.length}
 })
 const bars=groupIds.map(cat=>{
  const rows=states.filter(r=>r.cat===cat)
  return {cat,rows,pct:Math.round(100*rows.reduce((v,r)=>v+r.ratio,0)/rows.length),count:rows.filter(r=>r.complete).length}
 })
 return {bars,states,done:states.filter(r=>r.complete).length}
}
