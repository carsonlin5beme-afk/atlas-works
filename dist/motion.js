import {pref,remember} from './preferences.js'
// One reversible playhead drives transforms in model space. The original
// geometry stays intact so ray picking, dimensions and shadows follow the parts.
export function timeline(root,{label,from,to,apply,duration=2300}){
 const icon={forward:'M7 5v14l11-7z',back:'M17 5v14L6 12z',pause:'M8 5v14M16 5v14'}
 root.innerHTML='<button type="button" class="motion-play"><svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path/></svg></button><label><span>'+label+'</span><input type="range" min="0" max="1000" step="1" aria-label="'+label+'"></label><output></output><button type="button" class="rate" title="Change playback speed"></button>'
 const range=root.querySelector('input'),play=root.querySelector('button'),out=root.querySelector('output')
 let value=0,dir=1,frame=0,dragging=false,playing=false,then=0,origin=0,elapsed=0,remaining=1
 const speeds=['1','2','0.5','0.25'],rate=root.querySelector('.rate')
 let speed=+pref('rate',speeds),slow=+pref('studyRate',['0.25','0.5','1','2'])
 const rateNow=()=>root.dataset.physical==='true'?slow:speed
 function showRate(){const text=rateNow()+'×'
  if(rate.textContent!==text){rate.textContent=text;rate.setAttribute('aria-label','Playback speed '+text+'. Change speed')}}
 rate.onclick=()=>{
  if(playing)advance(performance.now())
  const v=+speeds[(speeds.indexOf(String(rateNow()))+1)%speeds.length]
  if(root.dataset.physical==='true'){slow=v;remember('studyRate',v)}
  else{speed=v;remember('rate',v)}
  showRate()
 }
 showRate()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function sync(){
   showRate()
   const percent=Math.round(value*100)
   const clock=root.dataset.clock==='true',clockTime=String(Math.min(23,Math.floor(value*24))).padStart(2,'0')+':00'
   const position=Math.round(value*1000)
   if(+range.value!==position)range.value=position
   const pct=percent+'%'
   if(range.style.getPropertyValue('--progress')!==pct)range.style.setProperty('--progress',pct)
   const physical=root.dataset.physical==='true'
   const visible=physical?(value*Number(root.dataset.duration)/1000).toFixed(2)+'s':clock?clockTime:pct
   if(out.textContent!==visible)out.textContent=visible
   const text=physical?visible:clock?clockTime:value===0?(root.dataset.from||from):value===1?(root.dataset.to||to):percent+' percent'
   if(range.getAttribute('aria-valuetext')!==text)range.setAttribute('aria-valuetext',text)
   const label=playing?'Pause motion':dir>0?root.dataset.to||to:root.dataset.from||from
   if(play.title!==label){
    play.title=label;play.setAttribute('aria-label',label)
    play.querySelector('path').setAttribute('d',playing?icon.pause:dir>0?icon.forward:icon.back)
   }
 }
 function update(f,emit=true){
   value=Math.max(0,Math.min(f,1))
   if(!playing&&value===0)dir=1
   if(!playing&&value===1)dir=-1
   sync()
   if(emit)apply(value,playing||dragging)
 }
 function stop(){playing=false;cancelAnimationFrame(frame);frame=0;sync()}
 // The physical study and energy clock advance in linear time. Demonstrations
 // ramp over the first and last 12% while retaining their scheduled duration.
 function advance(t){
   elapsed+=Math.max(0,t-then)*rateNow()
   then=Math.max(then,t)
   const total=(+root.dataset.duration||duration)*remaining
   const x=total>0?Math.min(1,elapsed/total):1
   const a=.12,linear=root.dataset.physical==='true'||root.dataset.clock==='true'
   const u=linear?x:x<a?x*x/(2*a*(1-a)):x>1-a?1-(1-x)**2/(2*a*(1-a)):(x-a/2)/(1-a)
   if(x>=1){const end=dir>0?1:0;stop();update(end);return}
   update(origin+dir*remaining*u)
 }
 function tick(t){
   if(!playing)return
   advance(t)
   if(playing)frame=requestAnimationFrame(tick)
 }
 function run(direction=dir,auto=false){
   stop();dir=direction
   origin=value;remaining=direction>0?1-value:value
   if(!remaining||auto&&reduced.matches){update(direction>0?1:0);return}
   then=performance.now();elapsed=0;playing=true;sync();frame=requestAnimationFrame(tick)
 }
 function set(f,emit=true){stop();update(f,emit)}
 play.onclick=()=>{if(playing){stop();update(value)}else run()}
 range.oninput=()=>{dragging=true;const f=+range.value/1000;dir=f>value?1:-1;set(f)}
 range.onchange=()=>{dragging=false;set(+range.value/1000)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();update(value)}})
 document.addEventListener('keydown',e=>{
   if(root.hidden||!root.getClientRects().length||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,button,a,[contenteditable]'))return
   if(e.code==='Space'){e.preventDefault();play.click()}
   if(e.key.toLowerCase()==='r'){e.preventDefault();run(value===0?1:value===1?-1:-dir)}
 })
 document.addEventListener('atlas-reverse',()=>{if(!root.hidden&&root.getClientRects().length)run(value===0?1:value===1?-1:-dir)})
 sync()
 return {sync,get value(){return value},set,run,stop}
}

