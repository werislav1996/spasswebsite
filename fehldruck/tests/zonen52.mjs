// node tests/zonen52.mjs · Körperteile, Kontaktgeschichte und Stoff im echten Rig.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure} from '../combat.js'
import {bodyStep,weaponStep,nachstoss} from '../dienst-sturz.js'
import {ruhePose} from '../impact-gelenke.js'
import {koerper,volumen,zwischen,entlasten52,kapsel} from '../impact-pose.js'
import {kopfkontakt52,gueltigesDetail} from '../impact-zonen.js'
import {nachwunde52} from '../impact-wunden.js'
import {validImpact} from '../impact-bestand.js'
import {restore} from '../save.js'
import {vec,add,len} from '../space.js'
import './anwesenheit.mjs'

const {cast}=await import('../actors.js')
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const crew=cast(new THREE.Scene(),bilder,newGame('combat'))
function szene(){
 const s=newGame('combat'),e=s.enemies[1],log=[]
 s.t=2
 Object.assign(s.p,{x:18,y:0,z:55,yaw:0})
 Object.assign(e,{x:18,y:0,z:52,yaw:Math.PI,state:'combat'})
 crew.select(s)
 const r=crew.rigs[e.id]
 const emit=a=>log.push(a)
 function hit(zone,at,id='pistol',schaden=6,grad=1){
  injure(s,e,schaden,at,id,emit,{owner:'player',direct:true,velocity:vec(e.yaw+Math.PI),
   contact:{zone,grade:grad},serial:log.length})
  return e.impact.last
 }
 function bild(gore='extreme',blutmenge=1){
  const vor=JSON.stringify(e)
  crew.update(s,0,{gore,blutmenge})
  assert.equal(JSON.stringify(e),vor)
  r.root.updateMatrixWorld(true)
  r.root.traverseVisible(m=>assert(m.matrixWorld.elements.every(Number.isFinite),m.name))
  for(const q of r.aufdruck||[])assert(q.daten.anzahlSpuren.value<=16)
 }
 const farbe=g=>r.aufdruck?.find(q=>q.mesh.parent===g)?.daten
 return {s,e,r,hit,emit,log,bild,farbe}
}
for(const yaw of [0,.39,Math.PI,-1.17]){
 const {s,e}=szene()
 e.yaw=yaw
 const p=koerper(e,s.t),v=vec(e.yaw),seite=vec(e.yaw+Math.PI/2)
 for(const [art,at,material] of [
  ['visier',add(p.head,v,.193),'visor'],
  ['wange',add(p.head,v,.181)],
  ['kinn',add({...p.head,y:p.head.y-.091},v,.104)],
  ['scheitel',{...p.head,y:p.head.y+.156}],
  ['hinten',add(p.head,v,-.183)],
  ['schlaefe',add(p.head,seite,.173)]
 ]){
  assert.equal(kopfkontakt52(p,at,v,material),art)
  assert(gueltigesDetail({zone:'head',kopf52:art}))
  assert(!gueltigesDetail({zone:'armR',kopf52:art}))
 }
}
{
 const {s,e,hit,bild,r,farbe}=szene(),h=koerper(e,s.t).head
 const q=hit('head',add({...h,y:h.y-.092},vec(e.yaw),.131))
 assert.equal(q.kopf52,'kinn')
 assert.equal(e.impact.kopf52,q.kopf52)
 assert.equal(e.impact.spuren[0].kopf52,q.kopf52)
 bild()
 assert.equal(farbe(r.mimic.jaw).merkmal52.value[0],20)
 bild('full',0)
 assert(!farbe(r.mimic.jaw))
 e.impact.kopf52='ungueltig';assert(!validImpact(s,e))
}
console.log('Sechs Kopfbereiche aus vier Richtungen, Kinnzeichnung und Blutmenge bestanden.')

for(const k of ['L','R'])for(const detail of ['hand','forearm','foot','shin']){
 const arm=detail==='hand'||detail==='forearm',ende=detail==='hand'||detail==='foot'
 const {s,e,r,hit,bild,farbe}=szene(),p=koerper(e,s.t)
 const zone=(arm?'arm':'leg')+k,nah=(arm?'shoulder':'thigh')+k,fern=(arm?'hand':'foot')+k
 const ort=zwischen(p[zone],p[fern],ende?1:.51)
 hit(zone,zwischen(p[zone],p[nah],.62),'pistol',2,.27)
 const h=hit(zone,ort,'m82',16)
 assert.equal(h.detail,detail)
 assert(e.impact.missing[zone]&&e.parts[zone])
 assert.equal(e.impact.schnitt52[zone],detail)
 assert.equal(e.hp,67)
 assert(validImpact(s,e))
 const kopie=structuredClone(e)
 kopie.impact.schnitt52[zone]=arm?'shin':'hand'
 assert(!validImpact(s,kopie))
 delete kopie.impact.schnitt52;assert(validImpact(s,kopie),'5.1 Vollverlust')
 const segmente=[]
 volumen(p,(name,a,b,r)=>{if(name===zone)segmente.push({a,b,r})},e.impact)
 assert.equal(segmente.length,ende?2:1)
 assert.equal(segmente[0].a,p[nah])
 assert.equal(segmente[0].b,p[zone])
 for(const {a,b,r} of segmente)assert(!kapsel(a,b,r,p[fern],{x:0,y:1,z:0},.002))
 const j=r.limbs[k==='L'?1:0]
 bild()
 const rest=r.extras.get('Rest · '+zone),lose=r.extras.get('Lose Teile · '+zone)
 assert(lose.visible&&rest.visible)
 assert.equal(rest.bend.visible,ende)
 assert.equal(lose.base.children[0].visible,false)
 assert.equal(lose.bend.children[0].visible,!ende)
 assert(farbe(rest.base))
 assert(farbe(ende?lose.ende:lose.bend))
 assert(r.extras.get('Restnaht · '+zone).visible)
 const fest=rest.base.getWorldPosition(new THREE.Vector3())
 e.parts[zone].x+=.33
 bild()
 assert(rest.base.getWorldPosition(new THREE.Vector3()).distanceTo(fest)<1e-6)
 assert(lose.getWorldPosition(new THREE.Vector3()).distanceTo(e.parts[zone])<1e-5)
 e.verbandAt=s.t;e.verbandZone=zone;e.verbandTeil=detail
 bild()
 assert.equal(r.extras.get('Druckverband').parent,ende?rest.bend:rest.base)
 for(const opt of ['reduced','off']){
  bild(opt)
  assert(!lose.visible&&!rest.visible&&j[arm?'arm':'leg'].visible)
  assert(!farbe(lose.ende))
 }
 bild('full',0)
 assert.equal(r.extras.get('Restnaht · '+zone).userData.vorlage,'Trocken')
}
{
 const s=newGame(false,'tower'),e=s.enemies[1]
 s.t=2
 injure(s,e,14,koerper(e,2).handR,'m82',()=>{},{direct:true,owner:'player',contact:{zone:'armR',grade:1}})
 const lesen=()=>restore(JSON.stringify(s),s.op)
 assert.equal(lesen().enemies[1].impact.schnitt52.armR,'hand')
 e.impact.schnitt52.armR='foot';assert(!lesen())
 e.impact.schnitt52=null;assert(!lesen())
}
console.log('Acht Teilschnitte, Restkapseln, mitbewegte Binden, Optionen und Speichern bestanden.')

{
 const {s,e,hit,bild,r,farbe}=szene(),q=koerper(e,s.t).chest
 for(let i=0;i<7;i++){
  hit('chest',q)
  assert.equal(e.impact.spuren.length,1)
  assert.equal(e.impact.spuren[0].stufe52||1,Math.min(i+1,5))
 }
 assert(validImpact(s,e))
 e.impact.spuren[0].stufe52=6;assert(!validImpact(s,e));e.impact.spuren[0].stufe52=5
 e.verbandZone='chest';e.verbandAt=s.t;e.verbandTeil='chest'
 bild()
 const binde=r.extras.get('Druckverband'),anfang=farbe(binde).stelle.value[0].w
 const nass=farbe(r.body).stelle.value[0].w
 s.t+=2.4
 bild()
 assert(farbe(binde).stelle.value[0].w>anfang*2)
 assert(farbe(r.body).stelle.value[0].w>nass)
 bild('full',0)
 assert(!farbe(binde)||!farbe(binde).anzahlSpuren.value)
 e.russ={seit:s.t-1,anchor:'legR',stufe:2,zonen52:{legR:2,armL:1,chest:1}}
 bild()
 const a=r.limbs[1],b=r.limbs[0]
 assert(farbe(a.arm).russ.value>0&&farbe(a.arm).russ.value<farbe(b.leg).russ.value)
 assert(!farbe(a.leg)&&!farbe(b.arm))
 assert.equal(farbe(r.body).rumpf52.value.x,0)
 e.russ.zonen52.abdomen=2
 bild()
 assert(farbe(r.body).rumpf52.value.x>farbe(r.body).rumpf52.value.y)
 bild('off')
 assert(r.aufdruck.every(q=>q.daten.russ.value===0))
}
{
 const {s,e,hit}=szene()
 hit('legR',koerper(e,s.t).legR,'pistol',25)
 Object.assign(e,{haltenZone52:'legR',haltenBis52:s.t+1.9})
 assert.equal(entlasten52(e,s.t+.44),0)
 assert.equal(entlasten52(e,s.t+.8),1)
 const p=koerper(e,s.t+.88)
 e.reload=s.t+1.3
 const q=koerper(e,s.t+.88)
 assert.equal(entlasten52(e,s.t+.88),0)
 assert(len(p.handL,q.handL)>.1)
}
console.log('Wachsende Trefferspuren, Binden, lokale Brandstufen und Entlastung bestanden.')

{
 const {s,e,r,hit,emit,bild}=szene()
 hit('chest',koerper(e,s.t).chest,'pistol',300)
 for(let i=0;i<450;i++){s.t+=1/120;bodyStep(s,e,1/120,emit);weaponStep(s,e,1/120,emit)}
 const p=ruhePose(e)
 const vorher=structuredClone([e.impact.last,e.dead,e.hp,e.drop.gun,s.stats,s.energy])
 const v={x:0,y:-1,z:0}
 assert(!nachwunde52(s,e,p,'head',p.head,v,{id:'m82',load:'soft'}))
 assert(!e.impact.missing.head)
 assert(nachstoss(s,{...p.head,y:p.head.y+1},v,1.5,{id:'m82',load:'normal'},emit))
 assert(e.impact.missing.head&&e.helmetOff&&e.parts.helmet)
 assert.deepEqual([e.impact.last,e.dead,e.hp,e.drop.gun,s.stats,s.energy],vorher)
 assert(validImpact(s,e))
 bild()
 assert(!r.head.visible&&r.extras.get('Kopfbruch')?.visible)
 bild('reduced')
 assert(r.head.visible&&!r.extras.get('Kopfbruch').visible)
}
console.log('Nachtreffer mit unverändertem Trefferkonto, Helm, Kopfbruch und reduzierter Darstellung bestanden.')
