import {pref,remember} from './preferences.js'
const styles=['studio','blueprint','model'],names=['Studio','Blueprint','Maquette']
const preview=new URLSearchParams(location.search).get('look')
let style=styles.includes(preview)?preview:pref('style',styles)
const audioAPI=window.AudioContext||window.webkitAudioContext
const canVibrate=typeof navigator.vibrate==='function'
let sound=!!audioAPI&&pref('sound',['off','on'])==='on',pulse=canVibrate&&pref('pulse',['off','on'])==='on'
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let context,last=0
const tones={select:[765,.055,.033],place:[311,.13,.065],remove:[196,.11,.052],reject:[120,.12,.047],snap:[1046,.085,.034],rest:[180,.16,.065]}
export function cue(kind='select'){
 if(document.hidden)return
 if(kind==='select'&&performance.now()-last<55)return
 last=performance.now()
 if(pulse)try{navigator.vibrate(kind==='reject'?[12,35,12]:kind==='place'?16:8)}catch{}
 if(!sound)return
 try{
  context??=new audioAPI()
  if(context.state==='suspended')context.resume().catch(()=>{})
  const [pitch,duration,level]=tones[kind]||tones.select
  function note(freq,volume,time,length){
   const o=context.createOscillator(),g=context.createGain()
   o.type='sine';o.frequency.setValueAtTime(freq,time)
   o.frequency.exponentialRampToValueAtTime(freq*.71,time+length)
   g.gain.setValueAtTime(.00001,time);g.gain.exponentialRampToValueAtTime(volume,time+.003)
   g.gain.exponentialRampToValueAtTime(.00001,time+length)
   o.connect(g);g.connect(context.destination)
   o.onended=()=>{o.disconnect();g.disconnect()}
   o.start(time);o.stop(time+length+.004)
  }
  note(pitch,level,context.currentTime,duration)
  if(['snap','place','reject','rest'].includes(kind))note(pitch*(kind==='reject'?1:1.51),level*.48,context.currentTime+.032,duration*.72)
 }catch{sound=false}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 if(!b||b.disabled||b.closest('#viewDeck')||/^(tile:|undo|redo|cols:|rows:|release)/.test(b.dataset.do||''))return
 cue()
},true)
document.addEventListener('visibilitychange',()=>{
 if(context&&document.hidden)context.suspend().catch(()=>{})
})
const svg=(p,w=19)=>'<svg aria-hidden="true" fill="none" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'
const aperture=svg('<circle cx="12" cy="12" r="10"/><path d="m14.4 8 5.1 8.8M9.6 8h11.5M7.3 12l5.8-9.9M9.6 16 3.8 6.2M14.4 16H2.9M16.7 12l-5.8 9.9"/>')
const sample=i=>{
 const [bg,far,side,top,accent]=[['#e8edf1','#596a77','#91a4b4','#fff','#ff622c'],['#0a294b','#186797','#318ec4','#c2f1ff','#75f2fc'],['#eedfc7','#74503a','#bf895e','#fff2ce','#376451']][i]
 function block(x,y,s,a,b,c){
  return '<g transform="translate('+x+' '+y+') scale('+s+')"><path fill="'+a+'" d="M0 0 16 8V25L0 17Z"/><path fill="'+b+'" d="M16 8 32 0V17L16 25Z"/><path fill="'+c+'" d="M0 0 16 -8 32 0 16 8Z"/></g>'
 }
 return '<svg aria-hidden="true" viewBox="0 0 100 64" width="100%" style="background:'+bg+'"><g opacity=".25" stroke="'+side+'" stroke-width=".6">'+Array.from({length:18},(_,k)=>'<path d="M0 '+(k*6-45)+'l100 50M0 '+(k*6+5)+'l100 -50"/>').join('')+'</g>'+block(37,15,.87,side,far,top)+block(21,26,.95,side,far,top)+block(50,28,.89,side,far,top)+block(38,37,.78,accent,far,accent)+'</svg>'
}
export function setupDeck({apply,camera,rotate,bookmark,fridge=false}){
 const holder=document.querySelector(fridge?'.headend':'.utilities')
 const open=document.createElement('button'),deck=document.createElement('div')
 open.id='viewButton';open.title='Studio controls · Styles, camera and feedback'
 open.setAttribute('aria-label','Studio controls');open.setAttribute('aria-expanded','false')
 open.setAttribute('aria-controls','viewDeck')
 open.innerHTML=aperture+'<span>Studio</span>'+svg('<path d="m6 9 6 6 6-6"/>',14)
 if(fridge)holder.querySelector('#project').before(open);else holder.prepend(open)
 deck.id='viewDeck';deck.hidden=true;deck.role='region';deck.setAttribute('aria-label','Studio controls')
 const go=(op,title,more='')=>'<button data-viewer="'+op+'" '+more+'>'+title+'</button>'
 const section=(title,more='')=>'<div class="deck-label">'+title+more+'</div>'
 const feedback=(id,title,available)=>go(id,title+'<i></i>',available?'':'disabled title="Unavailable in this browser"')
 deck.innerHTML='<div class="deck-top"><b>Studio controls</b>'+go('close',svg('<path d="m6 6 12 12M18 6 6 18"/>'),'aria-label="Close studio controls"')+'</div>'+
 section('Art direction',go('compare','Hold for original','aria-label="Hold to compare with Studio"'))+
 '<div class="looks">'+styles.map((v,i)=>go(v,sample(i)+names[i])).join('')+'</div>'+
 (camera?'<div id="angles">'+section('Camera')+'<div class="views-grid">'+['3/4','Front','Side','Top'].map((x,i)=>go('angle'+i,x)).join('')+'</div>'+
 '<div class="deck-actions">'+go('orbit','Orbit','aria-pressed="false"')+go('mark','Save angle')+go('recall','Recall','disabled')+'</div><div id="markNote"></div></div>':'')+
 '<div id="reverseRow">'+section('Motion',go('reverse','Reverse playback'))+'</div>'+
 section('Feedback')+'<div class="deck-switch">'+feedback('sound','Sound',!!audioAPI)+feedback('haptic','Haptics',canVibrate)+'</div>'+
 '<p id="deckNote" role="status"></p><div class="deck-end"><span>Press C to change style</span><a href="'+(fridge?'../':'')+'update.html">What’s new</a></div>'
 document.body.append(deck)
 const button=id=>deck.querySelector('[data-viewer="'+id+'"]')
 const note=deck.querySelector('#deckNote'),markNote=deck.querySelector('#markNote')
 const frozen=()=>!!document.querySelector('dialog[open]')
 const msg=canVibrate?'Feedback follows your device settings.':'This browser doesn’t offer vibration.'
 function status(t=''){note.textContent=t||msg}
 function flag(id,on){button(id).setAttribute('aria-pressed',String(on))}
 function write(k,v){if(!remember(k,v))status('Changes last only for this visit.')}
 function showLook(s){
  document.documentElement.dataset.look=s
  styles.forEach(v=>flag(v,v===s))
  button('compare').disabled=s==='studio'&&style==='studio'
  open.querySelector('span').textContent=names[styles.indexOf(style)]
  apply(s)
 }
 function choose(s){
  style=s;showLook(s);write('style',s)
  if(preview){const u=new URL(location.href);u.searchParams.delete('look');window.history.replaceState(null,'',u)}
 }
 function sync(){
  flag('sound',sound);flag('haptic',pulse)
  const timeline=document.querySelector('.motion')
  deck.querySelector('#reverseRow').hidden=!timeline||timeline.hidden||!timeline.getClientRects().length
 }
 const close=()=>{deck.hidden=true;open.setAttribute('aria-expanded','false');restore()}
 open.onclick=()=>{
  if(!deck.hidden)return close()
  deck.hidden=false;open.setAttribute('aria-expanded','true');status();sync()
  if(innerWidth>800)deck.style.setProperty('--deck-y',Math.max(8,open.getBoundingClientRect().bottom+12)+'px')
 }
 function execute(op){
  status()
  if(op==='compare')return
  if(styles.includes(op))choose(op)
  if(op==='close'){close();open.focus()}
  if(op==='sound'){sound=!sound;write('sound',sound?'on':'off')}
  if(op==='haptic'){pulse=!pulse;write('pulse',pulse?'on':'off')}
  if(op.startsWith('angle'))camera(+op.at(-1))
  if(op==='mark'){bookmark(false);button('recall').disabled=false;markNote.textContent='Angle saved for this scene.'}
  if(op==='recall')bookmark(true)
  if(op==='orbit')rotate()
  if(op==='reverse')document.dispatchEvent(new Event('atlas-reverse'))
  if(op!=='haptic'||pulse)cue(op==='mark'?'snap':'select')
  sync()
 }
 deck.onclick=e=>{const b=e.target.closest('[data-viewer]');if(b&&!b.disabled)execute(b.dataset.viewer)}
 let comparing=false
 function restore(){if(comparing){comparing=false;showLook(style)}}
 const compare=button('compare')
 compare.onpointerdown=e=>{if(!compare.disabled){compare.setPointerCapture(e.pointerId);comparing=true;showLook('studio')}}
 compare.onpointerup=compare.onpointercancel=compare.onlostpointercapture=compare.onblur=restore
 compare.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();comparing=true;showLook('studio')}}
 compare.onkeyup=restore
 window.addEventListener('blur',restore)
 document.addEventListener('pointerdown',e=>{if(!deck.hidden&&!deck.contains(e.target)&&!open.contains(e.target))close()},true)
 document.addEventListener('focusin',e=>{if(!deck.hidden&&!deck.contains(e.target)&&!open.contains(e.target))close()})
 open.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&!deck.hidden){e.preventDefault();button('close').focus()}})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!deck.hidden){e.stopImmediatePropagation();close();open.focus();return}
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea,[contenteditable]')||frozen())return
  if(e.key.toLowerCase()==='c'){choose(styles[(styles.indexOf(style)+1)%3]);cue()}
 },true)
 sync();status();showLook(style)
 return {
  style:()=>style,
  orbit:on=>{if(rotate)flag('orbit',on)},
  scene:(flat,keep)=>{
   if(!camera)return
   deck.querySelector('#angles').hidden=flat
   if(!keep){button('recall').disabled=true;markNote.textContent=''}
   button('orbit').disabled=reduce.matches
   button('orbit').title=reduce.matches?'Orbit is paused by Reduce Motion':'Rotate the scene continuously'
  }
 }
}
