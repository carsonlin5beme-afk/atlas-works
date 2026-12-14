import {Color} from './lib/three.module.min.js'
const source=new WeakMap()
const palettes={
 blueprint:['#102c4c','#246091','#4396c6','#97d5ec','#e1faff'],
 model:['#372f2b','#735043','#ae7f5a','#e0bf90','#fff4d7']
}
for(const key in palettes)palettes[key]=palettes[key].map(x=>new Color(x))
// Work from original linear values every time. Never modify instrument lights,
// calibrated indicators, annotations, revision colors or image pixels.
export function styleModel(root,style){
 const palette=palettes[style],seen=new Set(),srgb=new Color()
 root.traverse(obj=>{
  const m=obj.material
  if(!m?.isMeshStandardMaterial||m.userData.signal||(m.map&&!m.userData.grain)||(m.transparent&&!m.userData.fadeSurface)||seen.has(m))return
  seen.add(m)
  if(m.userData.grain){m.color.set(style==='blueprint'?'#68dfff':'#ffffff');return}
  if(!source.has(m)){
   if(!palette)return
   source.set(m,{base:m.color.clone(),metal:m.metalness,rough:m.roughness})
  }
  const {base,metal,rough}=source.get(m)
  if(!palette){m.color.copy(base);m.roughness=rough;m.metalness=metal;return}
  const {r,g,b}=srgb.copy(base).convertLinearToSRGB()
  const light=.22*r+.69*g+.09*b
  const a=Math.min(3.9999,light*4),i=Math.floor(a)
  m.color.copy(palette[i]).lerp(palette[i+1],a-i)
  const strong=Math.max(r,g,b)-Math.min(r,g,b)
  if(strong>.27){
   if(r>.78&&b<.28||g>.46&&b>r*1.7&&b>.32)m.color.copy(base)
   else if(style==='model')m.color.lerp(base,.58)
   else m.color.lerp(base,.12)
  }
  m.metalness=style==='model'?0:Math.min(metal,.15)
  m.roughness=style==='model'?.96:.73
 })
}
