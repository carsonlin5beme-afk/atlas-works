import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {defaults,totals,modelDay,load} from './dist/works-data.js'
import {initial,parsePlan,validate} from './dist/shop-data.js'
import {list,byId,add,readDraft,toggleItem,draft,capability,balance,planned,allowance,money,tasks,usd} from './dist/market-data.js'
import {revisions} from './dist/preferences.js'
import {fresh} from './dist/cart-plan.js'
const p=defaults(),s=initial(),empty=draft(p,25000),live=draft(p,s.budget,true)
assert.equal(list.length,18)
assert.equal(tasks.length,26)
assert.equal(new Set(list.map(a=>a.link)).size,list.length)
for(const a of list){
 assert.equal(new URL(a.link).protocol,'https:')
 assert(readFileSync('dist/'+a.photo).length>1000)
 assert(tasks.some(t=>t.needs.some(group=>group.includes(a.id))))
}
assert.equal(capability(empty).done,0)
assert.equal(balance(live,p).total,totals(p).total)
const basic=['router','saw','dust'].reduce(add,empty)
assert.equal(balance(basic,p).left,7000)
assert.equal(capability(basic).bars[0].pct,63)
const quoted={...basic,prices:{...basic.prices,welder:2125}}
const w=add(quoted,'welder')
assert.equal(balance(w,p).left,4875)
const weld=capability(w).states.find(t=>t.code==='weld0')
assert.equal(weld.diff,3800)
const first=weld.missing.reduce(add,w)
assert.equal(balance(first,p).left,1075)
assert.equal(capability(first).done,2)
assert.equal(capability(toggleItem(first,'fumes')).done,1)
const small=add(live,'big')
assert.equal(balance(small,p).left-balance(live,p).left,13000)
assert.equal(capability(small).done,capability(live).done-1)
assert.equal(balance(add(small,'meter'),p).left,balance(live,p).left)
assert.throws(()=>readDraft({...small,selected:[...small.selected,'meter']}))
assert.throws(()=>readDraft({...small,prices:{...small.prices,big:-1}}))
assert.throws(()=>readDraft({...small,selected:['constructor']}))
const edge={...basic,budget:10000,prices:{...basic.prices,router:6344.89,saw:1876.41,dust:1778.7}}
assert.equal(balance(edge,p).left,0)
assert.equal(money(balance(edge,p).left),'$0')
assert.equal(balance({...edge,prices:{...edge.prices,dust:1778.71}},p).left,-.01)
const extra=['welder','helmet','fumes','fixture'].reduce(add,live)
const updated=planned(extra,p)
assert.equal(totals(updated).total-totals(p).total,7300)
assert.equal(totals(updated).stages[2]-totals(p).stages[2],7300)
assert.deepEqual(modelDay(updated),modelDay(p))
assert.equal(balance(draft(updated,120000,true),updated).left,120000-totals(updated).total)
assert.equal(load(updated,'router')[0],load(p,'router')[0])
let seed=71,checks=0
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<300;i++){
 const d=list.filter(()=>rand()<.49).map(a=>a.id).reduce(add,draft(p,Math.round(rand()*200000)))
 for(const k of d.selected)d.prices[k]=usd(rand()*18000)
 d.full=rand()>.5
 const base=balance(d,p),q=base.config
 assert.equal(base.full,usd(base.equipment+base.reserved))
 assert.equal(usd(base.left+base.total),d.budget)
 assert.equal(base.full,totals(q).total)
 const cart={...fresh(),width:616,count:7}
 assert.deepEqual(parsePlan(JSON.stringify({atlas:4,p:q,s:{...s,cart}})),{s:validate({...s,cart}),p:q})
 const stage=capability(d)
 for(const task of stage.states){
  const after=task.missing.reduce(add,d)
  assert(capability(after).states.find(x=>x.code===task.code).complete)
  assert.equal(usd(balance(after,p).equipment-base.equipment),task.diff)
  checks++
 }
}
const mem=new Map()
globalThis.localStorage={setItem:(k,v)=>mem.set(k,v),getItem:k=>mem.get(k)??null,removeItem:k=>mem.delete(k)}
const before=revisions('shop','machine')
localStorage.setItem('shop',JSON.stringify({cart:{width:616}}))
assert.throws(()=>before.write([['machine',p],['shop',s]]),/stale/)
assert.equal(mem.has('machine'),false)
assert.equal(JSON.parse(mem.get('shop')).cart.width,616)
const safe=revisions('shop','machine')
safe.write([['shop',s],['machine',updated]])
assert(!safe.stale())
console.log('18 linked listings, 26 projects, '+checks+' project plans, exact budgets, machine swaps, storage and imports passed.')

