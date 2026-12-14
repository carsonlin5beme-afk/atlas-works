export const refs={
prusa:['Prusa • CORE One L+', 'https://www.prusa3d.com/p/3d-printers/3d-printers-for-makers/prusa-core-one-l/','From $1,999 each. Enclosed, 300 × 300 × 330 mm.'],
big:['Modix • BIG-60','https://www.modix3d.com/big60-order/','From $5,700. Check enclosure options. Body 906 × 1,060 × 1,506 mm.'],
giga:['ELEGOO • OrangeStorm Giga','https://us.elegoo.com/products/orangestorm-giga','Page showed $2,299 and a $2,499 configuration. Allow for moving parts, enclosure and extraction.'],
meter:['Modix • BIG-Meter','https://www.modix3d.com/big-meter/','From $15,300. The product spec says 1,000 mm wide and the model list says 980 mm. The planner uses 980 mm. Confirm before ordering.'],
mill:['Langmuir • MR-1','https://www.langmuirsystems.com/pages/mr1','Starter $5,195. Advanced package $8,350.90. 45 × 55 in body plus about 18 in for the console.'],
lathe:['Tormach • 8L price reference','https://cnc.tormach.com/education','Education overview shows $7,995 base plus package choices. Request a current commercial quote.'],
lathed:['Tormach • 8L specifications','https://knowledgebase.tormach.com/8l/machine-specifications','Machine footprint 42 × 36 in. Typical system weight 600 lb.'],
vac:['Bucket Head • BH0100','https://www.homedepot.com/p/202017218','Powerhead, filter and hose $37.98. Product listing includes 39 CFM and 30 in of lift.'],
bucket:['Homer • 5 gal bucket','https://www.homedepot.com/p/100087613','Bucket $3.98. Verify the printed UPC against the manual.'],
manual:['Bucket Head • manual','https://images.thdstatic.com/catalog/pdfImages/89/89c8b0c0-aa87-4c8e-aa4a-ae269ca840ec.pdf','Approved buckets and accessories, filter and use limits, pages 2–6.'],
fan:['Edison Tech Center • vacuums','https://edisontechcenter.org/vacuums/','Pressure, fans and filtration.'],
flow:['Shop-Vac • performance measures','https://www.shopvac.com/pages/shop-vac%C2%AE-faqs','Sealed pressure and maximum airflow are measured under different conditions.'],
air:['NIOSH • safe 3D printing','https://www.cdc.gov/niosh/docs/2024-103/pdfs/2024-103.pdf','See the engineering controls for emissions and local exhaust.'],
guard:['OSHA • machine guarding','https://www.osha.gov/machine-guarding','Hazards and safeguards around moving parts.'],
fluid:['OSHA • metalworking fluids','https://www.osha.gov/metalworking-fluids','Mist and skin exposure controls.'],
aisle:['OSHA • handling materials','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.176','Clear aisles, passageways and safe storage.']
}
export const printers={
 none:['Desktop only',[300,300,330],1999,0,[0,0],'Use the two enclosed printers. Split longer housings along a seam or send out the first large build.'],
 big:['Modix BIG-60',[600,600,660],5700,10500,[.906,1.06],'The first upgrade I would price for repeated half-meter shells, drawer mock-ups and forming patterns. Budget includes an enclosure allowance.'],
 giga:['OrangeStorm Giga',[800,800,1000],2299,8500,[1.224,1.52],'The open frame needs a separate emissions plan. The floor model reserves the moving envelope, before extra containment and access.'],
 meter:['Modix BIG-Meter',[980,1000,1000],15300,23500,[1.739,1.424],'Use this when a seam would spoil the product or mold. Confirm the usable width with Modix. The model list and full specifications differ by 20 mm.']
}
export const rooms={240:[20,12],320:[20,16],480:[24,20]}
export const presets={100:{room:240,large:'none',turn:false},150:{room:320,large:'big',turn:true},200:{room:480,large:'meter',turn:true}}
export const initial={cap:150,...presets[150],mill:true,qty:2,check:'big',sample:'box',part:[540,310,180],batch:[65,5,3,90,16,25],diam:40,gap:1.0,overrides:{},log:[null,null,null]}
export const nfmt=v=>'$'+Math.round(v).toLocaleString('en-US')
export const dim=v=>v.join(' × ')+' mm'
export const ft=v=>(Math.round(v*10)/10).toFixed(1)
export function stations(p){
 const large=printers[p.large],qty=p.qty,room=p.room
 const data={
 prusa:['Print bench',qty+' × Prusa CORE One L+',qty*3000,'300 × 300 × 330 mm each','Print fit gauges, a hose rest and refrigerator guides. Run a second design while the first part is on the other machine.','The $1,999 starting price is per machine. The plan includes dry storage, spare plates, nozzles and maintenance supplies. Design source capture for the material in use.','prusa','print'],
 large:[large[0],'Large-format printing',large[3],dim(large[1]),large[5],'Allow for options, material handling and spares. Confirm power, door opening and service access. A full print can occupy the machine for days.',p.large,'print'],
 mill:['CNC mill','Langmuir MR-1',14500,'22.8 × 21.8 × 6 in travel','Cut flat metal parts such as a caddy plate, clamping jaws and accurate drill templates. A tall curved shell is a poor match for this machine.','The $8,350.90 Advanced package adds enclosure, coolant and probing. This allowance also covers cutters, fixtures and setup tools. Check the 750–900 lb load and dedicated supplies.','mill','mill'],
 lathe:['CNC lathe','Tormach 8L',17000,'10 in max length with tailstock','Turn round bushings, rollers and spacers. If those jobs are sporadic, have a vendor turn them and keep the bay free.','Based on the education price reference, plus an allowance for the package, workholding, inserts and setup. Confirm price, stock handling and full clearance.','lathe','lathe'],
 bench:['Assembly & test','Clean workbench',7500,'Fit, function and inspection','Assemble purchased modules with custom parts. Use calipers and gauges to check mating dimensions. Time a repeatable assembly and test cycle.','Includes hand tools, torque tools, metrology, a current-limited low-voltage supply, meter and inspection lighting. Keep sensitive work away from mist and chips.',null,'tool'],
 cad:['Design desk','CAD, CAM & AI',5500,'Design, simulate and document','Use AI to draft a parametric model, compare supplier quotes and summarize failures. Run a clearance check in CAD, simulate toolpaths in CAM and inspect the first article yourself.','Includes computer, display and a first-year software allowance. The planner calculates scenarios locally. It does not operate machines or send your data to an AI service.',null,'screen'],
 stock:['Material storage','Stock & handling',4500,'Dry storage and staging','Keep labeled stock, purchased parts and inspected parts separate. Make room for incoming material and for a rejected part awaiting review.','Racks, drawer units, dry boxes, bins and a cart. Bulk sheets, long bar stock and pallet storage stay outside this concept.',null,'stock']
 }
 if(!p.mill)delete data.mill
 if(!p.turn)delete data.lathe
 if(p.large==='none')delete data.large
 return data
}
export function budget(p){
 const gear=stations(p), room=p.room,heavy=p.mill||p.turn
 const rows=Object.entries(gear).map(([id,[name,model,base]])=>({id,name,model,base,key:id==='large'?p.large:id==='prusa'?'print'+p.qty:id,group:'Equipment'}))
 const ops=[
 ['site','Utilities & controls','Power, source capture, ventilation, fire and site review',(room===480?23000:room===320?18000:14000)+(heavy?0:-4000)],
 ['freight','Delivery & training','Rigging, freight, commissioning and instruction',4000+(p.turn?2000:0)+(p.mill?2000:0)+(p.large==='none'?0:2000)],
 ['stockup','Initial materials','Stock, bought assemblies, failed trials and vendor work',room===480?15000:10000],
 ['tax','Tax & incidentals','Provisional allowance. Replace with local quotes.',room===480?8000:5000]]
 for(let [id,name,model,base] of ops)rows.push({id,key:id,name,model,base,group:'Startup'})
 let equipment=0,setup=0
 for(let row of rows){
  row.cost=p.overrides[row.key]??row.base
  if(row.group==='Equipment')equipment+=row.cost
  else setup+=row.cost
 }
 let total=equipment+setup,cap=p.cap*1000
 return {rows,equipment,setup,total,cap,left:cap-total}
}
export function partFit(part,pad=5){
 const [a,b,c]=part,rotations=[[a,b,c],[b,a,c],[a,c,b],[c,a,b],[b,c,a],[c,b,a]]
 return Object.entries(printers).map(([key,[name,size]])=>{
  const rot=rotations.find(r=>r.every((x,i)=>x+(i===2?0:pad*2)<=size[i]))
  return {key,name:key==='none'?'Prusa CORE One L+':name,size,rot}
 })
}
export function rate(p){
 const [hrs,cycle,plate,yieldPct,labor,minutes]=p.batch
 const runs=Math.floor(hrs/cycle)*p.qty,prints=Math.floor(runs*plate*yieldPct/100),checks=Math.floor(labor*60/minutes)
 return {runs,prints,checks,units:Math.min(prints,checks),limit:prints===checks?'Balanced':prints<checks?'Print time':'Assembly & test'}
}
export const components={
 head:['Powerhead','Buy intact','Motor, impeller & controls','An electric motor turns a curved fan. The fan adds energy to the air as it sends it out of the exhaust. Pressure near the inlet falls, so room pressure pushes air into the hose.','High-speed balance, winding insulation, cooling and electrical protection all have to work together. Buy the matched head with its factory wiring and keep it closed. The separated fan in the model is illustrative.','vac','fan'],
 fan:['Impeller','Inside head','Fan & motor','Air enters near the center of a centrifugal impeller. Rotating blades move it outward. The housing collects the flow and guides it to the exhaust.','A production impeller needs controlled geometry, speed testing, containment and dynamic balancing. Compare shapes as stationary teaching models. Leave the working rotor in its original assembly.','fan','fan'],
 filter:['Filter','Buy matched','Separation stage','Larger debris falls into the bucket. Air takes a different path through the filter toward the fan. Loading the filter adds resistance and changes airflow.','Use the filter and retainer specified for dry use. Bypass at its edges can defeat the media. A printed screen cannot establish a filtration rating.','manual','filter'],
 shell:['Collection bucket','Buy matched','5 gal reference vessel','As the inlet stream enters the wider vessel, it slows and larger particles can settle. The rim must seal against the powerhead.','A manufacturer-approved bucket preserves the fit and load path. Verify its UPC in the manual. Prototype only an external trim panel or a full-size unpowered mock-up.','bucket','bucket'],
 hose:['Hose & inlet','Buy matched','Flexible air path','The inlet collects debris and a flexible hose carries it to the tank. Long hoses, tight turns and narrow passages can consume available pressure.','Keep the included hose and compatible accessories. Measure the outside of a rib for a cradle. The nominal hose size does not give that dimension.','manual','hose'],
 base:['Rolling base','Make + buy','Plate, wheels & fasteners','A low platform carries the bucket. The wheels should sit outside its contact patch. Keep latches, intake and exhaust accessible.','Measure the actual bucket and caster hole pattern. Make a cardboard template first. Machine the plate or order it cut. Buy rated casters and hardware. Check stability with an unpowered mock-up.','mill','mill'],
 rest:['Hose rest','Print','External accessory','A shallow U supports a parked section of hose on a flat worktop. Clearance lets the corrugations settle into the seat.','Measure the largest rib, print a thin test slice, then export the full cradle. Treat it as a loose bench accessory. It carries no overhead load and never enters the air path.','prusa','print']
}
export const tour=[
 ['factory','', 'A factory in one room','Start with the parts you want to make. A bench handles fit and assembly. Enclosed printers make fixtures and shells. Metalworking earns its floor space only when repeat orders justify it.'],
 ['factory','prusa','One design, many small trials','A fit test costs less than an oversized failed print. Make a thin gauge, check it against the real object, then freeze the dimensions. Two small machines can test different revisions at once.'],
 ['factory','large','When scale matters','One long tool or a curved cover may justify a larger printer. An empty cube in a catalog says little about supports, failure cost or lead time. Compare a single-piece print against a split design.'],
 ['fit','', 'A housing at full scale','This 540 × 310 × 180 mm housing is too large for the desktop machine in any of six orientations. The BIG-60 fits it in one piece. Check support material, tool access and the cost of a failed print before buying.'],
 ['factory','mill','Where precision pays','Reserve metalworking for features that locate or carry other parts. A caster plate needs an accurate pattern of holes. A plastic enclosure usually needs a different process.'],
 ['vacuum','', 'Inside a vacuum cleaner','Start with a familiar machine. A motor turns a fan, which lowers pressure at the inlet. The pressure difference moves air through the hose and carries small debris with it.'],
 ['vacuum','filter','Two paths through the tank','Larger debris settles in the vessel. Air passes through the filter toward the fan. A clogged filter or a leaking rim changes the result, even with the same motor.'],
 ['vacuum','fan','Which parts should you buy?','Explore the rotor, then buy a complete powerhead. High-speed balance and insulation require specialized testing. The shop can focus on the base, accessory holders and fit gauges.'],
 ['part','', 'From measurement to an actual part','The hose rest is a printable first experiment. Its curved seat follows the outside diameter plus a small allowance. The model and its exported STL use the same dimensions.'],
 ['factory','bench','Test, record, repeat','Time assembly, log failed fits and check repeatability. The Output calculator shows whether another printer would help. The same process works for the refrigerator’s jar collar and divider feet.']
]
