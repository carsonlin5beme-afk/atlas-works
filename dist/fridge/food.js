// The review day is a planning nudge. A quality estimate is never a safety test.
export const references={
 veg:['K-State Extension','https://bookstore.ksre.k-state.edu/download/at-home-safe-food-handling-its-in-your-hands_MF2465#page=7'],
 lime:['Utah State Extension','https://extension.usu.edu/nutrition/research/limes'],
 chile:['Colorado State University','https://www.chhs.colostate.edu/fsi/food-articles/produce/jalapeno-peppers/'],
 bulb:['Texas A&M AgriLife','https://agrilifeextension.tamu.edu/wp-content/uploads/2025/04/Storing-Vegetables.pdf#page=4'],
 cut:['Utah State Extension','https://extension.usu.edu/productionhort/files/OnionHealthManagementandProduction.pdf#page=11'],
 garlic:['University of Minnesota','https://reallifegoodfood.umn.edu/vegetables/garlic'],
 root:['UC Master Gardeners','https://www.ucanr.edu/site/uc-master-gardeners-santa-clara-county/turmeric'],
 herb:['UF/IFAS Extension','https://ask.ifas.ufl.edu/publication/FY1575'],
 dairy:['FoodKeeper guide','https://www.augusta.edu/student-affairs/documents/foodkeeperbrochure.pdf#page=2'],
 meat:['FoodSafety.gov','https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts'],
 safe:['FDA storage guidance','https://www.fda.gov/consumers/consumer-updates/are-you-storing-food-safely']
}
const food=(name,zone,life,day,src,tip,date='Bought',part=null)=>({name,zone,life,day,src,tip,date,part})
export const foods={
 scallion:food('Green onions','long','7–10 days',7,'veg','Lay scallions lengthwise in a loose produce bag. Leave the roots on and tuck in a barely damp paper towel. Keep them off wet surfaces.','Bought','foot'),
 greens:food('Leafy greens','leaves','3–5 days',3,'veg','Use a wide food box or bag in the humid drawer. Keep the leaves dry on the surface and change a damp liner. Give them space to avoid bruising.'),
 lime:food('Limes','citrus','Up to 4 weeks',14,'lime','Keep whole limes together in a shallow basket, away from the cold air outlet. Bring older fruit forward. Cover and chill cut halves separately.'),
 bell:food('Bell peppers','peppers','5–7 days',5,'veg','Keep whole peppers dry and unwashed in a loose bag. Use one shallow layer to protect their shoulders and leave room for air.'),
 chile:food('Jalapeños','peppers','Up to 3 weeks',7,'chile','Wrap whole, unwashed chiles in a paper towel. The upper-shelf estimate assumes that method. Check earlier in a lower tray and replace a wet towel.'),
 onion:food('Whole dry onions','onion','2–4 weeks',14,'bulb','Choose a dry, dark, airy basket at 50–70°F. Leave the skins on. Check sooner in a warm or humid kitchen. A sealed box traps moisture.'),
 garlic:food('Whole garlic','garlic','About 1 month',21,'garlic','Leave each bulb intact, in its papery skin. Use the open basket away from steam and direct sun. This estimate is for whole dry bulbs only.'),
 sliced:food('Cut onion','first','Up to 7 days',4,'cut','Cover tightly in a clean food container and refrigerate promptly. Date the cut and put it at eye level, away from raw meat.','Cut'),
 turmeric:food('Fresh turmeric','long','Several weeks',14,'root','Keep the unpeeled rhizomes in a separate bag in the refrigerator. Keep them clear of damp greens. Dried powder belongs in the pantry.','Bought','foot'),
 cilantro:food('Cilantro','herbs','2–3 weeks',4,'herb','Stand stems upright in a clean glass with a little water, keep leaves above the water and cover loosely. Refresh the water every few days.','Bought','collar'),
 lettuce:food('Whole lettuce','leaves','About 1 week',5,'veg','Keep the head intact in a roomy bag or food box. Use the high-humidity drawer and keep it clear of the vent.'),
 carrot:food('Carrots','long','About 2 weeks',10,'veg','Trim leafy tops and bag roots separately. Lay them along the deep side so they cannot roll onto delicate greens.','Bought','foot'),
 celery:food('Celery','long','About 1 week',5,'veg','Keep the stalks together in a produce bag. Check the longest stalk against the inside depth before choosing a bin.','Bought','foot'),
 yogurt:food('Yogurt','yogurt','7–14 days',7,'dairy','Keep sealed cups on an inner shelf with earlier dates at the front. Check the label and use clean utensils.'),
 cheese:food('Hard cheese','cheese','3–4 weeks',21,'dairy','Wrap an opened block of cheddar or similar hard cheese. Keep it in the small dairy drawer. Shredded and soft cheeses have different limits.','Opened'),
 chicken:food('Raw chicken','meat','1–2 days',1,'meat','Cook or freeze within 1–2 days of purchase. Use a sealed container in a rimmed leakproof tray on the lowest shelf. Keep it away from produce.'),
 ground:food('Raw ground meat','meat','1–2 days',1,'meat','Cook or freeze within 1–2 days of purchase. Keep the package sealed inside a separate catch tray on the lowest shelf.'),
 sauces:food('Condiments','sauces','Check label',null,'safe','Only put less perishable sauces here. Follow each label after opening. Bottle height, weight and door swing must be checked by hand.'),
 water:food('Water pitcher','water','Check filter',null,'safe','Face the handle out. Leave room to lift the lid past the shelf. Follow the manufacturer’s cleaning and filter schedule.')
}
export const isPantry=id=>id==='garlic'||id==='onion'
export const ids=Object.keys(foods)
export const today=(now=new Date())=>[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
const stamp=v=>Date.parse(v+'T00:00:00Z')/86400000
export const validDay=(date,now=today())=>typeof date==='string'&&/^\d{4}-\d\d-\d\d$/.test(date)&&date>='1900-01-01'&&date<=now&&Number.isFinite(stamp(date))&&new Date(stamp(date)*86400000).toISOString().slice(0,10)===date
export const maxBatches=200
export function parseBatches(input){
 if(input===undefined)return []
 if(!Array.isArray(input)||input.length>maxBatches)throw Error('Invalid batches')
 return input.map(({id,date})=>{
  if(!ids.includes(id)||!foods[id].day||!validDay(date,'9999-12-31'))throw Error('Invalid date or item')
  return {id,date}
 })
}
export function schedule(batches,now=today()){
 return batches.map(({id,date},i)=>{
  const age=stamp(now)-stamp(date),f=foods[id],meat=f.zone==='meat'
  const days=f.day-age
  const status=age<0?'Check date':meat?(age>2?'Discard · over 2 days':age===2?'Check 48 h limit now':'Cook or freeze soon'):
   id==='sliced'&&age>7?'Discard · over 7 days':days<=0?'Check now':days===1?'Check tomorrow':'Check in '+days+' days'
  return {id,date,i,age,days,meat,status,urgent:age<0||meat||days<=0}
 }).sort((a,b)=>Number(b.urgent)-Number(a.urgent)||Number(b.meat)-Number(a.meat)||a.days-b.days||b.age-a.age)
}
