const references={
 "mill": {
  "photo": "references/mill.jpg",
  "name": "MR-1 enclosed mill",
  "by": "Langmuir Systems",
  "url": "https://assets.langmuirsystems.com/img/mr1/machine-final/MR1-MACHINE-16.JPG",
  "hint": "Twin front doors, a left-side monitor arm and the reservoir below the stand."
 },
 "router": {
  "photo": "references/router.jpg",
  "name": "Shapeoko 5.1 Pro",
  "by": "Carbide 3D",
  "url": "https://shop.carbide3d.com/cdn/shop/files/S5_12x201_f5234bb7-cf3d-4eed-9c21-db4fe7068a39_2000x2000.jpg?v=1763754213",
  "hint": "Look for the slatted bed, two side drives and the moving crossbeam."
 },
 "lathe": {
  "photo": "references/lathe.jpg",
  "name": "8L enclosure",
  "by": "Tormach México",
  "url": "https://www.tormach.mx/hubfs/8L%20Premium.jpg",
  "hint": "The broad viewing window sits between the headstock and the control arm."
 },
 "chuck": {
  "photo": "references/chuck.jpg",
  "name": "8L interior",
  "by": "CNC Machines",
  "url": "https://cncmachines.com/_next/image?q=100&url=https%3A%2F%2Fcdn.cncmachines.com%2F2025%2FJuly%2FTORMACH-8L-2021-1752087773413-detail&w=3840",
  "hint": "The chuck, tool post and tailstock share a horizontal working axis."
 },
 "prusa": {
  "photo": "references/prusa.jpg",
  "name": "CORE One L family",
  "by": "Prusa Research",
  "url": "https://www.prusa3d.com/content/images/product/29e113c0-c219-4ec0-ad69-3de60713e741.jpg",
  "hint": "A dark door, orange accent and low controller frame the print chamber."
 },
 "big": {
  "photo": "references/big.jpg",
  "name": "BIG-60",
  "by": "Modix",
  "url": "https://www.modix3d.com/wp-content/uploads/2022/10/IMG_20221030_135941.jpg",
  "hint": "The upper hood and the red control bezel sit above the split front doors."
 },
 "meter": {
  "photo": "references/meter.jpg",
  "name": "BIG-Meter",
  "by": "Modix",
  "url": "https://www.modix3d.com/wp-content/uploads/2020/08/IMG_20200802_172445.jpg",
  "hint": "The tall enclosure, wide platform and upper beam distinguish the larger printer."
 },
 "saw": {
  "photo": "references/saw.jpg",
  "name": "Festool TS 55 reference",
  "by": "Center Orodja",
  "url": "https://www.centerorodja.si/cache/img/caad5c-04-potopna-zaga-festool-ts-55-rebq-plus-576000%40w1200.jpeg",
  "hint": "An example of a guided plunge saw. The table, clamps and panel form a custom station."
 },
 "dust": {
  "photo": "references/dust.jpg",
  "name": "Oneida cyclone reference",
  "by": "Woodcraft",
  "url": "https://www.woodcraft.com/cdn/shop/files/187785_000_001_1946x.jpg?v=1719947611",
  "hint": "A representative separator with a tapered body and a drum beneath it. The support frame is illustrative."
 },
 "snow": {
  "photo": "references/snow.jpg",
  "name": "SnowX SnowPod",
  "by": "Habr",
  "url": "https://habrastorage.org/r/w1560/getpro/habr/upload_files/ac0/fcf/e6f/ac0fcfe6f8cbe47185b0a4bb5689a2a4.jpg",
  "hint": "The solid front and upper control strip are visible here. The cutaway is an interpretation of the printing process."
 },
 "finish": {
  "photo": "references/finish.jpg",
  "name": "Rotating fixture reference",
  "by": "Inert",
  "url": "https://www.inertcorp.com/wp-content/uploads/2024/11/INERT_Rotate.jpg",
  "hint": "A tilting plate in a recovery chamber. The example enclosure and gloves in the model are conceptual."
 }
}
export function photographs(id,p){
 if(id==='large')id=p.large==='big'?'big':'meter'
 return id==='lathe'?[references.lathe,references.chuck]:references[id]?[references[id]]:[]
}
