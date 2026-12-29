import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {ausgabe53,aufstellung53,aufnahme53,standbild53} from '../trefferhof53.js'
import {modelle} from '../werkstatt-suche.js'
import {waffenklassen} from '../werkstatt-klassen.js'
import {MODULE,createWeapons,cartridge,current} from '../weapons.js'
import {loadTypes} from '../munition.js'
import {config,validConfig} from '../ausruestung.js'
import {regulaer,koerper} from '../impact-pose.js'
import {stand,eyes,clear} from '../space.js'
import {restore} from '../save.js'
import {injure} from '../combat.js'
const dt=1/120
const namen=waffenklassen.flatMap(k=>k.ids)
assert.equal(namen.length,142)
assert.deepEqual([...modelle].sort(),namen.sort())
let n=0
for(const id of [...modelle,...Object.keys(MODULE)])for(const load of loadTypes(id)){
 const w=createWeapons(),g=ausgabe53(w,id,load)
 assert.equal(current(w),g)
 assert.equal(cartridge(w),load,id+' · '+load)
 assert(validConfig(g,null,config(g)),id)
 if(MODULE[id])assert.equal(g.support,id)
 else assert.equal(g.id,id)
 n++
}
assert.equal(n,620)
assert.throws(()=>ausgabe53(createWeapons(),'pistol','dragon'))
const plan={id:'pistol',distanz:6,haltung:'stand',schutz:false,ladung:'normal',anzahl:1,tempo:1}
const welt=o=>aufstellung53(newGame('combat'),{...plan,...o})
const stumm=()=>{}
for(const distanz of [3,6,12,20])for(const anzahl of [1,9]){
 const s=welt({distanz,anzahl})
 assert(clear(s,eyes(s.p),koerper(s.enemies[0],s.t).chest))
 assert(stand(s,s.p.x,0,s.p.z,.4,1.76))
 for(const q of s.enemies)for(let i=-20;i<=20;i++){
  const x=q.x+(anzahl===1?1.72:.59)*i/20
  assert(stand(s,x,0,q.z,.36,1.76),[distanz,anzahl,q.id,x,q.z].join(' / '))
 }
}
const story=newGame(false,'tower')
assert.equal(restore(JSON.stringify({...story,probe53:plan}),'tower'),null)
for(const haltung of ['knie','lauf','stand','verletzt'])for(const anzahl of [1,3,9]){
 const s=welt({haltung,anzahl}),e=s.enemies[0]
 for(let i=0;i<62;i++)step(s,{},dt)
 assert.equal(s.enemies.length,anzahl)
 assert(s.enemies.every(q=>regulaer(s,q)&&Number.isFinite(q.x)))
 if(haltung==='lauf')assert.notEqual(e.x,e.home.x)
 if(haltung==='verletzt')assert(e.hp<85&&e.impact.damage.armL>0)
 if(haltung==='knie')assert(e.duck>.2)
}
for(const schutz of [true,false]){
 const s=welt({schutz}),band=aufnahme53()
 const emit=e=>band.event(s,e)
 for(let i=0;i<820;i++){
  step(s,{fire:i===180,pressed:i===180},dt,emit)
  band.bild(s)
 }
 assert(s.enemies[0].hp<85)
 assert.equal(band.text.includes('Abgefangen'),schutz)
 // Ein abgefangener Schuss endet nach 3 s. Die offene Wunde wird
 // während der gesamten 4 s Blutung plus kurzem Ausklang aufgezeichnet.
 assert(band.serie.length<=(schutz?150:180))
 assert(Math.abs(band.serie.at(-1).t-(schutz?4.5:5.85))<.06)
 const text=JSON.stringify(s)
 const f=band.serie.find(q=>q.ereignisse.some(e=>e.type==='blood'))
 assert(f&&f.text.includes('LP')&&f.t<1.6)
 const alt=standbild53(f)
 assert(alt.enemies[0].hp<85)
 alt.enemies[0].hp=0
 assert.equal(JSON.stringify(s),text)
 assert(standbild53(f).enemies[0].hp>0)
}
const s=welt({schutz:true}),e=s.enemies[0]
for(let i=0;i<2;i++)injure(s,e,10,koerper(e,s.t).head,'pistol',stumm,{direct:true,owner:'player',contact:{zone:'head',grade:1}})
assert.equal(e.visor,0)
assert(!newGame('combat').probe53)
console.log('142 Modelle, 4 Unterläufe, 620 Belegungen, 12 Aufstellungen, Schutz und isolierte Wiederholung.')
for(const [id,ladung] of [['flamer','normal'],['pistol','explosive']]){
 const s=welt({id,ladung}),film=aufnahme53()
 for(let i=0;i<105;i++){
  step(s,{fire:i>=12&&i<25,pressed:i===12,released:i===25},dt,e=>film.event(s,e))
  film.bild(s)
 }
 const e=film.serie.flatMap(f=>f.ereignisse)
 if(id==='flamer'){
  assert(film.text.includes('Brand'),film.text)
  assert(e.some(q=>q.type==='sound'&&q.name==='igniteBody'))
 }else assert(e.some(q=>q.type==='boom'))
}
