// Gleicher Kontakt für alle Waffen trennt die Trefferreaktion vom HP-Schaden.
// Die tatsächliche Schussbahn wird zusätzlich mit echten Grundladungen geprüft.
import assert from 'node:assert/strict'
import {alle100,neu37} from './arsenal100-liste.mjs'
import {instant,launchSalvo} from '../flugbahn.js'
import {newGame} from '../mission.js'
import {injure,shot,fly} from '../combat.js'
import {profile} from '../impact.js'
import {koerper} from '../impact-pose.js'
import {stance} from '../dienst-haltung.js'
import {restore} from '../save.js'
import {fireModes} from '../ausruestung.js'
import {schrot} from '../munition.js'
import {loadedSpec} from '../weapons.js'
import {eyes,vec} from '../space.js'

const leer=()=>{}
const nah=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' ≠ '+y)
const basis=alle100.filter(id=>instant.has(id))
assert.equal(basis.length,87)
assert(neu37.every(id=>basis.includes(id)))
const serien=basis.filter(id=>!schrot(id)&&fireModes(id).some(k=>k==='auto'||k==='burst'))
const flinten=basis.filter(schrot)
function ziel(){
 const s=newGame(false,'tower'),e=s.enemies[1]
 s.t=5
 return {s,e}
}
function kontakt(id,zone='chest',optionen={},szene=ziel(),betrag=9){
 const {s,e}=szene
 injure(s,e,betrag,koerper(e,s.t)[zone],id,leer,{
  owner:'player',direct:true,contact:{zone,grade:1},load:'normal',distance:5,serial:1,...optionen
 })
 return {s,e,q:e.impact?.last}
}
for(const id of basis){
 const {s,e,q}=kontakt(id,'armL')
 assert(q?.stress>0&&q.impulse>0,id)
 assert.equal(e.hp,76,id)
 assert.equal(e.impact.damage.armL,q.stress,id)
 assert.equal(e.impact.damage.armR,0,id)
 assert.equal(!!profile[id].schrot,flinten.includes(id),id)
 assert.equal(!!profile[id].serie,serien.includes(id),id)
 const geladen=restore(JSON.stringify(s),s.op)
 assert.deepEqual(geladen?.enemies[e.id].impact,e.impact,id)
 const weit=kontakt(id,'armL',{distance:60})
 assert(weit.q.stress<q.stress&&weit.q.impulse<q.impulse&&weit.e.impactWeight<e.impactWeight,id)
}
// Distanz, Seite und Körperzone bei gleichem HP-Verlust.
const wirkung=(id,distance)=>kontakt(id,'chest',{distance}).q.stress
assert(wirkung('g28',45)/wirkung('g28',5)>wirkung('mp40',45)/wirkung('mp40',5))
for(const id of ['m82','m95','s18']){
 const {e,q}=kontakt(id,'armR')
 assert.equal(q.stress,180,id)
 assert(e.impact.missing.armR&&!e.impact.missing.armL,id)
}
{
 const brust=kontakt('g28'),arm=kontakt('g28','armL'),bein=kontakt('g28','legR')
 assert(brust.e.push>arm.e.push&&arm.e.push>bein.e.push)
 assert.equal(arm.e.direction,-1)
 assert.equal(bein.e.limpSide,1)
 assert(koerper(bein.e,5.105).chest.y<koerper(brust.e,5.105).chest.y)
 const streifer=kontakt('g28','armL',{contact:{zone:'armL',grade:.18}})
 assert(streifer.q.stress<arm.q.stress/2)
 const rest=kontakt('g28','armL',{initial:18,through:true})
 nah(rest.q.stress,arm.q.stress*.5)
 const soft=kontakt('g11','armL',{load:'soft'})
 assert.equal(soft.q.impulse,0)
 assert.equal(soft.e.impact.damage.armL,0)
 const friedlich=ziel()
 friedlich.s.rules=['friedlich']
 assert.equal(kontakt('m95','armL',{},friedlich).e.impact,undefined)
}
function weste(hard,vest){
 const s=newGame(),e=s.enemies[8]
 s.t=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=e.group
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:0})
 Object.assign(e,{x:17,y:0,z:55,hp:200,yaw:Math.PI,visible:true,onCall:false,vest})
 return kontakt('g28','chest',{hard,load:hard?'hard':'normal'},{s,e},16)
}
{
 const normal=weste(false,40),hart=weste(true,40),frei=weste(false,0)
 for(const [{e,q},anteil] of [[normal,.31],[hart,.75],[frei,1]]){
  nah(200-e.hp,16*anteil)
  nah(q.stress,frei.q.stress*anteil)
  nah(q.impulse,frei.q.impulse*anteil)
  assert.equal(q.material,anteil===1?'body':'plate')
 }
 const peak=({e})=>stance(e,8.065,0).hit
 assert(peak(normal)<peak(hart)&&peak(hart)<peak(frei))
 assert.equal(stance(normal.e,8.29,0).hit,0)
 assert(stance(frei.e,8.29,0).hit>0)
}
// Die Schrotgrenzen gelten pro Patrone und Körperregion, auch über mehrere
// Weltschritte. Ein Slug bleibt ein einzelner Treffer.
for(const id of [...flinten,'repetier','automatik']){
 const z=ziel()
 for(let k=0;k<10;k++){
  z.s.t+=.0001
  kontakt(id,'chest',{},z,1)
 }
 const w=z.e.impact
 nah(w.flinchUntil,5.0001+.35)
 assert.equal(w.shot.force,6.7,id)
 assert.equal(w.shot.zones.chest,130,id)
 kontakt(id,'abdomen',{},z)
 assert.equal(w.shot.zones.abdomen,profile[id].stress)
 kontakt(id,'chest',{hand:'L'},z)
 assert.equal(w.shot.zones.chest,profile[id].stress)
 kontakt(id,'chest',{hand:'L',serial:2},z)
 assert.equal(w.shot.zones.chest,profile[id].stress)
 const slug=kontakt(id,'chest',{load:'slug'})
 assert.equal(slug.q.stress,125)
 assert.equal(slug.e.impact.shot,undefined)
 const fein=kontakt(id,'chest',{load:'bird'})
 assert(fein.q.impulse<kontakt(id).q.impulse)
}
for(const id of serien){
 const z=ziel()
 const erst=kontakt(id,'chest',{},z,1).q
 for(let k=2;k<=12;k++){
  z.s.t+=.065
  kontakt(id,'chest',{serial:k},z,1)
 }
 const w=z.e.impact
 assert(w.pressure>erst.impulse&&w.pressure<=6.6,id)
 nah(w.pressure,profile[id].serie)
 const neu=id==='mg34'?'mp40':'mg34'
 const wechsel=kontakt(neu,'chest',{},z).q
 nah(wechsel.impulse,kontakt(neu).q.impulse)
 z.s.t+=.065
 nah(kontakt(neu,'chest',{owner:'world'},z).q.impulse,wechsel.impulse)
 z.s.t+=.5
 nah(kontakt(neu,'chest',{owner:'world'},z).q.impulse,wechsel.impulse)
}
// Gleiche Wache im Hof mit Grundmunition in Echtzeit und im Fokus.
function schuss(id,fokus,load='normal',platte=false){
 const s=newGame(),e=s.enemies[platte?8:0],a=loadedSpec(id,null,load)
 s.t=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=e.group
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:0,eye:1.01})
 Object.assign(e,{x:17,y:0,z:58,yaw:Math.PI,hp:2000,vest:platte?200:0})
 const patronen={id,origin:eyes(s.p),yaw:0,pitch:0,range:a.range,damage:a.damage,
  seed:5,serial:1,hand:'R',pellets:a.pellets,load,spread:0}
 if(fokus){
  launchSalvo(s,patronen,Array.from({length:a.pellets},()=>vec(0)))
  for(let i=0;i<60&&s.projectiles.length;i++){s.t+=1/120;fly(s,1/120,leer)}
 }else shot(s,patronen,leer)
 const q=e.impact?.last
 assert(q?.id===id&&q.impulse>0,id)
 assert.equal(s.stats.hits,a.pellets,id)
 return {hp:e.hp,zone:q.zone,stress:q.stress,impulse:q.impulse,push:e.push,material:q.material}
}
for(const id of basis)assert.deepEqual(schuss(id,false),schuss(id,true),id)
for(const [id,load] of [['g28','fire'],['g3','hard'],['benelli','slug'],['mp40','tracer'],['m1911','subsonic']]){
 const a=schuss(id,false,load,true)
 assert.equal(a.material,'plate',id)
 assert.deepEqual(a,schuss(id,true,load,true),id)
 assert(a.push<schuss(id,false,load).push,id)
}
console.log('3.0 ·',basis.length,'Grundmodelle in Echtzeit und Fokus,',serien.length,'Serienwaffen,',flinten.length,'Flinten und zwei Unterläufe.')
