import assert from 'node:assert/strict'
import {timeline} from './dist/motion.js'
let now=500,serial=0,events={},frames=new Map(),reduced=false
globalThis.performance={now:()=>now}
globalThis.requestAnimationFrame=fn=>{frames.set(++serial,fn);return serial}
globalThis.cancelAnimationFrame=id=>frames.delete(id)
globalThis.matchMedia=()=>({get matches(){return reduced}})
globalThis.document={addEventListener:(name,fn)=>events[name]=fn,hidden:false}
function frame(dt){
 now+=dt
 const active=frames;frames=new Map()
 active.forEach(fn=>fn(now))
}
const range={style:{getPropertyValue(){return ''},setProperty(){}},getAttribute(){},setAttribute(){}}
const button={setAttribute(){},querySelector(){return this}}
const el={input:range,button,output:{},'.rate':{setAttribute(){}}}
const root={querySelector:s=>el[s],dataset:{},getClientRects:()=>[1]}
let busy
const m=timeline(root,{label:'Studio',from:'Back',to:'Forward',duration:2000,apply:(f,b)=>{busy=b}})
for(const [name,rate] of [['1×',1],['2×',2],['0.5×',.5],['0.25×',.25]]){
 m.set(0);assert.equal(name,el['.rate'].textContent)
 m.run()
 for(const delta of [225,75,700])frame(delta/rate)
 assert(Math.abs(m.value-.5)<1e-8)
 frame(1000/rate);assert.equal(m.value,1);assert.equal(busy,false)
 m.run();frame(2000/rate);assert.equal(m.value,0);assert(!frames.size)
 el['.rate'].onclick()
}
m.run();frame(1000);events['atlas-reverse']();frame(1000);assert.equal(m.value,0)
m.set(0);m.run();frame(250);el['.rate'].onclick();frame(875);assert.equal(m.value,1)
root.dataset.physical='true';root.dataset.duration='500';m.set(0);m.run()
frame(500);assert.equal(m.value,.25);frame(500);assert.equal(m.value,.5)
button.onclick();frame(1000);assert.equal(m.value,.5);assert(!busy)
button.onclick();frame(1000);assert.equal(m.value,1);assert(!busy)
reduced=true;m.set(0);m.run(1,true);assert.equal(m.value,1);assert(!frames.size)
reduced=false;m.run(-1);frame(100);document.hidden=true;events.visibilitychange();assert(!busy);assert(!frames.size)
console.log('Playback duration, variable frame gaps, all rates, reverse, physical time, pause, hidden page and reduced motion passed.')
