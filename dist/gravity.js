import {finishes,fall} from './lot.js'

const density=(p,i)=>i===p.finish?p.kg:finishes[i][2]
const decimal=(j,n=1)=>j.toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n})
export function study(p,height){
 const q=fall(height,1,p.kg)
 return '<h2>Which lands first?</h2><p class="sub">Release three 4 × 8 ft wall skins from rest. Each travels the same distance under gravity. Follow the energy as they fall.</p>'+
 '<h3 class="mt">Release height</h3><div class="optiongrid" style="--n:4">'+[1,2,4,8].map(ft=>'<button data-do="height:'+ft+'" aria-pressed="'+(height===ft)+'">'+ft+' ft</button>').join('')+'</div>'+
 '<div class="stats">'+['Time','Gap','Speed'].map((v,i)=>'<div><small>'+v+'</small><strong id="metric'+i+'"></strong></div>').join('')+'</div>'+
 '<div class="split"><h3>Energy per skin</h3><small id="phase"></small></div>'+
 '<div class="gravityKey"><span>Potential</span><span>Kinetic</span></div>'+
 finishes.map(([name,color],i)=>{
  const m=fall(height,0,density(p,i))
  return '<div class="measure"><div class="split"><span><i style="background:'+color+'"></i>'+name+' <small>'+decimal(m.mass)+' kg</small></span><b id="joule'+i+'"></b></div>'+
   '<div class="energy-track"><div id="bar'+i+'"></div></div></div>'
 }).join('')+
 '<div class="tip"><h4>Same time, different energies</h4><p class="sub">All three reach '+decimal(q.speed,2)+' m/s in '+decimal(q.duration,3)+' s. At that speed, twice the mass means twice the kinetic energy. The last frame shows the instant before contact.</p></div>'+
 '<details class="refs"><summary>Equations & assumptions</summary><p class="sub">Each skin covers 32 ft², or 2.973 m². Mass equals area times surface mass. The '+finishes[p.finish][0]+' value comes from Materials. Other values are examples.</p>'+
 '<p class="sub">'+finishes.map(([title],i)=>title+' '+decimal(density(p,i))+' kg/m²').join(' · ')+'</p>'+
 '<p class="sub">With g = 9.81 m/s², the gap is H − ½gt² and speed is gt. Potential energy is mass × g × gap. Kinetic energy is ½ × mass × speed². Playback speed only changes viewing time.</p>'+
 '<p class="sub">Ideal simulation only. It excludes air resistance, rotation, frames, supports, rebound and impact forces. Do not drop real panels.</p></details>'
}
export function readings(p,height,progress){
 const q=fall(height,progress,p.kg)
 const label=(id,t)=>{const x=document.getElementById(id);if(x&&x.textContent!==t)x.textContent=t}
 const hud=document.querySelector('#sceneTitle p')
 const text=height+' ft  ·  '+decimal(q.speed,2)+' m/s'
 if(hud&&hud.textContent!==text)hud.textContent=text
 label('metric0',decimal(q.time,3)+' s')
 label('metric1',decimal(q.height,2)+' m')
 label('metric2',decimal(q.speed,2)+' m/s')
 label('phase',progress===0?'At rest':progress===1?'Before contact':'In flight')
 const max=Math.max(...finishes.map((v,i)=>density(p,i)))
 for(let i=0;i<3;i++){
  const kg=density(p,i),m=fall(height,progress,kg),el=document.getElementById('bar'+i)
  if(!el)continue
  label('joule'+i,decimal(m.potential)+' / '+decimal(m.kinetic)+' J')
  el.style.width=(100*kg/max)+'%'
  el.style.setProperty('--ratio',(100*m.potential/m.initial)+'%')
 }
}
