// 5.0c · Flammenfronten im echten Flug, Nachbrand und Darstellung getrennt.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {shot,injure,active,fly} from '../combat.js'
import {restore} from '../save.js'
import {GUNS,MODULE,loadedSpec} from '../weapons.js'
import {modelle} from '../werkstatt-suche.js'
import {loadTypes} from '../munition.js'
import {pulver} from '../ladungsprofile.js'
import {eyes} from '../space.js'
import {koerper} from '../impact-pose.js'
import {verletzt} from '../impact-dienst.js'
import {igniteTarget,fireZone,advanceEffects,brandPanik,brandFlucht,imFeuer} from '../wirkung.js'

const dt=1/120,nop=()=>{},nah=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' / '+y)
const laden=s=>restore(JSON.stringify(s),s.op)
const start=newGame(false,'tower')
function szene(){
 const s=structuredClone(start),e=s.enemies[0],log=[],emit=a=>log.push(a)
 s.t=s.uiTime=10
 Object.assign(s.p,{x:16,z:26,yaw:0,pitch:-.08})
 Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI})
 const at=koerper(e,s.t).chest
 const feuer=(id='flamer',alt=false)=>{
  const u=id==='flamme'
  const spec=u?MODULE.flamme:GUNS.flamer
  shot(s,{type:'shot',owner:'player',serial:3,origin:eyes(s.p),yaw:0,pitch:s.p.pitch,id,
   carrier:u?'carbine':undefined,load:'normal',alt,range:alt?5.9:spec.range,damage:spec.damage,
   hand:'R',pellets:1,seed:1},emit)
 }
 return {s,e,emit,log,at,feuer}
}
function zeit(s,n,emit=nop){
 for(let i=0;i<n;i++){s.t+=dt;s.uiTime=s.t;fly(s,dt,emit)}
}
// Bei 85 LP wird ein kurzer Kontakt überlebt. Die aufsteigende Front
// bleibt mit und ohne Laden nach dem zweiten Wärmetakt identisch.
for(const [id,alt,direkt,rest] of [['flamer',false,12,33],['flamer',true,12,33],['flamme',false,8,57]]){
 const {s,e,feuer,emit,log}=szene()
 feuer(id,alt)
 assert.equal(s.fireWaves[0].profil,5)
 assert(laden(s))
 zeit(s,33,emit)
 assert.equal(e.hp,85-direkt)
 assert.equal(e.burn.id,id)
 assert(e.burn.stark&&brandPanik(e,s.t))
 nah(e.burn.until-e.burn.since,id==='flamer'?2.4:1.5)
 zeit(s,67,emit)
 const q=laden(s);assert(q)
 assert.deepEqual(q.enemies[0].burn,e.burn)
 assert.equal(e.russ.stufe,2)
 for(const v of [s,q]){
  zeit(v,290,emit)
  assert.equal(v.enemies[0].hp,rest)
  assert(!v.enemies[0].burn)
  assert.equal(v.stats.kills,0)
  assert(laden(v))
 }
 assert.equal(log.filter(a=>a.name==='igniteBody').length,1)
}
// Offene 10er- und 7er-Fronten behalten auch die bisherige Nachströmung.
// Die noch ältere 9er-Ausgabe prüft flug-bestand.mjs im Mischbetrieb.
for(const [id,damage] of [['flamer',10],['flamme',7]]){
 const {s,feuer}=szene()
 feuer(id)
 const w=s.fireWaves[0]
 w.damage=damage
 assert(!laden(s))
 delete w.profil
 const alt=laden(s);assert(alt)
 zeit(alt,37)
 const e=alt.enemies[0]
 assert.equal(e.hp,85-damage)
 nah(e.burn.until-e.burn.since,.9)
 delete e.burn.stark;delete e.burn.direkt;delete e.burn.strahlBis;delete e.russ
 const q=laden(alt);assert(q)
 zeit(q,240)
 assert.equal(q.enemies[0].hp,85-damage-12)
}
// Alle Brandladungen setzen genau eine Schadensuhr. Auch Bolzen und
// Unterlaufmodule ohne eigenes ballistisches Profil sind enthalten.
const hof=newGame()
let anzahl=0
for(const id of [...modelle,'repetier','automatik','werfer']){
 for(const load of loadTypes(id).filter(k=>k==='fire'||k==='dragon')){
  const s=structuredClone(hof),e=s.enemies[0],profil=pulver(id),log=[],emit=a=>log.push(a)
  s.t=s.uiTime=10;s.flags.shot=s.flags.call=true;s.vanAt=0
  Object.assign(s.p,{x:17,y:0,z:63,eye:1.18,yaw:0,pitch:0})
  Object.assign(e,{x:17,y:0,z:58,hp:10000,vest:0,yaw:0})
  s.enemies=[e]
  shot(s,{...loadedSpec(id,null,load),id,load,carrier:MODULE[id]?'carbine':undefined,hand:'R',serial:1,
   owner:'player',type:'shot',origin:eyes(s.p),yaw:0,pitch:0,spread:0,seed:135,alt:false,zug:1},emit)
  for(let k=0;k<120&&s.projectiles.length;k++)zeit(s,1,emit)
  assert(e.burn?.direkt&&e.burn.id===id&&e.burn.load===load,id+' '+load)
  assert.equal(log.filter(a=>a.name==='igniteBody').length,1)
  // Nach dem direkten Kontakt die Brandfläche verlassen. Nur der
  // Nachbrand der getragenen Kleidung darf die Messung beeinflussen.
  const vorher=e.hp
  e.x=22
  const takte=id==='werfer'?6:load==='dragon'?(MODULE[id]?4:6):(profil?.takte??6)+1
  nah(e.burn.until-s.t,takte*.3)
  const schaden=id==='werfer'?11:profil?.brand??4
  for(let j=0;j<=takte*36;j++){
   s.t+=dt
   advanceEffects(s,dt,nop,active,injure,nop)
  }
  assert.equal(e.hp,vorher-takte*schaden,id+' '+load)
  assert(!e.burn)
  anzahl++
 }
}
assert.equal(anzahl,73)
for(const [id,load] of [['flamer','normal'],['pistol','fire'],['pump','dragon']]){
 const {s,e,at,emit}=szene()
 fireZone(s,{id,load},at,emit)
 zeit(s,1)
 assert(!e.burn.direkt)
 nah(e.burn.until-s.t,(pulver(id)?.takte??3)*.3)
 assert(imFeuer(s,e))
}
// Eine leichte Brandpistole hält bei vielen Folgekontakten die KI nicht an.
{
 const {s,e,at,emit}=szene(),a={id:'pistol',load:'fire'}
 igniteTarget(s,e,a,s.p,emit,at,'armR')
 assert.equal(e.burn.anchor,'armR')
 assert(brandPanik(e,s.t))
 zeit(s,41)
 assert(verletzt(s,e,dt,nop,nop))
 assert.equal(e.impact.posture,'stand')
 zeit(s,14)
 e.wind=.2
 igniteTarget(s,e,a,s.p,emit,at,'armR')
 assert.equal(e.wind,.2)
 assert(!brandPanik(e,s.t))
 assert(!verletzt(s,e,dt,nop,nop))
 assert.equal(e.russ.stufe,1)
}
// Aus einem einzelnen Treffer kann sich die Wache nach drei Takten retten.
// Noch während der Löschrolle erneut in den Strahl oder eine Fläche geraten.
for(const art of ['frei','strahl','boden']){
 const {s,e,emit,at,feuer}=szene()
 feuer()
 zeit(s,33,emit)
 assert(brandFlucht(s,e)&&imFeuer(s,e))
 zeit(s,33)
 assert(!brandFlucht(s,e))
 assert(verletzt(s,e,dt,nop,nop))
 assert.equal(e.impact.posture,'roll')
 zeit(s,101)
 if(art==='strahl')igniteTarget(s,e,{id:'flamer'},s.p,emit,at)
 if(art==='boden')fireZone(s,{id:'flamer'},koerper(e,s.t).chest,emit)
 zeit(s,2)
 assert(verletzt(s,e,dt,nop,nop))
 assert.equal(e.impact.posture,'stand')
 assert.equal(!!e.burn,art!=='frei')
 if(art==='frei'){
  zeit(s,180)
  assert.equal(e.hp,58)
  assert(e.glow&&e.russ.stufe===2)
 }
}
// Eine tödliche Zündung wird selbst ohne lebenden Nachbrand sichtbar.
for(const id of ['flamer','flamme','m82','pistol','pump']){
 const {s,e,feuer,emit,log}=szene()
 e.hp=1
 if(id==='flamer'||id==='flamme'){feuer(id);zeit(s,40,emit)}
 else{
  const zone=id==='m82'?'head':'chest',load=id==='pump'?'dragon':'fire'
  injure(s,e,GUNS[id].damage,koerper(e,s.t)[zone],id,emit,{owner:'player',direct:true,
   brand:true,load,source:s.p,contact:{zone,grade:1}})
 }
 assert.equal(e.hp,0)
 assert(!e.burn&&e.glow,id)
 assert.equal(e.glow.stark,id!=='pistol')
 assert.equal(e.russ.stufe,id==='pistol'?1:3)
 if(id==='m82'){assert(e.impact.missing.head);assert.equal(e.glow.anchor,'chest')}
 assert.equal(log.filter(a=>a.name==='igniteBody'&&a.detail.lethal).length,1)
 assert.equal(s.stats.kills,1)
 const q=laden(s);assert(q,id)
 assert.deepEqual(q.enemies[0].glow,e.glow)
 for(const schlecht of [v=>v.glow.until+=1,v=>v.glow.anchor='X',v=>v.russ.stufe=-1,v=>v.russ.seit=99]){
  const kopie=structuredClone(s)
  schlecht(kopie.enemies[0])
  assert(!laden(kopie))
 }
 zeit(q,850,emit)
 assert.equal(q.stats.kills,1)
 assert.equal(log.filter(a=>a.type==='kill').length,1)
 assert(q.enemies[0].glow.until<q.t&&!q.enemies[0].burn)
 assert(laden(q))
}
console.log(anzahl,'Brandladungen, 3 Flammenmodi, alte Fronten, Rollbedingungen, Brandtod und Speichergrenzen geprüft.')
