// Vor und nach dem Umbau ausführbar. Optional wird ein Originalbaum angegeben.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../',import.meta.url)
const {newGame}=await import(new URL('mission.js',src))
const {current,updateWeapons,pickup,select,zoom}=await import(new URL('weapons.js',src))
const {restore}=await import(new URL('save.js',src))
const {restore:laden}=await import('../save.js')
const dt=1/120
for(const op of [null,'depot','hotel','zug','tower']){
 const s=newGame(false,op),w=s.w,events=[]
 s.t=2
 function lauf(n,i={}){
  for(let j=0;j<n;j++){s.t+=dt;updateWeapons(s,i,dt,q=>events.push(q))}
 }
 lauf(50,{aim:true})
 assert(zoom(w)>1)
 lauf(1,{pressed:true,fire:true});lauf(146)
 const g=current(w),mag=g.mag,n=mag+g.reserve
 assert.equal(events.filter(q=>q.type==='shot').length,1)
 lauf(1,{reload:true});lauf(22)
 assert(w.reload&&g.mag===mag)
 const raw=JSON.stringify(s),a=restore(raw,op),b=laden(raw,op)
 assert(a&&b&&b.w.reload&&b.w.slot===s.w.slot&&b.armory===s.armory)
 assert.equal(current(b.w).mag+current(b.w).reserve,n)
 lauf(400);assert.equal(g.mag+g.reserve,n)
 if(op){
  select(w,0,s.t);assert.equal(current(w).id,'pistol')
  const neu=laden(JSON.stringify(s),op)
  assert.deepEqual(neu.w.slots.map(q=>q?.id),s.w.slots.map(q=>q?.id))
  assert.equal(neu.w.slot,0)
  assert(laden(JSON.stringify(neu),op))
 }else if('dual' in w&&!s.waffenstand){
  w.slots[0].alt=true;s.items.dual=pickup(w,s.items.dual,s.t)
  assert.equal(current(w).id,'dual')
  current(w).left=0
  for(const id of ['dual','pistol']){
   select(w,id,s.t);lauf(96)
   const copy=laden(JSON.stringify(s))
   assert(copy&&current(copy.w).left===0)
   if(copy.waffenstand){
    assert.equal(current(copy.w).id,'pistol')
    assert.equal(current(copy.w).akimbo,id==='dual')
    assert(current(copy.w).leftLoaded&&current(copy.w).silencer)
   }else assert.equal(current(copy.w).id,id)
  }
 }
 console.log(op||'Druckhaus',w.slots.map(g=>g?.id),events.filter(e=>e.type==='shot').length,'Schuss, Magazin und Wiederaufnahme geprüft')
}
