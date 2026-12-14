import {strict as assert} from 'node:assert'
import {initial,presets,budget,rate,partFit,rooms,printers} from './dist/data.js'
import {layout} from './dist/factory.js'
import {cradleSTL} from './dist/geometry.js'
import {stl} from './dist/fridge/parts.js'
import {seed,solve} from './dist/fridge/plan.js'
import {sampleSize} from './dist/fit.js'
import {Vector3} from './dist/lib/three.module.min.js'
function checkSolid(d,title){
 let n=d.getUint32(80,true),edges=new Map(),vol=0,bounds=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],bad=0
 assert.equal(d.byteLength,84+50*n)
 for(let k=0;k<n;k++){
  let v=[0,1,2].map(i=>new Vector3(...[0,1,2].map(j=>{
   let a=d.getFloat32(96+50*k+i*12+4*j,true)
   assert(Number.isFinite(a))
   bounds[j]=Math.min(bounds[j],a);max[j]=Math.max(max[j],a);return a
  })))
  for(let i=0;i<3;i++){
   const a=v[i].toArray().map(n=>Math.round(n*10000)).join('/'),b=v[(i+1)%3].toArray().map(n=>Math.round(n*10000)).join('/')
   let str=a<b?a+' '+b:b+' '+a, pair=edges.get(str)||[0,0];pair[a<b?0:1]++;edges.set(str,pair)
  }
  if(v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).lengthSq()<1e-12)bad++
  vol+=v[0].dot(v[1].cross(v[2]))/6
 }
 console.log(title,{facets:n,vol:Math.round(vol),bad,dimensions:max.map((x,i)=>+(x-bounds[i]).toFixed(2))})
 assert.equal(bad,0);assert(vol>0)
 for(let pair of edges.values())assert.deepEqual(pair,[1,1])
}
for(let diameter of [15,40,100])for(let slice of [true,false])checkSolid(cradleSTL({...initial,diam:diameter},slice),'Hose '+diameter)
for(let k of ['ring','collar','foot'])checkSolid(stl(seed,k),k)
for(let [c,amount] of [[100,73000],[150,108500],[200,134500]]){
 let b=budget({...initial,cap:c,...presets[c]});assert.equal(b.total,amount);assert.equal(b.left,c*1000-amount)
}
let combos=0
for(let room of [240,320,480])for(let large of Object.keys(printers))for(let turn of [false,true])for(let mill of [false,true]){
 if(room<480&&large==='meter'||room===240&&turn)continue
 let p={...initial,room,large,turn,mill},cells=layout(p)
 let rects=cells.map(({x,z,w,d,rot,id})=>({x,z,w:rot?d:w,d:rot?w:d,id}))
 for(let a of rects){
  assert(Math.abs(a.x)+a.w/2<=rooms[room][0]/2)
  assert(Math.abs(a.z)+a.d/2<=rooms[room][1]/2)
  for(let b of rects)if(a!==b)assert(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.z-b.z)>=(a.d+b.d)/2,[room,large,turn,mill,a.id,b.id].join('/'))
 }
 combos++
}
console.log('Checked '+combos+' configurations for body collisions and boundaries, excluding access and service.')
assert.deepEqual(partFit([540,310,180]).map(m=>Boolean(m.rot)),[false,true,true,true])
assert.deepEqual(partFit([1100,20,60]).map(m=>Boolean(m.rot)),[false,false,false,false])
assert.deepEqual(partFit([330,290,290])[0].rot,[290,290,330])
assert.equal(rate(initial).units,38);assert.equal(rate({...initial,qty:1}).units,35)
assert.equal(solve(seed,'keep').issues.length,0);assert.deepEqual(sampleSize({...initial,sample:'collar'}),[106,106,20])
console.log('Budget, capacity, fit and default refrigerator checks passed.')
