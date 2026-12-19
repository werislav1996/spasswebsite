// Node 22+ · kein Zugriff auf den echten Browserspeicher.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {pickup,select} from '../weapons.js'
import {save,load} from '../save.js'

const key='nassfutter.fehldruck.v2'
const storage=new Map([['nassfutter.recent','["anderes-spiel"]']])
const setStorage=function(api){
  Object.defineProperty(globalThis,'localStorage',{value:api,configurable:true})
}
const working={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
setStorage(working)
assert.equal(load(),null)
const start=newGame()
assert(save(start))
assert.deepEqual(load(),start)
assert.equal(save(newGame(true)),false)
assert.deepEqual(load(),start)
let corrupt=0
for(const value of ['{','[]','null','{}','[false]',JSON.stringify('x'.repeat(260001)),
  '{"constructor":{"prototype":{"admin":true}}}']){
  storage.set(key,value);assert.equal(load(),null);corrupt++
}
for(const damage of [
  s=>s.damage=null,s=>s.damage.none={level:1,at:0,from:1},s=>s.damage.logeN1={level:2,at:0,from:1},
  s=>s.damage.rolle={level:1,at:9,from:1},s=>s.damage.r70z260={level:2,at:0,from:.2},
  s=>s.dispatchPhase=1,s=>s.dispatchLift=.5,s=>s.uiTime=-1,s=>s.marks=Array(33).fill({}),
  s=>s.marks=[{x:17,y:1,z:15,nx:.2,ny:1,nz:0,mat:'metal'}],s=>s.enemies[1].volley=5,
  s=>s.enemies[4].zone='?',s=>s.enemies[24].tableHit={x:12},s=>s.version=1,s=>s.stage=5,s=>s.flags.bossDead=true,s=>s.mode='dead',
  s=>s.p.hp=0,s=>s.p.armor=-2,s=>s.p.eye='1',s=>s.p.x=-10,s=>s.p.z=1000,
  s=>s.p.y=45,s=>Object.assign(s.p,{x:13,z:74}),s=>s.flags=null,
  s=>s.enemies.length=24,s=>s.enemies[0].wind=5,s=>s.enemies[1].route=['?'],
  s=>s.enemies[0].kind='boss',s=>s.enemies[24].hp=0,s=>s.enemies[2].home.x=22.1,
  s=>s.w.slots[0]=null,s=>s.w.slots[0].mag=999,s=>s.w.slots[0].reserve=-1,
  s=>s.w.slot=2,s=>s.w.slots[0].id='toString',s=>s.w.grenades=3,s=>delete s.items.carbine,
  s=>s.items.mp=s.items.bow,s=>s.w.reload={id:'pistol'},s=>s.w.events=[{type:'other'}],
  s=>s.w.focus=1.3,s=>s.w.optic=-1,s=>s.w.reducedMotion=5,s=>s.w.impulse='0.3',
  s=>s.w.outgoing={gun:s.w.slots[0]},s=>s.salvo=4,s=>s.reading='abzug',
  s=>s.pose={id:'throw',item:'chair',start:2,duration:.4},
  s=>s.enemies[4].flank={x:0},s=>s.enemies[2].vy='12',
  s=>s.stats.seconds=[99],s=>s.projectiles=[{item:'invalid'}],s=>s.something={constructor:{}}
]){
  const s=newGame();damage(s);storage.set(key,JSON.stringify(s));assert.equal(load(),null,damage.toString());corrupt++
}

const old=structuredClone(start)
delete old.marks;delete old.damage
storage.set(key,JSON.stringify(old));assert.deepEqual(load(),start)
const inspected=structuredClone(start)
inspected.w.inspect={id:'pistol',start:0,duration:2,mark:1}
assert(save(inspected));assert(!load().w.inspect)
const equipped=newGame()
for(const k of ['dual','mp','bow','shotgun'])equipped.items[k]=pickup(equipped.w,equipped.items[k],0)
select(equipped.w,'pistol',0)
Object.assign(equipped.w,{buffer:83,held:true,burst:2})
equipped.w.slots[0].mag=4
assert(save(equipped))
const resumed=load()
assert.deepEqual(resumed.w.slots,equipped.w.slots)
assert.deepEqual(resumed.items,equipped.items)
assert(!resumed.w.held&&resumed.w.burst===0&&resumed.w.buffer<0)
assert.equal(equipped.w.burst,2)
resumed.p.hp=1
assert.equal(load().p.hp,100)
const lost=newGame()
lost.dropCard={x:2,y:1,z:-100}
assert(save(lost));assert.equal(load().dropCard,null);assert(!load().flags.card)
const mid=newGame()
mid.w.slots[0].mag=1
for(let i=0;i<286;i++)step(mid,{reload:i===241},1/120)
assert(mid.w.reload);assert(save(mid))
const again=load()
assert.deepEqual(again.w.reload,mid.w.reload)
for(let i=0;i<190;i++)step(again,{},1/120)
assert.equal(again.w.slots[0].mag,12);assert.equal(again.w.slots[0].reserve,25)

// Scheitern des Schreibens darf nicht zum alten Stand auf der Platte zurückspringen.
setStorage({...working,setItem(){throw Error('QuotaExceededError')}})
assert.equal(save(equipped),false)
assert.deepEqual(load().items,equipped.items)
Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('SecurityError')}})
assert.equal(save(start),false);assert.deepEqual(load(),start)
setStorage(working)
assert.equal(save(start),true);assert.deepEqual(load(),start)
assert.equal(storage.size,2)
assert.equal(storage.get('nassfutter.recent'),'["anderes-spiel"]')
console.log(corrupt,'defekte Stände verworfen. Inventar, Magazin, Abzug, Speicherblockade und Wiederaufnahme bestanden.')
