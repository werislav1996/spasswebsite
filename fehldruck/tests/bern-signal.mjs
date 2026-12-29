// Lokale Funktionsproben. Standorte, Funkmeldung und Betäubungen werden hier
// gezielt gesetzt. Die vollständigen Eingabeläufe sind davon unabhängig.
import {anschliessen,bestaetigen} from './bern-schritte.mjs'
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {len,eyes,clear,stand} from '../space.js'
import {bediene,handgriff,verlauf,aufgabe} from '../swiss-einsatz.js'
import {dienstSchritt} from '../swiss-dienst.js'
import {gefahr,stoert} from '../swiss-sender.js'
import {tueren} from '../swiss-wege.js'
import {ai} from '../combat.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {teilbild} from '../swiss-requisiten-bild.js'
import {kulisse} from './bern-kulisse.mjs'

const m=karte('swiss12'),N=m.nodes,p=N.Bildtechnik,dt=1/30,leer=()=>{}
const punkt=({x,y,z})=>({x,y,z})
const start=()=>{const s=newGame(false,m.id);s.difficulty='normal';return s}
function position(s,x,y,z){
 assert(stand(s,x,y,z,.32)&&Math.abs(untergrund(m,x,z,y)-y)<.02,[x,y,z].join('/'))
 Object.assign(s.p,{x,y,z})
}
function laden(s){
 const q=lesen(JSON.stringify(s))
 assert(q,'Spielstand wird akzeptiert')
 assert.deepEqual(q.sw.doors,s.sw.doors)
 assert.deepEqual(q.sw.reserve,s.sw.reserve)
 assert.deepEqual(q.enemies.map(e=>[e.id,e.posten,e.hp,e.amKabel]),s.enemies.map(e=>[e.id,e.posten,e.hp,e.amKabel]))
 assert.equal(q.sw.signal,s.sw.signal)
 return q
}
function takt(s,emit=leer,mitSignal=true){
 s.t+=dt
 tueren(s,dt,emit)
 dienstSchritt(s,m,dt,emit)
 ai(s,dt,emit)
 if(mitSignal)verlauf(s,s.p,{},dt,emit)
}
assert.equal(m.name,'Eidgenosse')
assert.equal(N.Sendehalle,N.Bühne)
assert.deepEqual([N.Glasbrücke,N.Rang,N.Seitentreppe,N.Bühne,N.Seitensteg,p].map(r=>r.y),[15,15,15,12,12,12])
assert.deepEqual(m.doors.filter(d=>d.phase===4).map(d=>N[d.from].code+N[d.to].code),['ad','dg','eh','gh'])
assert.equal(m.props.filter(b=>b.room==='Publikumsfoyer'&&b.type==='fern').length,1)
assert(clear(start(),eyes(N.Seitensteg),{x:95.78,y:16.44,z:13.3}))
assert(clear(start(),eyes(N.Glasbrücke),{x:5.25,y:16.65,z:-2},.01,true))

// Gespeicherte Figuren am alten Antritt und am verschobenen Pult bleiben
// in ihrem Raum. Kein erneutes Auslösen von Tür, Reserve oder Sendeschritt.
for(const [x,y,z] of [[4.25,13.5,11.375],[36.28,12,27.2]]){
 const s=start()
 Object.assign(s.p,{x,y,z,ground:true})
 s.sw.ortsplan=1
 const neu=laden(s)
 assert.equal(neu.sw.ortsplan,3)
 const p=neu.p
 assert(stand(neu,p.x,p.y,p.z,.33))
 assert(Math.abs(untergrund(m,p.x,p.z,p.y)-p.y)<.19)
 if(y===12)assert.equal(p.x,x)
 else assert(p.z>8.75&&p.z<15&&p.x<10.2&&p.y>12)
 assert.equal(neu.sw.phase,1)
 assert.equal(neu.sw.sendeschritt,0)
}
// Das Filmrollenregal ist seit 4.2 versetzt. Der freie Platz daneben
// und die übrigen Daten des Kontrollpunkts dürfen sich nicht ändern.
for(const x of [30.98,31.18,31.92]){
 const s=start()
 Object.assign(s.p,{x,y:12,z:21.7,ground:true})
 s.sw.ortsplan=2
 const neu=laden(s),p=neu.p
 assert.equal(neu.sw.ortsplan,3)
 assert(stand(neu,p.x,p.y,p.z,.33))
 assert.equal(p.z,s.p.z)
 if(x===31.92)assert.deepEqual(p,s.p)
 else assert(Math.abs(p.x-x)<.6&&Math.sign(p.x-x)===Math.sign(x-31.08))
 assert.deepEqual(laden(neu).p,p)
}
{
 const s=start()
 position(s,20.5,12,21.2)
 step(s,{use:true},dt)
 position(s,36.28,12,26.3)
 assert.notEqual(focus(s)?.key,'sendung')
 const saves=[]
 step(s,{use:true},dt,e=>{if(e.type==='swissSave'&&e.beleg)saves.push(e)})
 assert.equal(saves.length,0)
 const neu=laden(s)
 assert.equal(neu.sw.sendeschritt,2)
 assert.equal(teilbild(neu),2)
 neu.sw.unterbruch=true
 assert.equal(teilbild(neu),0)
 assert.equal(teilbild(neu,0,true),2)
 neu.sw.unterbruch=false
 neu.sw.sendeschritt=3
 assert.equal(lesen(JSON.stringify(neu)),null)
}

// Reale Benutzen-Aktion von der Bühnen-, Hof- und Projektorseite.
// Auch seitlich versetzte Zugriffe benötigen kein pixelgenaues Zielen.
for(const [x,z,von] of [[20.5,21.2,'Bühne'],[17.65,24.125,'Hofeingang'],[23.4,24.125,'Projektorgang']]){
 const s=start(),hinweise=[],ausgabe=e=>{if(e.type==='hint')hinweise.push(e.text)}
 assert(!s.sw.connected&&!s.sw.signal&&!teilbild(s))
 for(const d of [-.31,0,.31]){
  position(s,x+(von==='Bühne'?d:0),12,z+(von==='Bühne'?0:d))
  assert(len(s.p,p)<3.6&&clear(s,eyes(s.p),{...p,y:p.y+1.15},.35))
  assert.equal(focus(s).text,'Original einspeisen')
 }
 step(s,{use:true},dt,ausgabe)
 assert(s.sw.connected&&s.sw.phase===5&&!s.sw.unterbruch)
 assert.equal(s.sw.signal,2/3)
 assert.equal(teilbild(s),2)
 assert.equal(teilbild(s,0,true),2)
 const neu=laden(s)
 assert.notEqual(handgriff(neu)?.key,'sendung')
 step(neu,{use:true},dt,ausgabe)
 assert.equal(hinweise.filter(t=>t.includes('Original auf Sendung')).length,1)
 assert.equal(neu.sw.protokoll.filter(e=>e.id==='R3'&&e.aktion.startsWith('Beorderung')).length,1)
}
{
 const s=start()
 for(const [x,z] of [[20.5,18.6],[11.2,23.625]]){
  position(s,x,12,z)
  assert(!clear(s,eyes(s.p),{...p,y:p.y+1.15},.35))
  assert.equal(handgriff(s).key,'tuer')
 }
 // Beide Türen liegen bereits ausser Reichweite. Das Pult prüft die
 // tatsächliche Sichttrennung zusätzlich innerhalb des Greifradius.
 position(s,20.5,12,26.5)
 assert(len(p,s.p)<3.6&&!clear(s,eyes(s.p),{...p,y:p.y+1.15},.35))
 assert.notEqual(handgriff(s)?.key,'sendung')
 const e=s.enemies[0]
 for(const q of s.enemies)if(q!==e)q.stun=200
 Object.assign(e,{x:22.94,y:12,z:18.644})
 assert(stand(s,e.x,e.y,e.z)&&!gefahr(s,p))
 Object.assign(e,{x:p.x,y:p.y,z:p.z-1.7,stall:1.6})
 assert(!gefahr(s,p)&&!stoert(s,p))
 e.stun=200
 assert.equal(bediene(s,'sendung',leer),false)
 anschliessen(s,leer)
 takt(s)
 assert.equal(s.sw.signal,2/3)
 bestaetigen(s,leer)
}

// Früher Besuch am Fernsehwagen, erneuter Besuch nach dem Anschluss
// und Rückkehr zur Buchse dürfen die vier Sitzplätze nicht duplizieren.
{
 let s=start()
 const besuche=()=>{
  position(s,102,12,87)
  step(s,{},dt)
  s=laden(s)
  assert.equal(s.sw.konvoi.filter(v=>v.id==='swiss12/R3').length,1)
  assert.deepEqual(s.enemies.filter(e=>e.sw.reserve==='R3').map(e=>e.id),[38,39,40,41])
 }
 besuche()
 assert(!s.sw.connected&&!s.sw.signal&&!s.sw.abzug)
 position(s,20.5,12,21.2)
 step(s,{use:true},dt)
 assert(s.sw.connected)
 besuche()
 position(s,20.5,12,21.2)
 assert.notEqual(handgriff(s)?.key,'sendung')
 step(s,{use:true},dt)
 assert.equal(s.sw.protokoll.filter(q=>q.id==='R3'&&q.aktion.startsWith('Beorderung')).length,1)
}

// Eine isolierte Fahrt ohne Kabelarbeit prüft alle neun Dienstwege bis
// zum letzten Wegpunkt. Die drei Auslöser bleiben AB, D und signal.
{
 let s=start()
 const ziel=()=>s.enemies.filter(e=>e.sw.rang==='Kommandant')
 assert.deepEqual(s.sw.reserve.map(r=>r.auslöser),['AB','D','signal'])
 assert.deepEqual(Array.from({length:9},(_,i)=>s.enemies.filter(e=>e.group===i+1).length),[6,7,5,6,5,4,3,2,4])
 assert.equal(ziel().length,1)
 const {id,posten}=ziel()[0]
 assert(clear(s,eyes({x:19.5,y:15,z:7.2}),eyes(ziel()[0]),.04,true))
 for(const e of [s.enemies[0],ziel()[0]])Object.assign(e,{state:'combat',spotted:true,lastSeen:s.t,goal:punkt(e),visible:true,ruf:s.t,hit:1})
 anschliessen(s,leer)
 for(let i=0;i<30*103;i++){
  takt(s,leer,false)
  if(i===249){
   assert(ziel()[0].rueckzug&&ziel()[0].befehl>0)
   s=laden(s)
  }
 }
 assert.equal(ziel().length,1)
 assert.equal(ziel()[0].posten,posten)
 const weg=id=>s.sw.protokoll.filter(e=>e.figur===id&&e.aktion.startsWith('Erreicht · ')).map(e=>e.aktion.slice(11))
 assert.deepEqual(weg(id),['Seitensteg','Seitentreppe','Rang'])
 for(const r of s.sw.reserve){
  assert.equal(r.status,'vor Ort')
  for(const i of r.ids)assert.deepEqual(weg(i),r.ziel)
  if(!r.wagen)continue
  const v=s.sw.konvoi.find(v=>v.id===r.wagen)
  assert.equal(len(v,r.id==='R3'?N.Fernsehwagen:N.Endhalt),0)
  assert.equal(v.kurs.length,r.id==='R3'?0:1)
  assert.deepEqual(s.sw.protokoll.filter(q=>q.id===v.id&&q.aktion==='Zu Fuss').map(q=>q.figur),r.ids)
 }
 console.log('Kommandant und letzte Ankünfte (s)',[id,35,37,41].map(i=>[i,+s.enemies[i].angekommen.toFixed(2)]))
}

// Nur R3 bleibt einsatzbereit. Die vier Personen fahren nicht los, sondern
// steigen aus, gehen zum Schaltraum und arbeiten erst am echten Kontakt.
{
 let s=start()
 const meldungen=[],emit=e=>{if(e.type==='hint')meldungen.push(e.text)}
 for(const e of s.enemies)if(e.sw.reserve!=='R3')e.stun=200
 anschliessen(s,emit)
 for(let i=0;i<30*71&&!s.sw.unterbruch;i++){
  const vor=s.sw.signal
  takt(s,emit)
  assert(s.sw.signal<1&&gefahr(s,p))
  if(!s.sw.unterbruch){
   assert.equal(s.sw.signal,vor)
   assert.equal(teilbild(s),2)
   assert(aufgabe(s)[4].includes('Live'))
  }
 }
 const stopp=s.t,signal=s.sw.signal,kontakte=s.enemies.filter(e=>e.amKabel)
 assert.equal(kontakte.length,1)
 const e=kontakte[0]
 assert(e.sw.reserve==='R3'&&len(e,p)<1.24&&Math.abs(e.y-p.y)<.38&&stoert(s,p))
 assert(clear(s,{...e,y:e.y+1.13},{...p,y:p.y+.76},.01))
 assert(aufgabe(s)[4].includes('Kontakt am Sender lösen'))
 s=laden(s)
 s.mode='paused'
 step(s,{},.5,emit)
 assert.equal(s.t,stopp)
 s.mode='play'
 for(let i=0;i<60;i++)takt(s,emit)
 assert(s.sw.unterbruch&&s.sw.signal===signal)
 assert.equal(meldungen.filter(t=>t==='Kontakt am Sender · Kabel lösen').length,1)
 for(const q of s.enemies)if(len(q,p)<1.24)q.stun=200
 takt(s,emit)
 assert(!s.sw.unterbruch&&s.sw.signal===signal)
 assert.equal(meldungen.filter(t=>t==='Bildleitung wieder frei').length,1)
 for(const q of s.enemies)q.stun=200
 takt(s,emit)
 assert.equal(s.sw.signal,2/3)
 bestaetigen(s,emit)
 assert.equal(s.sw.signal,1)
 const erfolg=s.t
 assert.equal(s.sw.sendestart,erfolg)
 assert.equal(s.sw.abzug,undefined)
 assert.equal(meldungen.filter(t=>t.includes('Zur Dachterrasse!')||t.includes('Gegenangriff am Terrassenaufgang!')).length,1)
 assert.equal(s.sw.protokoll.filter(q=>q.id==='R3'&&q.aktion.startsWith('Beorderung')).length,1)
 assert.equal(s.sw.rows.reduce((n,r)=>n+r.acts,0),1)
 for(const [zeit,bild] of [[0,2],[4.69,2],[4.71,2],[9.41,2]]){
  s.t=erfolg+zeit
  assert.equal(teilbild(s),bild)
  s=laden(s)
  assert.equal(teilbild(s),bild)
  assert.equal(s.sw.sendestart,erfolg)
 }
 console.log('R3 isoliert', {kontakt:+stopp.toFixed(3),signal,fortsetzung:+(stopp+61*dt).toFixed(3),erfolg:+erfolg.toFixed(3)})
}

// Ein realer Foyerposten meldet das sichtbare Fernsehgerät. Sein Auftrag
// muss nach der Reaktion bis zum Seitenausgang und durch einen Ladepunkt halten.
{
 let s=start()
 for(const e of s.enemies)if(e.sw.herkunft!=='Publikumsfoyer')e.stun=200
 anschliessen(s,leer)
 bestaetigen(s,leer)
 for(let i=0;i<30*60;i++){
  takt(s)
  if(i===120)s=laden(s)
 }
 const abruf=s.enemies.find(e=>e.sw.herkunft==='Publikumsfoyer'&&e.sw.wache===2)
 const log=s.sw.protokoll.filter(q=>q.aktion==='Übertragung im Foyer')
 assert.equal(log.filter(q=>q.figur===abruf.id).length,1)
 assert.equal(new Set(log.map(q=>q.figur)).size,log.length)
 assert(log.length<3&&s.enemies.every(e=>!e.bildruf||e.sw.herkunft==='Publikumsfoyer'))
 assert(abruf.angekommen>abruf.bildruf&&len(abruf,N.Seitenausgang)<3.5,'Foyerposten erreicht Seitenausgang')
}

// Die Kulisse gegen einen protokollierenden Zeichenkontext betreiben.
// Keine nachgebaute Zeitfunktion und keine Simulation von GPU-Sichtbarkeit.
{
 const {gruppen,bewegt,papier,wagen}=kulisse(m)
 const bild=s=>{
  for(const f of bewegt)f(s)
  const tafeln=gruppen.filter(g=>g.bild&&g.visible)
  assert(tafeln.length>=4&&tafeln.every(g=>g.bild==='R17/'+(teilbild(s)===2?'vergleich':teilbild(s))))
  return papier.map(g=>punkt(g.position))
 }
 const s=start()
 const ruhig=bild(s),parkend=wagen.map(g=>punkt(g.position))
 s.t=54.25;s.sw.connected=true;s.sw.sendeschritt=2;s.sw.signal=2/3
 assert.deepEqual(bild(s),ruhig)
 s.sw.sendeschritt=3;s.sw.signal=1;s.sw.sendestart=s.t
 assert.deepEqual(bild(s),ruhig,'Kein Sprung im ersten Drucktakt')
 s.t+=.05
 const laufend=bild(s)
 assert(laufend.every((p,i)=>p.z>ruhig[i].z&&p.z-ruhig[i].z<.3))
 assert.deepEqual(wagen.map(g=>punkt(g.position)),parkend)
 assert.deepEqual(bild(laden(s)),laufend)
 s.sw.abzug=s.t
 s.t+=6.5
 bild(s)
 assert(wagen.every((g,i)=>g.visible&&g.position.z<parkend[i].z&&g.position.y===21.82))
 assert(parkend.length===4&&s.sw.konvoi.length===2)
 s.t+=40
 bild(s)
 assert(wagen.every(g=>!g.visible))
 delete s.sw.abzug;delete s.sw.sendestart
 assert(bild(laden(s)).every(p=>Number.isFinite(p.y)&&p.z>=22&&p.z<49))
}

for(const technisch of [false,true]){
 let s=start()
 const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const l=lauf(storage),weiter=()=>verlauf(s,s.p,{},dt,leer)
 position(s,184,24,16)
 weiter()
 assert(!s.sw.done&&!s.sw.abzug&&s.mode==='play'&&s.stage<5)
 for(const e of s.enemies)e.stun=200
 position(s,20.5,12,21.2)
 step(s,{use:true},dt)
 assert.equal(s.sw.signal,2/3)
 bestaetigen(s,leer)
 assert(s.sw.signal===1&&s.sw.sendestart===s.t&&s.sw.abzug==null)
 const ort=technisch?N.Seitenausgang:N.Terrassentreppe
 let ab,hoehe=ort.y
 for(let i=0;i<=(technisch?510:215);i++){
  const x=ort.x+(technisch?0:i/10),z=ort.z-(technisch?i/10:0)
  hoehe=untergrund(m,x,z,hoehe)
  position(s,x,hoehe,z)
  s.t+=dt
  weiter()
  if(hoehe<19.55)assert.equal(s.sw.abzug,undefined)
  else{
   if(!ab)ab={t:s.t,x,z,hoehe}
   assert.equal(s.sw.abzug,ab.t)
  }
 }
 assert(ab&&hoehe===24&&!s.sw.done)
 position(s,20.5,12,21.2)
 weiter()
 s=laden(s)
 assert.equal(s.sw.abzug,ab.t)
 const alt=structuredClone(s)
 alt.sw.abzug=alt.sw.sendestart-.01
 assert.equal(lesen(JSON.stringify(alt)),null)
 s.t+=95
 position(s,180.6,24,16)
 weiter()
 assert(!s.sw.done&&s.mode==='play')
 assert(clear(s,eyes(s.p),{x:199.25,y:24.52,z:29},.01,true))
 assert(l.schreibe(s)&&!l.fertig())
 s=lauf(storage).weiter()
 assert.equal(s.sw.abzug,ab.t)
 position(s,180.8,24,16)
 weiter()
 assert.equal(s.mode,'report')
 assert(s.sw.done&&s.sw.phase===6&&s.sw.rows[5].end===m.exit.name)
 assert.equal(s.sw.rows.length,6)
 const probe=structuredClone(s),vorher=[...db]
 probe.sw.probe=true
 const test=l.ziel(probe)
 assert(test.probe&&!l.fertig()&&!l.bericht(12)&&!l.naechste(test))
 assert.deepEqual([...db],vorher)
 const sieg=l.ziel(s)
 assert.equal(l.naechste(sieg),null)
 assert(l.fertig()&&l.bericht(12).rows.length===6)
 const fertig=[...db]
 l.ziel(probe)
 assert.deepEqual([...db],fertig)
 console.log('Auslösung auf der Treppe, Stichprobe alle 10 cm',ort.name,ab)
}
