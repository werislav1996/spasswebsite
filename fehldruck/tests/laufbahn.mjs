// Zusätzliche Durchgänge, getrennte Datensätze und der echte Takt des Stands.
import assert from 'node:assert/strict'
import {newGame,focus,step} from '../mission.js'
import {book,drills,prepareTrial,trialHit,finishTrial,grade,recordEvent,flushBook,mastered,tests,unlock,gear,fileRun,countTime} from '../bilanz.js'
import {fresh,newPlus,resumePlus,checkpoint,priorWatch,swapWatch,prefer,preferred,score,kit,setKit} from '../progress.js'
import {makeGun,current,cartridge,supplies,weaponSpec,maxReserve,launcher} from '../weapons.js'
import {restore,save,load} from '../save.js'
import {receipt,additions,rounds} from '../beute.js'
import {eyes,face,dist} from '../space.js'
import {injure} from '../combat.js'
const memory=new Map(),dt=1/120,noop=()=>{}
const api={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}
Object.defineProperty(globalThis,'localStorage',{value:api,configurable:true})
assert.equal(newPlus(),null)
{
 const s=fresh()
 assert(save(s))
 const old=memory.get('nassfutter.fehldruck.v2')
 const a=receipt([],3,'pistol',4,'Korrex'),b=receipt(a,3.01,'pistol',4,'Korrex')
 assert.equal(b.length,1);assert.equal(b[0].amount,8)
 assert.equal(receipt(b,3.27,'mp',8,'MP').length,2)
 assert.equal(receipt(b,6,'mp',1,'MP').length,1)
 for(const id of Object.keys(tests)){
  const g=makeGun(id)
  if(launcher(id)){
   g.reserve=0;supplies({slots:[g]});assert.equal(g.reserve,0)
   g.reserve=maxReserve(id)
  }else{
   supplies({slots:[g]});assert.equal(g.reserve,maxReserve(id))
  }
  assert.equal(rounds({slots:[g]},g),0)
 }
 s.w.slots[1]=makeGun('lever');s.w.slots[2]=makeGun('rifle')
 s.t=208;s.mode='ending';s.flags.bossDead=s.flags.started=true
 assert.match(score(s),/Stempel/)
 assert.match(fileRun(s),/Rang S/);fileRun(s)
 assert.equal(book.totals.clears,1)
 const again=structuredClone(s)
 assert.match(fileRun(again),/Bereits gewertet/)
 assert.equal(book.totals.clears,1)
 const afterReload=await import('../bilanz.js?durchgang')
 assert.match(afterReload.fileRun(again),/Bereits gewertet/)
 assert.equal(afterReload.book.totals.clears,1)
 const q=newPlus()
 assert.deepEqual(q.startGuns,['lever','rifle'])
 assert(checkpoint(q));assert.equal(resumePlus().w.slots[2].id,'rifle')
 assert.equal(memory.get('nassfutter.fehldruck.v2'),old)
 setKit('bar','nail',true)
 const alt=newPlus();assert.deepEqual(alt.startGuns,['bar','nail']);assert(alt.w.slots[0].silencer)
 assert.equal(kit().primary,'bar')
 for(const [count,rank] of [[0,'S'],[1,'A'],[2,'B'],[3,'C'],[4,'D']]){
  alt.retries=count;assert.equal(grade(alt).rank,rank)
 }
 const rush=gear(fresh())
 rush.rules=['still','tempo'];rush.stats.alarms=1;rush.t=400
 assert(grade(rush).jobs.every(q=>!q.pass))
}
{
 const s=fresh()
 s.armory=4;s.t=10;for(const id of additions)delete s.items[id]
 const e=s.enemies[1]
 Object.assign(e,{x:17,z:62,yaw:Math.PI})
 injure(s,e,222,eyes(e),'pistol',noop)
 assert(e.disarmed)
 const original=JSON.stringify(s)
 assert(restore(original));assert(save(s))
 const next=swapWatch(s)
 assert(next&&next.armory===5&&next.enemies[1].legacyDrop)
 assert.equal(JSON.stringify(s),original)
 assert.deepEqual(priorWatch(next).w.slots,s.w.slots)
 assert(next.items.bar)
 assert.deepEqual(swapWatch(next).items,s.items)
 assert.equal(load().armory,4)
 const denied=api.setItem
 api.setItem=()=>{throw Error('Gesperrt')}
 assert.equal(swapWatch(s),null)
 api.setItem=denied
 assert.equal(load().armory,4)
}
{
 const s=fresh()
 s.t=10;s.flags.shot=true;s.flags.call=true;s.vanAt=0
 Object.assign(s.p,{x:17,z:63,yaw:0,pitch:0})
 const defs=[['mp',2],['compact',1]]
 for(const [id,i] of defs){
  const e=s.enemies[i]
  e.drop={x:17+i*.12,y:.12,z:62,gun:makeGun(id)}
  e.disarmed=true;e.disarmedAt=2
 }
 const first=focus(s);assert(first.count===2)
 step(s,{cycleFocus:true,autoAmmo:false},dt)
 const next=focus(s);assert.notEqual(first.extra,next.extra)
 for(let n=0;n<20;n++)step(s,{autoAmmo:false},dt)
 assert.equal(focus(s).extra,next.extra)
 const id=s.enemies[next.extra].drop.gun.id
 step(s,{use:true},dt);assert.equal(current(s.w).id,id)
}
{
 const s=fresh()
 prefer('normal','prisma');assert.equal(preferred().variant,null)
 for(const id of ['prisma','kurier']){
  book.found[id]=true;prefer('normal',id);assert.equal(preferred().variant,id)
  const w=fresh().w,g=makeGun(id==='prisma'?'rifle':'mp')
  assert(weaponSpec(w,g).name.includes(id==='prisma'?'Prisma':'HK UMP45 SD'))
  if(id==='prisma')assert.equal(cartridge(w,g),'hard')
 }
 for(const [id,[field,goal]] of Object.entries(tests)){
  assert(!mastered(book,id))
  for(let n=0;n<goal;n++){
   if(field==='paar')for(const hand of ['L','R'])recordEvent(s,{type:'kill',id,akimbo:true,hand})
   else recordEvent(s,{type:['hits','ruhig'].includes(field)?'blood':'kill',ruhig:field==='ruhig',head:field==='heads',id})
  }
  assert(mastered(book,id))
 }
 book.chosen=['spar','visier','ohne','veteran'];book.load='soft'
 const x=fresh();assert.equal(x.w.slots[0].reserve,12);assert.equal(x.w.load,'soft')
 assert(unlock(book)>=15);assert(restore(JSON.stringify(x)))
 const bad=structuredClone(x);bad.rules=['falsch'];assert.equal(restore(JSON.stringify(bad)),null)
 for(let i=0;i<120;i++)countTime(x)
 assert(flushBook())
 const fromDisk=await import('../bilanz.js?neu')
 assert.equal(fromDisk.book.totals.ticks,120)
 assert.deepEqual(fromDisk.book.chosen,book.chosen);assert.equal(fromDisk.masters(fromDisk.book).length,Object.keys(tests).length)
 book.chosen=[];book.load='normal';prefer('normal',null)
}
for(const id of Object.keys(drills)){
 const s=prepareTrial(fresh(null,true),id),d=s.drill
 for(let n=0;n<5000&&!d.done;n++){
  const target=id==='folge'?s.enemies[d.target]:s.enemies.slice(0,3).find(e=>e.hp>0)
  const i={aim:true}
  if(target?.hp>0){
   s.p.yaw=face(s.p,target);s.p.pitch=Math.atan2(target.y+1.61-eyes(s.p).y,dist(s.p,target))
   if(s.t>2.05&&s.t>current(s.w).fireAt+.024)i.pressed=i.fire=true
  }
  if(!current(s.w).mag)i.reload=true
  step(s,i,dt,e=>trialHit(s,e))
  finishTrial(s)
 }
 console.log(id,d.hits,'in',d.ms,'ms',s.stats.shots,'Schüsse')
 assert(d.done&&d.hits===drills[id][2]);assert(book.best[id].hits===d.hits)
 assert(!finishTrial(s))
 const fail=prepareTrial(fresh(null,true),id);fail.t=fail.drill.until
 assert(finishTrial(fail));assert.equal(book.best[id].hits,d.hits)
}
console.log('Aufnahme und Wechsel, Rücksicherung, Neue Ausgabe+, Waffensätze, Ränge, Meisterstücke und Zeitprüfungen bestanden.')
