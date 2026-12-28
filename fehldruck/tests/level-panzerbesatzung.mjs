// #07 · Modell, IR, Visier und Trefferauswahl benutzen die laufende Sitzzuordnung.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {newGame} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {active,aimHit,injure,fireBack} from '../combat.js'
import {achse,lokal,sitz,fahrzeugMasse,fuhrparkSperre,wrackKontur} from '../swiss-fuhrpark.js'
import {inDeckung,vorOrt} from '../swiss-fahrzeugrahmen.js'
import {ausladen,abfahrt,einschlagWagen,konvoiSchritt} from '../swiss-konvoi.js'
import {move,len,stand} from '../space.js'
import {talSchritt} from '../swiss-adlerauge-tal.js'
import {talTreffer} from '../swiss-adlerauge-fahrzeuge.js'
const stumm=()=>{}
globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:()=>({width:100})},{get:(o,k)=>o[k]||stumm})})}
const {cast}=await import('../actors.js')
const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const neu=id=>{const s=newGame(false,id);s.difficulty='normal';return s}
const laden=s=>{const q=lesen(JSON.stringify(s));assert(q,'Spielstand '+s.op);return q}
const gepanzert=v=>v.kind==='apc'||v.kind==='tank'
const rund=p=>[p.x,p.y,p.z].map(n=>+n.toFixed(3))
function beleg(e,v){
 console.log(v.id,'Figur',e.id,'Sitz',e.seat,'Welt',rund(e),'lokal',rund(lokal(v,e)),
  'Ausstieg',v.ausstieg?.figur===e.id?v.ausstieg.u.toFixed(3):'–',v.zustand)
}
const kamera=new THREE.PerspectiveCamera(64,16/9,.05,1600)
function bild(crew,s,v){
 const sitz=s.sw.seat
 for(const [x,z,y,fov] of [[0,-12,1.6,72],[0,12,2,72],[-8,0,2,35],[8,0,2,17],[0,0,150,9]]){
  const p=achse(v,x,z,y)
  kamera.position.set(p.x,p.y,p.z);kamera.lookAt(v.x,v.y+1,v.z)
  kamera.fov=fov;kamera.updateProjectionMatrix();kamera.updateMatrixWorld(true)
  s.sw.seat=y>100?'ac':null
  crew.update(s,1/60,{camera:kamera,viewHeight:768})
  for(const i of v.sitze){
   const rig=crew.rigs[i],e=s.enemies[i]
   assert.equal(rig.root.visible,!inDeckung(s,e)&&!e.escaped,'Rig '+v.id+'/'+i)
   if(!inDeckung(s,e))continue
   assert(!rig.loot.visible&&!rig.second?.loot.visible&&!rig.lamp?.visible&&!rig.shadow?.visible)
   assert(!rig.root.userData.ir)
   let teile=0
   rig.root.traverseVisible(o=>{if(o.isMesh||o.isLight)teile++})
   assert.equal(teile,0)
  }
 }
 s.sw.seat=sitz
}
let count=0,personen=0
for(const id of ['swiss06','swiss10','swiss11','swiss13']){
 const s=laden(neu(id)),crew=cast(new THREE.Scene(),bilder,s)
 for(const v of s.sw.konvoi.filter(gepanzert)){
  count++;bild(crew,s,v)
  if(!vorOrt(v)){
   for(const i of v.sitze)assert(inDeckung(s,s.enemies[i]))
   abfahrt(s,v,stumm)
   assert(vorOrt(v),v.id)
   bild(crew,s,v)
  }
  for(const i of v.sitze){
   personen++
   const e=s.enemies[i];beleg(e,v)
   assert(inDeckung(s,e)&&!active(s,e))
   assert(len(e,sitz(v,e.seat))<.01)
   assert(!inDeckung(s,{...e,id:-1}),'Nur wirkliche Sitzinhaber')
  }
  for(const o of s.enemies.filter(e=>!e.board&&e.hp&&!e.escaped)){
   assert(!fuhrparkSperre(s,false).some(b=>b.fahrzeug===v.id&&b.test(o.x,o.y,o.z,.32,1.75)),'Start in der Wanne '+o.id)
  }
  const q=structuredClone(s),w=q.sw.konvoi.find(p=>p.id===v.id)
  // Freie Prüflage über der Karte mit echten Hüllen und Treffervolumen.
  Object.assign(w,{x:30,y:300,z:60,speed:7.6})
  for(const a of [.38,1.7,-2.9]){
   w.yaw=a;w.turret=-a;w.y+=.36;w.x+=.62;q.t+=1/30
   for(const i of w.sitze)Object.assign(q.enemies[i],sitz(w,q.enemies[i].seat))
   bild(crew,q,w)
   // Freier Posten hinter derselben Wanne. Unveränderter Sitzstatus,
   // sichtbar und von der nahen Seite treffbar, von der Gegenseite gedeckt.
   const wach=q.enemies.find(e=>!e.board&&active(q,e)&&!e.shield)
   assert(wach)
   Object.assign(wach,achse(w,4.8,0))
   const strahl=(x,dx)=>aimHit(q,achse(w,x,0,1.04),
    {x:dx*Math.cos(w.yaw),y:0,z:dx*Math.sin(w.yaw)},25)
   assert.equal(strahl(10,-1).victim?.id,wach.id)
   assert.equal(strahl(-10,1).body?.fahrzeug,w.id)
   Object.assign(wach,achse(w,20,0))
   for(const i of w.sitze){
    const e=q.enemies[i],ziel={...e,y:e.y+1.06}
    for(const [x,z,y] of [[0,-10,1.4],[0,10,1.9],[-11,0,1.75],[11,0,1.75],[0,0,16]]){
     const start=achse(w,x,z,y),d=len(start,ziel)
     const hit=aimHit(q,start,{x:(ziel.x-start.x)/d,y:(ziel.y-start.y)/d,z:(ziel.z-start.z)/d},d+2)
     assert.equal(hit.victim,null)
     assert.equal(hit.body?.fahrzeug,w.id)
    }
   }
  }
  const fall=laden(s),wrack=fall.sw.konvoi.find(o=>o.id===v.id)
  abfahrt(fall,wrack,stumm)
  assert(einschlagWagen(fall,v.id,4000,stumm,'rocket'))
  assert.equal(wrack.hp,0);assert.equal(wrack.zustand,'Wrack')
  bild(crew,fall,wrack)
  if(id!=='swiss13')laden(fall)
 }
 for(const v of s.sw.konvoi.filter(v=>!gepanzert(v)))for(const i of v.sitze)
  assert.equal(inDeckung(s,s.enemies[i]),!vorOrt(v),v.id)
}
assert.equal(count,17)
console.log(count,'gepanzert,',personen,'Sitze geprüft')
// Im regulären Einsatz bleiben die Panzer besetzt. Die Öffnungsphase
// wird zusätzlich über dieselbe Tür-, Sitz- und Speicherlogik angestossen.
for(const kind of ['tank','apc']){
 let s=neu('swiss11')
 const crew=cast(new THREE.Scene(),bilder,s),typ=()=>s.sw.konvoi.find(v=>v.kind===kind)
 let v=typ()
 Object.assign(v,{zustand:'öffnen',start:s.t,stand:s.t,speed:0,door:1})
 const i=v.sitze[0],anzahl=s.enemies.length
 for(const u of [.1,.64,.95]){
  s.t+=1
  ausladen(s,v,(u-(v.ausstieg?.u||0))*(v.ausstieg?.dauer||1),stumm)
  s=laden(s);v=typ()
  const e=s.enemies[i];beleg(e,v);bild(crew,s,v)
  assert.equal(inDeckung(s,e),u<.95)
  assert.equal(active(s,e),u===.95)
  assert.equal(e.board,v.id)
 }
 const fall=laden(s),w=fall.sw.konvoi.find(o=>o.id===v.id)
 einschlagWagen(fall,w.id,4000,stumm,'rocket')
 for(let j=0;j<20;j++){fall.t+=1/60;konvoiSchritt(fall,1/60,stumm,injure,fireBack)}
 assert(!fall.enemies[i].board&&fall.enemies[i].ausstieg)
 laden(fall)
 s.t+=.2;ausladen(s,v,.2,stumm)
 assert.equal(s.enemies.length,anzahl)
 assert(!s.enemies[i].board&&s.enemies[i].ausstieg)
 s=laden(s);bild(crew,s,typ())
}
// Ein Fussgänger läuft gegen die gedrehte Seitenwand. Beim eigenen Panzer
// bleibt die Fahrwerkprobe frei, die Wache trifft auf dieselbe Aussenkante.
for(const eigen of [false,true]){
 const s=neu('swiss11'),v=eigen?s.sw.ride.flotte[0]:s.sw.konvoi.find(q=>q.kind==='tank')
 const e=s.enemies.find(q=>q.hp&&!q.board)
 Object.assign(v,{x:173,z:24,y:6,yaw:.46,turret:-1})
 if(eigen)s.sw.seat=v.id
 wrackKontur(s)
 Object.assign(e,achse(v,3.4,0))
 assert(stand(s,e.x,e.y,e.z))
 for(let j=0;j<90;j++)move(s,e,-.065*Math.cos(v.yaw),-.065*Math.sin(v.yaw),.32)
 const a=lokal(v,e).x-fahrzeugMasse(v.kind).w/2
 assert(a>.31&&a<.42,'Fussgängerabstand '+a)
 assert(!inDeckung(s,e))
 console.log(eigen?'Eigene Wanne':'Gegnerwanne','Abstand',a.toFixed(3))
}

// Separater Talprüfstand. Der Zug steuert die Anfahrten. Bediener werden
// nach vier Sekunden Sperrzeit stillgelegt, damit beide APC den Hin- und
// Rückweg unter der normalen Fahrsteuerung abfahren.
{
 const s=neu('swiss13'),q=s.sw.adlerauge.zug
 const wagen=s.sw.konvoi.filter(gepanzert)
 let abstand=Infinity
 s.sw.phase=3
 for(let j=0;j<210*60;j++){
  s.t+=1/60;talSchritt(s,1/60)
  if(q.alarm?.rest<14)for(const i of q.alarm.quellen){
   if(typeof i==='number')s.enemies[i].stun=s.t+210
   else talTreffer(s,s.sw.konvoi.find(w=>w.id===i),140,stumm,'m82')
  }
  for(const v of wagen)if(!v.escaped){
   for(const i of v.sitze)assert(inDeckung(s,s.enemies[i]))
   const m=fahrzeugMasse(v.kind)
   for(const e of s.enemies)if(e.hp&&!e.escaped&&!e.board){
    const r=lokal(v,e)
    if(r.y>m.h||r.y< -1.78)continue
    abstand=Math.min(abstand,Math.hypot(Math.max(Math.abs(r.x)-m.w/2,0),Math.max(Math.abs(r.z)-m.d/2,0)))
   }
  }
 }
 assert(wagen.every(v=>v.escaped&&v.strecke>200))
 assert(Number.isFinite(abstand)&&abstand>.36)
 console.log('Adlerauge · kleinster Fussgängerabstand',abstand.toFixed(3),'m')
}
