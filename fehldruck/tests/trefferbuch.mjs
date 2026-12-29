// Der tatsächliche Spielpfad vom Abzug bis zur Gutschrift. Eine bestehende
// Doppel-Korrex-Bilanz bleibt nach Speichern und erneutem Laden unverändert.
import assert from 'node:assert/strict'

const key='nassfutter.fehldruck.laufbahn.v1'
const original={shots:14,hits:11,kills:7,heads:1}
const disk=new Map([[key,JSON.stringify({guns:{dual:original}})]])
Object.defineProperty(globalThis,'localStorage',{value:{
 getItem:k=>disk.get(k)??null,setItem:(k,s)=>disk.set(k,s)
}})
const {book,recordEvent,flushBook,mastered}=await import('../bilanz.js')
const {step,newGame}=await import('../mission.js')
const {current,commitConfig,makeGun}=await import('../weapons.js')
const {config}=await import('../ausruestung.js')
const {restore}=await import('../save.js')
const dt=1/120
function exercise(id){
 const s=newGame(false,'tower'),events=[]
 s.energy=0;s.t=s.uiTime=9
 s.p.pitch=-.064
 s.startSide=['pistol','taser'].includes(id)?id:'pistol'
 s.startGuns=s.startSide===id?['mp','pump']:[id,'pump']
 s.w.slots=[s.startSide,...s.startGuns].map(makeGun)
 s.w.slot=s.startSide===id?0:1
 for(const e of s.enemies)e.stun=22
 const emit=a=>{events.push(a);recordEvent(s,a)}
 const advance=(n,i={})=>{for(let k=0;k<n;k++)step(s,i,dt,emit)}
 const fire=()=>{advance(1,{fire:true,pressed:true,aim:true});advance(70,{aim:true})}
 return {s,events,emit,advance,fire}
}
assert.deepEqual(book.guns.dual,original)
for(const id of ['pistol','mp5']){
 const {s,events,emit,advance,fire}=exercise(id),g=current(s.w)
 const first=structuredClone(book.guns)
 for(const [k,z] of [39,35].entries())Object.assign(s.enemies[k],{x:29,z,hp:15})
 assert(commitConfig(s.w,{...config(g),fireMode:'single',akimbo:true},s.t,emit))
 advance(150,{aim:true});assert(!s.w.install&&g.left>0)
 fire();fire()
 const account=id==='pistol'?'dual':id
 assert.equal(s.stats.kills,2,id)
 assert.equal(s.stats.shots,2,id)
 for(const type of ['shot','blood','kill']){
  const x=events.filter(a=>a.type===type)
  assert.deepEqual(x.map(a=>[a.id,a.akimbo,a.hand]),[[id,true,'R'],[id,true,'L']],type+' '+id)
 }
 for(const k of Object.keys(book.guns)){
  const before=first[k],after=book.guns[k]
  if(k===account){
   for(const field of ['hits','shots','kills'])assert.equal(after[field]-before[field],2,k+' '+field)
  }else assert.deepEqual(before,after,k)
 }
 assert.equal(s.personal[account].kills,2)
 assert.deepEqual(Object.keys(s.personal),[account])
 assert(restore(JSON.stringify(s),s.op),id+' Kontrollpunkt')
}
assert(mastered(book,'dual'))
{
 const {s,fire,advance,events}=exercise('taser')
 Object.assign(s.enemies[0],{x:29,z:37})
 Object.assign(s.enemies[1],{x:29.69,z:37})
 advance(50,{aim:true});fire()
 // Die Kartusche setzt die Kontakte. Erst der Folgeimpuls löst das K.o. aus.
 assert.equal(s.draht53.length,1)
 assert.equal(s.stats.ko,0)
 advance(1,{alt:true})
 assert.equal(s.stats.kills,0)
 assert.equal(s.stats.ko,1)
 assert.equal(book.totals.ko,1)
 assert.equal(events.filter(a=>a.type==='kill'&&a.ko).length,1)
 assert.deepEqual(book.guns.taser,{shots:1,hits:1,kills:0,heads:0})
 assert.deepEqual(s.personal.taser,{hits:1,kills:0,heads:0})
 assert.equal(s.energy,0)
 assert(restore(JSON.stringify(s),s.op),'Taser nach dem Zusammenbrechen')
}
for(const id of ['gl','sechser','rocket']){
 const {s,fire,advance,events}=exercise(id)
 for(const [k,x] of [29,30.1,27.6].entries())Object.assign(s.enemies[k],{x,z:37,hp:60})
 advance(66,{aim:true});fire()
 assert.equal(s.stats.kills,3,id)
 assert.equal(s.stats.heads,0)
 assert.equal(s.energy,75)
 assert.equal(events.filter(a=>a.type==='boom').length,1)
 for(const type of ['blood','kill']){
  const targets=events.filter(a=>a.type===type).map(a=>a.target)
  assert.deepEqual(targets.sort(),[0,1,2],id+' '+type)
 }
 assert.deepEqual(book.guns[id],{shots:1,hits:3,kills:3,heads:0})
 assert.deepEqual(s.personal[id],{hits:3,kills:3,heads:0})
 assert(restore(JSON.stringify(s),s.op),id+' nach Explosion')
}
{
 const {s,fire,advance}=exercise('flare')
 for(const [k,x] of [29,30.1,27.6].entries())Object.assign(s.enemies[k],{x,z:37})
 advance(43,{aim:true});fire()
 assert.deepEqual(book.guns.flare,{shots:1,hits:1,kills:0,heads:0})
 assert.deepEqual(s.personal.flare,{hits:1,kills:0,heads:0})
}
assert(flushBook(true))
for(let pass=0;pass<2;pass++){
 const fresh=await import('../bilanz.js?kontrolle='+pass)
 assert.deepEqual(fresh.book.guns,book.guns)
 assert.equal(fresh.book.totals.ko,1)
 assert.equal(fresh.book.guns.dual.kills,original.kills+2)
 assert.equal(fresh.book.guns.pistol.kills,0)
 assert(fresh.flushBook(true))
}
console.log('Laufbahn · Korrex-Paar und MP5 rechts/links, Taser-K.o., alle drei Werfer mit drei Zielen, Signal und doppelte Wiederaufnahme geprüft.')
