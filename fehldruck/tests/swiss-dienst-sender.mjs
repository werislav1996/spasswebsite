// Die Einzelprobe isoliert die Anfahrt. Der abschliessende Abwehrlauf nutzt
// ausschliesslich Spieleingaben. Ein neutrales Auge an der Buchse erfasst die
// erste unverdeckte Sichtlinie zum Trupp, unabhängig von Martins Blickrichtung.
import {anschliessen,bestaetigen} from './bern-schritte.mjs'
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {dienstSchritt,gefahr} from '../swiss-dienst.js'
import {bediene,verlauf} from '../swiss-einsatz.js'
import {tueren} from '../swiss-wege.js'
import {lesen} from '../swiss-lauf.js'
import {ai} from '../combat.js'
import {len,eyes,clear,stand as begehbar} from '../space.js'
import {spielen} from './swiss-weg.mjs'
const leer=()=>{},dt=1/30
const start=n=>{const s=newGame(false,'swiss'+String(n).padStart(2,'0'));s.difficulty='normal';return s}
const runde=(s,m)=>{
 s.t+=dt
 tueren(s,dt,leer);dienstSchritt(s,m,dt,leer);ai(s,dt,leer)
 verlauf(s,s.p,{},dt,leer)
}
const z=q=>q==null?null:+q.toFixed(2)
for(const n of [5,12]){
 let s=start(n)
 const m=karte(s.op),p=m.nodes[n===5?'Bildwagen':'Bildtechnik']
 const sicht=e=>e.hp>0&&!e.board&&len(e,p)<=36&&clear(s,eyes(p),eyes(e),.03,true)
 for(const e of s.enemies)if(e.sw.reserve!=='R3')e.stun=200
 anschliessen(s,leer)
 let gesehen
 for(let i=0;i<30*70&&!s.sw.unterbruch;i++){
  runde(s,m)
  if(gesehen==null&&s.enemies.some(e=>e.sw.reserve==='R3'&&sicht(e)))gesehen=s.t
  assert(s.sw.signal<1,'Vorzeitiges Ende trotz laufender Anfahrt')
 }
 const e=s.enemies.find(e=>e.amKabel),stopp=s.t,stand=s.sw.signal
 assert(e&&e.sw.reserve==='R3'&&len(p,e)<1.25&&e.ausstieg<stopp)
 assert(gesehen<stopp&&stand>.1)
 assert(Math.abs(stand-(n===5?(stopp-dt)/65:1/3))<.00001)
 const vorher=s.enemies.map(e=>e.posten)
 s=lesen(JSON.stringify(s));assert(s)
 assert.deepEqual(s.enemies.map(e=>e.posten),vorher)
 // Ohne Gegenwehr blockiert die Bedientätigkeit auch nach dem Laden.
 for(let j=0;j<60;j++)runde(s,m)
 assert(s.sw.unterbruch&&s.sw.signal===stand)
 assert.equal(s.sw.protokoll.filter(q=>q.aktion==='Eingriff am Anschluss').length,1)
 const abwehr=s.enemies.filter(e=>e.sw.reserve==='R3'&&len(e,p)<1.25)
 assert(abwehr.length)
 for(const e of abwehr)e.stun=200
 runde(s,m)
 const wieder=s.t
 assert(!s.sw.unterbruch&&(n===5?s.sw.signal>stand:s.sw.signal===stand))
 for(const e of s.enemies)e.stun=200
 runde(s,m)
 if(n===12)bestaetigen(s,leer)
 assert.equal(s.sw.signal,1)
 assert.equal(s.sw.rows.reduce((n,q)=>n+q.acts,0),n===5?1:2)
 assert(lesen(JSON.stringify(s)))
 console.log(s.op,'R3 allein',JSON.stringify({anschluss:0,sicht:z(gesehen),eingriff:z(e.amKabel),unterbruch:z(stopp),wieder:z(wieder),ende:z(s.t),posten:e.posten}))
 // Eine nicht fahrende Bestellung weit hinter den Wänden zählt nicht.
 const weg=start(n),r=weg.sw.reserve[2]
 for(const e of weg.enemies)if(e.sw.reserve!=='R3')e.stun=200
 r.status='bestellt';r.ruf=0
 anschliessen(weg,leer)
 assert(!gefahr(weg,p))
 runde(weg,m)
 assert.equal(weg.sw.signal,n===5?1:1/3)
 // Ein dauerhaft festgesetzter Wachposten bremst keinen Bildteil.
 const block=start(n),wache=block.enemies[0]
 for(const e of block.enemies)if(e!==wache)e.stun=200
 Object.assign(wache,{x:p.x,y:p.y,z:p.z+1.63,stall:1.6})
 assert(!gefahr(block,p))
 if(n===12){
  // Bühne und Bildtechnik grenzen real aneinander. Die Trennung liegt
  // zwischen zwei begehbaren Stellen in derselben Höhe.
  Object.assign(wache,{x:22.94,y:12,z:18.644,stall:0})
  assert(begehbar(block,wache.x,wache.y,wache.z,.34))
  assert(len(p,wache)<6.1&&!clear(block,eyes(p),eyes(wache)))
  assert(!gefahr(block,p))
  const foyer=start(n)
  for(const e of foyer.enemies)if(e.sw.herkunft!=='Publikumsfoyer')e.stun=200
  anschliessen(foyer,leer)
  bestaetigen(foyer,leer,0)
  for(let i=0;i<30*60;i++)runde(foyer,m)
  assert(foyer.sw.signal===1)
  const abruf=foyer.enemies.find(e=>e.bildruf&&e.sw.wache===2)
  assert(abruf&&abruf.angekommen>abruf.bildruf&&len(abruf,m.nodes.Seitenausgang)<3.5)
  assert(lesen(JSON.stringify(foyer)))
 }
 if(process.argv.includes('--isoliert'))continue
 const echt=start(n),zeit={}
 const ergebnis=spielen(echt,0,(_,q)=>{
  if(!q.sw.connected)return
  zeit.anschluss??=q.t
  if(zeit.sicht==null&&q.enemies.some(e=>e.hp>0&&!e.board&&e.einsatz&&len(p,e)<=36&&clear(q,eyes(p),eyes(e),.03,true)))zeit.sicht=z(q.t)
  if(q.sw.unterbruch)zeit.unterbruch??=z(q.t)
  if(q.sw.signal===1)zeit.ende??=z(q.t)
 })
 zeit.anschluss=z(zeit.anschluss)
 zeit.eingriff=z(echt.sw.protokoll.find(q=>q.aktion==='Eingriff am Anschluss')?.t)
 zeit.wieder=z(echt.sw.protokoll.find(q=>q.aktion==='Fortsetzung')?.t)
 assert(echt.sw.done&&echt.sw.signal===1&&zeit.ende>=zeit.anschluss)
 console.log(echt.op,'Abwehr',JSON.stringify(zeit),ergebnis.sekunden,'s')
}
