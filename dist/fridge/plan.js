// Dimensions are in millimeters. Each box is located from its lower front left.
export const seed={w:640,d:445,top:275,mid:185,low:310,base:190,back:35,dw:288,dd:355,drop:82,deli:315,
  jar:80,herb:235,veg:305,split:54,cups:18,cup:86,ch:73,water:172,wh:272,wd:280,mw:275,md:245,mh:92,
  greens:235,stalks:195,pw:540,pd:270,ph:205,doors:535,bottles:14,bottle:65,panel:3,play:0.5,slack:2}
export const notes={
 onion:['Dry onions','Choose a dark, ventilated shelf away from the stove and sink. Keep dry bulbs loose in an open basket. Refrigerate cut pieces in a sealed food container.'],
 garlic:['Garlic','Store intact dry bulbs in a separate ventilated basket, out of sunlight. Leave the papery skin on until needed.'],
 herbs:['Herbs','Stand cilantro or parsley in a removable glass jar with about an inch of water. Cover loosely, refresh the water every few days and keep the leaves clear of the vent. The printed collar sits around the glass.'],
 citrus:['Citrus','Use a shallow, vented basket. Put whole limes in a loose bag, with the oldest fruit at the front. Keep cut fruit covered in Use first.'],
 peppers:['Peppers','Give whole peppers room in a single layer. A shallow bin with a removable rack keeps them clear of pooled moisture.'],
 yogurt:['Yogurt','Remove the outer cardboard and place sealed cups in straight lanes, oldest first. Stack only cups that are stable together. Keep dairy on a shelf inside the cabinet.'],
 cheese:['Cheese','Keep wrapped cheese in a shallow, washable box. Leave room to grasp the drawer lip.'],
 first:['Use first','Put dated, covered cut vegetables, leftovers or a cut lime in clear boxes where you can see them. Keep raw meat separate.'],
 meat:['Raw meat','Use a closed, leakproof food container inside a dedicated rimmed catch tray on the lowest shelf. Measure the entire tray and lid. Never use a printed tub for raw meat.'],
 water:['Water','Point the pitcher handle toward the opening. Measure from spout to handle and test lifting it with the door open. Keep it away from raw meat.'],
 leaves:['Leafy greens','Store dry-surfaced leaves loosely in a wide, shallow food box. Keep humidity high. If you see pooling, change the liner. Separate leafy greens from apples and pears.'],
 long:['Long vegetables','Lay bagged carrots, celery and scallions lengthwise. The smooth divider and printed feet should touch packaging only.'],
 sauces:['Sauces','Put less perishable condiments in the three door bins. Check every label and bottle height. Keep dairy, meat and fresh greens inside the cabinet.']
}
export const fields={
 greens:['Greens box width',175,630],stalks:['Long veg box width',135,610],pw:['Rack clear width',280,990],pd:['Rack clear depth',145,480],ph:['Shelf opening',85,455],w:['Shelf width',340,1100],d:['Closed-door depth',230,800],top:['Top opening',80,570],mid:['Middle opening',80,540],low:['Lower opening',110,600],base:['Drawer clearance',75,470],back:['Rear air gap',10,130],dw:['Each drawer width',100,510],dd:['Drawer depth',120,680],drop:['Cheese drawer drop',45,160],deli:['Cheese drawer width',130,540],doors:['Door bin width',170,940],
 jar:['Jar diameter',42,145],herb:['Jar with herbs',100,430],veg:['Longest stalk',90,640],split:['Greens share',30,70,'%'],cups:['Yogurt cups',1,48,'count'],cup:['Cup diameter',45,135],ch:['Cup height',40,155],water:['Pitcher width',70,310],wh:['Pitcher height',120,480],wd:['With handle',120,430],mw:['Tray width',100,500],md:['Tray depth',130,520],mh:['Tray with lid',45,250],bottles:['Sauce bottles',1,45,'count'],bottle:['Max diameter',32,160],panel:['Sheet thickness',1.5,8,'mm'],play:['Slot allowance',0.15,1.8,'mm'],slack:['Diameter allowance',0.5,5,'mm']
}
export const constraints=(input={})=>Object.fromEntries(Object.keys(seed).map(k=>[k,Number.isFinite(input[k])?Math.min(fields[k][2],Math.max(fields[k][1],Math.round(input[k]*(fields[k][3]==='mm'?100:fields[k][3]?1:10))/(fields[k][3]==='mm'?100:fields[k][3]?1:10))):seed[k]]))
export function solve(v,mode='keep'){
 const issues=[],boxes=[],flex=mode==='refit',W=v.w,D=v.d-v.back-10,H=v.top+v.mid+v.low+v.base;
 const bad=(id,message)=>issues.push({id,message})
 const test=(ok,id,message)=>{if(!ok)bad(id,message)}
 const add=(id,start,bottom,w,h,d,front=10)=>{boxes.push({id,x:start,y:bottom,w:Math.max(4,w),h:Math.max(4,h),d:Math.max(4,d),front})}
 const roundUp=x=>Math.ceil(x/5)*5
 const collar=v.jar+v.slack+24;
 let top=flex?roundUp(Math.max(v.herb,v.wh,145)+32):v.top
 let bottom=flex?roundUp(v.mh+35):v.base
 const pitch=v.cup+4, rows=Math.max(0,Math.floor((D-10)/pitch))
 const cx=flex?145:0,firstWidth=125,aisles=30
 const possibleLanes=Math.floor((W-cx-firstWidth-aisles-12+1e-7)/pitch)
 const stacked=flex?((v.cups<=rows*possibleLanes)?1:2):Math.min(2,Math.max(1,Math.floor((v.mid-20)/v.ch)))
 const levels=Math.min(stacked,Math.max(1,Math.ceil(v.cups/Math.max(1,rows))))
 let mid=flex?roundUp(Math.max(125,levels*v.ch+24)):v.mid
 // The four clear heights are a fixed budget, even for an impossible refit.
 // For an infeasible arrangement show the original supports and flag the unmet requirements.
 const remainder=H-top-mid-bottom
 const short=flex&&remainder<286-1e-7
 if(short){
  bad('peppers','The refit is short by '+Math.ceil(286-remainder)+' mm of total height for a long tray and pepper tier. Original shelf positions shown.')
  top=v.top;mid=v.mid;bottom=v.base
 }
 const third=flex&&!short?remainder:v.low
 const height=H+36
 const y3=bottom+12,y2=y3+third+12,y1=y2+mid+12
 const bandHeights=[top,mid,third,bottom]
 const maxd=Math.min(410,D)
 // Leave a finger gap at the front and between independent modules.
 const hW=Math.max(135,collar+8)
 const tw=W-hW-(flex?v.water:0)-40
 add('herbs',10,y1,hW,v.herb,collar+4)
 test(v.herb+18<=top&&D>=collar+4,'herbs','The herb jar needs a shorter bunch or more clearance.')
 if(flex) {
  add('citrus',hW+20,y1,tw,116,Math.min(300,D))
  add('water',W-10-v.water,y1,v.water,v.wh,v.wd)
 } else {
  add('citrus',hW+20,y1,tw*0.48,116,Math.min(300,D))
  add('peppers',hW+30+tw*.48,y1,tw*.52,120,Math.min(300,D))
 }
 if(!flex)test(tw*.52>=135&&top>=135,'peppers','Allow at least 135 mm of height and width for peppers.')
 test(top>=135&&tw>=(flex?140:274),'citrus','The upper shelf needs more room for produce bins.')
 test(v.wd<=D&&v.wh+25<=(flex?top:third),'water','Allow room for the pitcher handle and at least 25 mm to lift it.')

 const lanes=Math.max(1,Math.min(Math.max(1,possibleLanes),Math.ceil(v.cups/Math.max(1,rows*levels))))
 const yw=lanes*pitch+12, yz=levels*v.ch+8
 const capacity=Math.max(0,Math.min(lanes,possibleLanes))*rows*Math.max(0,Math.min(levels,Math.floor((mid-20)/v.ch)))
 add('yogurt',10,y2,yw,yz,Math.max(1,rows)*pitch+10)
 test(capacity>=v.cups,'yogurt','Yogurt space fits '+capacity+' of '+v.cups+' cups. Reduce count or change shelf spacing.')
 if(flex)add('cheese',yw+20,y2,135,90,Math.min(maxd,290))
 const fw=W-yw-aisles-cx
 add('first',yw+20+cx,y2,fw,96,Math.min(290,D))
 test(fw>=firstWidth-1e-7&&mid>=110,'first','Keep at least 125 mm of width and 110 mm of height for the use-first bin.')
 if(!flex){
  add('cheese',10,y3+third-v.drop,v.deli,v.drop-4,Math.min(maxd,320))
  add('water',W-10-v.water,y3,v.water,v.wh,v.wd)
  test(v.deli+v.water+40<=W,'cheese','The hanging cheese drawer overlaps the pitcher bay.')
  test(v.low-v.drop>=v.mh+24&&v.mw+v.water+60<=W,'meat','The closed meat tray and pitcher need more clearance below the cheese drawer.')
  test(2*v.dw+20<=W,'leaves','Check the combined drawer width including the center rail.')
  test(v.dd-8<=D,'long','The drawer insert would intrude into the rear air gap by '+Math.ceil(v.dd-8-D)+' mm. Recheck the depth at the back of the drawer.')
 }else{
  test(bottom>=v.mh+24,'meat','The bottom opening must accommodate the full catch tray and lifting clearance.')
 }
 add('meat',flex?(W-v.mw)/2:10,flex?0:y3,v.mw,v.mh,v.md)
 test(v.md<=D&&v.mw<=W-20,'meat','The full catch tray extends beyond usable shelf space.')
 const binLeft=flex?(W-30)*v.split/100:v.dw-8, binRight=flex?W-30-binLeft:v.dw-8
 const binD=flex?D:v.dd-8,binH=flex?third:bottom,by=flex?y3:0
 const binZ=Math.min(150,Math.max(20,binH-18))
 const leftH=flex&&binH>=250?Math.min(2*132,binH-22):binZ
 add('leaves',flex?10:(W/2-binLeft)/2,by,binLeft,leftH,binD)
 add('long',flex?binLeft+20:W/2+(W/2-binRight)/2,by,binRight,binZ,binD)
 if(flex&&binH>=286-1e-7)add('peppers',binLeft+20,by+binZ+6,binRight,124,binD)
 test(binLeft>=v.greens-1e-7&&binH>=105,'leaves','Allow a wider or taller greens box to avoid compression.')
 test(binRight>=v.stalks-1e-7&&binD>=v.veg+16,'long','Allow room for the long box width and 16 mm beyond the longest stalk.')
 const doorCapacity=3*Math.max(0,Math.floor((v.doors-12)/(v.bottle+6)))
 test(doorCapacity>=v.bottles,'sauces','Three door rails have width for '+doorCapacity+' of '+v.bottles+' bottles.')
 test(v.doors<=W,'sauces','Door bin width exceeds the shelf width. Check the measurements.')
 const bins=['leaves','long','peppers','citrus']
 const area=boxes.filter(b=>bins.includes(b.id)).reduce((sum,b)=>sum+b.w*b.d*(b.id==='leaves'&&b.h>200?2:1),0)/10000
 const panel=[Math.floor(binD-20),Math.max(25,Math.floor(Math.min(90,binZ-22))),v.panel]
 return {height,W,D,depth:v.d,boxes,bandHeights,shelves:[y1,y2,y3],issues,capacity,doorCapacity,panel,lanes,rows,levels,area,flex,collar}
}

// Maximize usable produce tray area while preserving all zones, the measured
// openings and the user's required box widths. Prefer existing rails on ties.
export function recommend(v){
 let pick=null
 function consider(mode,split){
  const p=solve({...v,split},mode)
  if(p.issues.length)return
  const closer=pick?.mode==='refit'&&Math.abs(p.area-pick.area)<1e-7&&Math.abs(split-v.split)<Math.abs(pick.split-v.split)
  if(!pick||p.area>pick.area+1e-7||closer)pick={mode,split,area:p.area}
 }
 consider('keep',v.split)
 for(let split=30;split<=70;split++)consider('refit',split)
 return pick
}
// Two baskets on one clear span. Rear, side and finger gaps are illustrative.
export function pantry(v){
 const W=v.pw,D=v.pd,height=v.ph,issues=[]
 const boxes=['onion','garlic'].map((id,i)=>{
  const w=(W-36)*(i?.4:.6),d=D-24,h=86
  const b={id,x:i?24+(W-36)*.6:12,y:0,front:12,w,d,h}
  if(w<(i?104:118)||d<124||height<145)issues.push({id,message:'Allow more room for the '+(i?'garlic':'onion')+' basket and your hand.'})
  return b
 })
 return {W,depth:D,height,boxes,issues}
}
