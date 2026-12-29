import {neu12} from './arsenal112-liste.mjs'
import {neu120} from '../arsenal120.js'
import {neu128} from '../arsenal128.js'
import {neu136} from '../arsenal136.js'
import {neu138} from '../arsenal138.js'
import {neu142} from '../arsenal142.js'
// Werkstatt, Schiessstand, bestehende Partien und laufende Wechsel.
import assert from 'node:assert/strict'
import {pruefeKatalog,pruefeSuche} from './werkstatt-auswahl.mjs'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {applyDefault,makeGun,current,updateWeapons,commitConfig,supplies,maxReserve,cartridge,weaponSpec} from '../weapons.js'
import {config,canLaser,canLight,canPair,groups,validConfig,fitsSlot} from '../ausruestung.js'
import {loadTypes,validAmmo,roundsOf,neueSorte28,reserveOf} from '../munition.js'
import {entwurf,modernisiert} from '../werkstatt-vorschlag.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {schiessstand} from '../progress.js'
import {patronen} from '../beute.js'
import {radUmbau} from '../aktionen.js'
import {waffenlicht} from '../world-ink.js'
import {mitLaser,mitLicht} from '../werkstatt-teile.js'
import {schussbild} from '../streuung.js'

const neu={
 bird:['pump','double','rotation','spas','aa12','ksg'],
 match:['rifle','fern','sg550sn','g28','sg550'],
 subsonic:['pistol','compact','mp5'],
 tracer:['lmg','m60','mg42','pkm']
}
import {acht,neu29a,neu29b,neu29c} from './werkstatt29a-liste.mjs'
const alleVorlagen=[...acht,...neu142,...neu138,...neu136,...neu128,...neu120,...neu12,...neu29a,...neu29b,...neu29c]
assert.deepEqual(Object.keys(modernisiert),alleVorlagen)
pruefeKatalog()
pruefeKatalog(Object.keys(modernisiert))
pruefeKatalog(treffer('','modern'))
assert.deepEqual(treffer('Modernisiert'),treffer('','modern'))
pruefeSuche('Akimbo',43,canPair)
const serienLaser=modelle.filter(id=>canLaser(id))
assert.equal(serienLaser.length,101)
for(const name of ['Taschenlampe','Licht'])assert.deepEqual(treffer(name),modelle.filter(id=>canLight(id,'kittaktik')))
for(const name of ['Kombimodul','Laser'])assert.deepEqual(treffer(name),modelle.filter(id=>canLaser(id,'kittaktik')))
function start(id,profil){
 const s=newGame(false,'tower'),w=s.w
 s.t=3;w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),events=[]
 if(profil){w.mods={[id]:profil};applyDefault(w,g)}
 const tick=(dt=.01,input={})=>{s.t+=dt;updateWeapons(s,input,dt,e=>events.push(e))}
 const lesen=()=>{
  const q=restore(JSON.stringify(s),s.op)
  assert(q,id+' Spielstand '+s.t)
  assert.deepEqual(current(q.w),g)
  for(const k of ['reload','install'])assert.deepEqual(q.w[k],w[k])
 }
 return {s,w,g,tick,lesen,events}
}
function altstand(s,k){
 const alt=structuredClone(s),g=current(alt.w)
 if(['sg550sn','g28','pkm','ksg'].includes(g.id))g.baureihe=3
 else delete g.baureihe
 for(const q of [g,alt.w.install?.ammo,alt.w.reload?.ammo])if(q){
  delete q.stock[k]
  if(g.id==='pistol')delete q.stock.match
 }
 return alt
}
let anzahl=0
for(const [load,ids] of Object.entries(neu))for(const id of ids){
 const p={config:config({id}),load},mods={[id]:p}
 assert.equal(neueSorte28(id),load)
 assert.equal(loadTypes(id).filter(k=>k===load).length,1)
 assert.deepEqual(decodeProfiles({version:9,mods}),mods)
 const w=schiessstand(id,mods).w
 assert.equal(cartridge(w),load,id)
 assert(validAmmo(current(w)))
 const a=start(id,p),bestand=patronen(a.g)
 a.lesen()
 a.tick(.01,{pressed:true,fire:true})
 assert.equal(a.events.find(e=>e.type==='shot')?.load,load,id)
 assert.equal(patronen(a.g),bestand-1,id)
 a.lesen()
 // Ein aktueller Stand mit beschädigtem Fach darf nicht als Altstand durchgehen.
 delete a.g.stock[load]
 assert(!restore(JSON.stringify(a.s),a.s.op))
 const b=start(id)
 const alt=altstand(b.s,load),q=restore(JSON.stringify(alt),alt.op)
 assert(q,id+' 2.7')
 const g=current(q.w)
 assert.deepEqual(g,{...b.g,stock:{...b.g.stock,[load]:0,...(id==='pistol'?{match:0}:{})}})
 assert.deepEqual(current(restore(JSON.stringify(q),q.op).w),g)
 // Nach der Migration bedient auch die neue Sorte dieselbe Reserve.
 // Auffüllen darf dabei keine zusätzliche sortenreine Reserve erzeugen.
 g.reserve=0
 assert.equal(reserveOf(g),0,id)
 supplies(q.w)
 assert.equal(reserveOf(g),maxReserve(id),id)
 assert.equal(g.stock[load],0,id)
 assert.deepEqual(current(restore(JSON.stringify(q),q.op).w),g)
 const kaputt=current(alt.w)
 delete kaputt.stock[Object.keys(kaputt.stock)[0]]
 assert(!restore(JSON.stringify(alt),alt.op))
 anzahl++
}
assert.equal(anzahl,18)
for(const id of ['pistol','double','sg550','pkm','ksg']){
 const a=start(id),{s,w,g}=a
 const k=neueSorte28(id),alt=loadTypes(id)[1]
 if(g.ksg){g.ksg.rohre[0].pop();g.mag--}
 assert(commitConfig(w,config(g),s.t,undefined,alt))
 assert(w.reload?.ammo,id)
 for(const zeit of [0,w.reload.duration*.47]){
  a.tick(zeit)
  const q=restore(JSON.stringify(altstand(s,k)),s.op)
  assert(q,id+' alte Ladung')
  assert.equal(q.w.reload.ammo.stock[k],0)
  assert.equal(current(q.w).stock[k],0)
 }
 a.tick(12)
 assert(commitConfig(w,{...config(g),grip:'struktur'},s.t))
 assert(w.install?.ammo,id)
 const q=restore(JSON.stringify(altstand(s,k)),s.op)
 assert(q,id+' alte Montage')
 assert.equal(q.w.install.ammo.stock[k],0)
}
for(const id of acht){
 const profil=entwurf(id,null,true)
 const {s,w,g,lesen,tick,events}=start(id,profil)
 assert.deepEqual(config(g),profil.config)
 assert.equal(g.selected,modernisiert[id].load)
 assert(g.silencer||id==='stg44')
 lesen()
 const vor=patronen(g)
 tick();tick(3)
 lesen()
 assert.equal(patronen(g),vor)
 if(g.akimbo){
  assert(g.left&&g.mag)
  assert(roundsOf(g,true).every(k=>k===profil.load))
 }
 const haende=g.akimbo?['R','L']:['R']
 for(const hand of haende){
  tick(.01,{pressed:true,fire:true});tick(2)
  const e=events.filter(e=>e.type==='shot').at(-1)
  assert.equal(e.hand,hand)
  assert.equal(e.silencer,g.silencer)
  assert.equal(e.load,profil.load)
 }
 assert.equal(patronen(g),vor-haende.length)
 lesen()
 if(id==='garand'){
  assert(!events.some(e=>e.action==='ping'))
  while(g.mag){tick(.01,{pressed:true});tick(.5)}
  assert.equal(events.filter(e=>e.action==='ping').length,1)
 }
}
for(const id of modelle){
 const g=makeGun(id),r=groups(g).find(r=>r.key==='laser')
 if(!canLaser(id)){
  assert(!r)
  assert(!validConfig(g,null,{...config(g),laser:'combo'}))
  continue
 }
 assert.deepEqual(r.options.map(o=>o.value),['none','on','light','combo'])
 for(const laser of ['none','on','light','combo']){
  const c={...config(g),laser}
  assert(validConfig(g,null,c))
  const p=schiessstand(id,{[id]:{config:c}})
  assert.equal(waffenlicht(p),+mitLicht(laser))
  p.w.inspect={}
  assert.equal(waffenlicht(p),0)
 }
}
{
 const {s,w,g,tick,lesen}=start('double',entwurf('double',null,true))
 const streuung=()=>schussbild(s,g,weaponSpec(w)).spread
 const ohne=streuung()
 for(const laser of ['combo','light']){
  assert(radUmbau(s,'laser',()=>{}))
  tick(2);lesen()
  assert.equal(g.laser,laser)
  assert.equal(waffenlicht(s),1)
  assert.equal(mitLaser(laser),laser==='combo')
  if(laser==='combo')assert(streuung()<ohne)
  else assert.deepEqual(streuung(),ohne)
 }
 assert(radUmbau(s,'silencer',()=>{}))
 tick(2);lesen()
 assert(!g.silencer)
}
console.log('8 Modernisierungen, 18 Munitionsfächer, '+serienLaser.length+' Lichtmodule, Rückbau, Akimbo und Clip-Ping geprüft.')
