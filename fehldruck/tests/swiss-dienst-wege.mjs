// Eingänge wie Funkmeldungen, Motoren und Kamerastecker werden als einzelne
// Ereignisse gestellt. Die Figuren, Wege, Fahrzeuge, Türen und Zeit sind real.
// tests/swiss-weg.mjs prüft separat die vollständige Spielersteuerung.
import assert from 'node:assert/strict'
import {schreiber} from './swiss-dienst-spur.mjs'
import {newGame} from '../mission.js'
import {ai,injure,notice} from '../combat.js'
import {len,dist,add,vec,eyes,face,stand} from '../space.js'
import {karte} from '../swiss-karte.js'
import {tueren,tuerGriff,türziel,weg} from '../swiss-wege.js'
import {dienstSchritt,uebergabe,validGeleit,validSwissDienst,gefahr} from '../swiss-dienst.js'
import {sitz,ausstieg} from '../swiss-fuhrpark.js'
import {abfahrt,transportTreffer} from '../swiss-konvoi.js'
import {bediene,verlauf} from '../swiss-einsatz.js'
import {lesen} from '../swiss-lauf.js'
const stumm=()=>{},punkt=({x,y,z})=>({x,y,z})
const sitzer=(s,n)=>s.sw.reserve[n-1].ids.map(i=>s.enemies[i])
const wagen=(s,n)=>s.sw.konvoi.find(v=>v.id===s.sw.reserve[n-1].wagen)
function start(n,carry=[]){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'),2,carry)
 s.difficulty='normal'
 return s
}
function lauf(s,sek,probe,dt=1/30){
 const m=karte(s.op)
 for(let i=0;i<Math.round(sek/dt);i++){
  s.t+=dt;tueren(s,dt,stumm);dienstSchritt(s,m,dt,stumm);ai(s,dt,stumm)
  if(probe)probe(i)
 }
}
function laden(s){
 const neu=lesen(JSON.stringify(s))
 assert(neu,s.op+' · Zwischenstand')
 assert.deepEqual(s.enemies.map(e=>e.posten),neu.enemies.map(e=>e.posten))
 assert.deepEqual(s.sw.protokoll,neu.sw.protokoll)
 return neu
}
function ruf(s,k){
 const r=s.sw.reserve[k-1],a=r.auslöser,m=karte(s.op)
 if(s.sw.dienstVersion===3&&s.sw.n===6&&k===2){
  // Die V3-Fähre reagiert auf die Hafeneinfahrt, unabhängig von den
  // Funkmeldungen des Personals am Kai. Nur den Fahrbefehl auslösen.
  s.sw.belegt='heli'
  s.sw.ride.flotte.find(q=>q.id==='heli').pave.zeit=wagen(s,2).los
  return
 }
 if(/^[A-F]+$/.test(a)){
  const g='ABCDEF'.indexOf(a[0])+1
  const e=s.enemies.find(e=>e.group===g&&e.kind==='radio')||s.enemies.find(e=>e.group===g&&!e.board)||s.enemies.find(e=>e.group===g)
  Object.assign(e,{state:'combat',spotted:true,lastSeen:s.t,goal:punkt(e),visible:true,ruf:s.t})
 }else if(a==='halle')notice(s,m.nodes.Servicehalle,31)
 else if(a==='schlaf')notice(s,m.nodes.Galerie,30)
 else if(a==='turm')notice(s,m.nodes.Treppenturm,25)
 else if(a==='sicht'){
  const fahrer=sitzer(s,k)[0]
  Object.assign(s.p,add(fahrer,vec(fahrer.yaw),18))
 }else if(a==='fracht')s.sw.fracht=true
 else if(a==='signal')s.sw.connected=true
 else if(a==='landung')s.sw.passed.heli=true
 else if(a==='lift')s.sw.ride.flotte.find(q=>q.id==='lift').state='ruf'
 else if(a==='start')s.sw.seat=s.sw.belegt='heli'
 else if(a==='fahrt')s.sw.seat='tank'
 else if(a==='abzug')s.sw.belegt='ac'
 else assert.fail(s.op+' · Unbekanntes Ereignis '+a)
}
function aus(s,e){
 injure(s,e,999,eyes(e),'m82',stumm,{owner:'player',direct:true})
 assert.equal(e.hp,0)
}
function folge(s,v,schritte){
 const log=s.sw.protokoll.filter(p=>p.id===v.id)
 let i=-1
 for(const q of schritte){
  const j=log.findIndex((a,n)=>n>i&&a.aktion===q)
  assert(j>i,v.id+' · '+q)
  i=j
 }
 return log
}
const offen=s=>s.sw.protokoll.filter(q=>q.aktion.startsWith('Beorderung'))
const wahl=process.argv[2]?.split(',').map(Number)
const dabei=n=>!wahl||wahl.includes(n)
// Zwei Schüsse gegenüberliegender Posten. Der zweite ist für die bereits
// alarmierte Streife schwächer. Rauch trennt die drei Wachen vom Spieler.
if(dabei(1))for(const ausfall of [false,true]){
 const s=start(1),m=karte(s.op),q=m.doors[8],d=s.sw.doors[8]
 s.difficulty='hard'
 const trupp=[2,5,11].map(i=>s.enemies[i]),[a,b,c]=trupp
 for(const o of s.enemies)if(!trupp.includes(o))o.drillAbsent=true
 for(const [i,o] of trupp.entries()){
  Object.assign(o,{x:[7.49,9,2.49][i],y:12,z:10.56})
  assert(stand(s,o.x,o.y,o.z,.3))
 }
 Object.assign(s.p,{x:3.32,y:12,z:11.5})
 s.p.yaw=face(s.p,q)
 for(const x of [5,7])s.clouds.push({x,y:12,z:10.56,until:40})
 notice(s,m.nodes.Treppenhaus,135,false,'shot',c.id)
 notice(s,m.nodes.Stockflur,41,false,'shot',a.id)
 assert(a.goal.x<q.x&&b.goal.x<q.x&&c.goal.x>q.x)
 let zu,unterbrochen
 const durch=[],min=1/30
 for(let i=0;i<240;i++){
  const vor=trupp.map(o=>o.x)
  s.t+=min;tueren(s,min,stumm);ai(s,min,stumm)
  if(ausfall&&c.klinke&&!unterbrochen){
   c.stun=s.t+8;unterbrochen=true
   b.limpUntil=s.t+7
  }
  if(!ausfall&&!zu&&a.x<q.x-.63){
   assert(b.x>q.x+.55&&türziel(s)?.extra===8)
   tuerGriff(s,{use:true},türziel,min,stumm,notice)
   assert.equal(d.ziel,0)
   zu=s.t
  }
  for(const [j,o] of trupp.entries()){
   if((o.x-q.x)*(vor[j]-q.x)>=0)continue
   assert(d.open>.89&&Math.abs(o.z-q.z)<q.d/2)
   durch.push({id:o.id,t:s.t})
  }
  if(durch.length===(ausfall?2:3))break
 }
 const oeffner=s.sw.protokoll.filter(q=>q.aktion==='Tür 8')
 if(ausfall){
  assert(unterbrochen)
  assert.deepEqual(oeffner.map(o=>o.figur),[a.id])
  assert.deepEqual(durch.map(o=>o.id),[a.id,b.id])
 }else{
  assert.deepEqual(oeffner.map(o=>o.figur),[c.id,b.id])
  assert.deepEqual(durch.map(o=>o.id),[c.id,a.id,b.id])
  assert(oeffner[1].t>zu+.21)
 }
 assert(durch.every((o,i)=>!i||o.t-durch[i-1].t>.42))
 console.log('Zürich · Tür 8',ausfall?'Öffner ausgefallen, Nachfolger hinkt':'Gegenverkehr und erneutes Schliessen',durch)
}
if(dabei(1))for(const sperre of ['blocked','locked']){
 const s=start(1),m=karte(s.op),e=s.enemies[2],d=s.sw.doors[9]
 for(const o of s.enemies)if(o!==e)o.drillAbsent=true
 Object.assign(e,punkt(m.nodes.Stockflur))
 d[sperre]=true
 notice(s,m.nodes.Nachbarwohnung,80,false,'shot',-1)
 assert(e.spur?.hinweis)
 lauf(s,7)
 assert(!d.open&&e.x<11.38&&e.spur?.suche?.sichern)
 assert(!s.sw.protokoll.some(p=>p.aktion==='Tür 9'))
 assert(laden(s).sw.doors[9][sperre])
}
for(const [n,von,nach] of [[6,'Bootshaus','See'],[9,'Talperron','Bergperron']])if(dabei(n)){
 const s=start(n),m=karte(s.op)
 assert.deepEqual(weg(s,m.nodes[von],m.nodes[nach],true),[],von+' · keine Fussverbindung')
}
if(dabei(8)){
 const s=start(8),m=karte(s.op),e=s.enemies[2],korb=m.nodes.Lastenlift,ziel=m.nodes['Lift oben']
 for(const o of s.enemies)if(o!==e)o.drillAbsent=true
 Object.assign(e,punkt(korb))
 const folge=weg(s,e,ziel,true)
 assert(folge.some(p=>len(p,m.nodes.Bergportal)<.05))
 notice(s,ziel,220,false,'explosion',-1)
 lauf(s,9)
 assert(e.spur?.suche?.sichern&&e.y===korb.y&&len(e,korb)<3)
 assert(!s.sw.seat&&!s.sw.belegt)
 console.log('Réduit · blockierter Lift, letzte erreichbare Seite gesichert')
}
for(let n=1;n<=12;n++){
 if(!dabei(n))continue
 const s=start(n),m=karte(s.op)
 const nah=Math.min(...s.enemies.map(q=>len(s.p,q)))
 assert(n===1||nah>7.05,s.op+' · erster Posten '+nah)
 lauf(s,12)
 assert(s.p.hp===100&&!s.stats.detections&&!s.stats.alarms,s.op+' · Orientierung')
 assert(s.sw.reserve.every(r=>r.status==='bereit'))
 if(n===1)continue // ausführliche 120-Hz-Probe in swiss-dienst.mjs
 const spur=schreiber(s,'reserve')
 const leute=s.enemies.map(e=>e.posten),ab=s.t,weg=s.enemies.map(punkt)
 for(let nr=1;nr<=3;nr++)ruf(s,nr)
 if(n===3){
  // Im Moment des Sichtkontakts befindet sich die Testkamera vor dem
  // Fahrer. Danach ist die Kreuzung für das einbiegende Fahrzeug frei.
  lauf(s,1/30);Object.assign(s.p,punkt(m.start))
 }
 if(n===12){
  const e=s.enemies.find(e=>e.sw.rang)
  Object.assign(e,{state:'combat',hit:s.t,lastSeen:s.t,spotted:true})
 }
 const zeit=[0,0,70,110,92,75,110,60,171,165,105,90,110][n]
 lauf(s,zeit,i=>{
  spur?.takte(s)
  if(i===240||i===390)s.p.yaw+=Math.PI
  if(n===10&&i%70===0){
   const ac=s.sw.ride.flotte.find(v=>v.id==='ac')
   ac.zoom=!ac.zoom;ac.look=!ac.look
  }
  if(n===6||n===9){
   const modell=n===6?'boat':'heli',fahrzeuge=s.sw.konvoi.filter(v=>v.kind===modell)
   for(const v of fahrzeuge)for(const q of fahrzeuge)if(q!==v)assert(len(q,v)>(n===6?7:12))
  }
  assert.equal(s.enemies.length,leute.length)
  for(const r of s.sw.reserve)for(const id of r.ids){
   const e=s.enemies[id]
   assert.equal(e.posten,leute[id])
   const delta=len(e,weg[id])
   assert(delta<(e.board?1.86:.58),e.posten+' · Positionswechsel '+delta+' bei '+s.t)
   weg[id]=punkt(e)
   if(e.board){
    const v=wagen(s,r.nr)
    if(v.ausstieg?.figur!==id)assert(len(sitz(v,e.seat),e)<.005,v.id+' · Sitz')
   }
  }
 })
 assert.equal(offen(s).length,3,s.op+' · Meldezahl')
 assert(validSwissDienst(s,m),s.op+' · Dienstzustand')
 for(const r of s.sw.reserve){
  assert.equal(r.status,'vor Ort',s.op+'/'+r.id)
  for(const id of r.ids){
   const e=s.enemies[id]
   if(n===10&&r.nr===2&&id===r.ids[0]){assert(e.board===r.wagen);continue}
   assert(e.angekommen>r.ruf,e.posten+' · letzte Wegstelle')
  }
  const v=wagen(s,r.nr)
  if(!v||v.bleiben||v.weiter)continue
  const log=folge(s,v,['Abfahrt','Halt','Tür offen','Ausstieg','Zu Fuss'])
  const figuren=log.filter(q=>q.aktion==='Zu Fuss').map(q=>q.figur)
  assert.deepEqual(figuren,v.pilot?v.sitze.slice(1):v.sitze)
 }
 if(n===2){
  const v=wagen(s,3)
  assert(len(v.ursprung,m.nodes.Busgarage)<.01&&v.strecke>59&&len(v,m.nodes.Busbucht)<.01)
  for(const e of sitzer(s,3))assert(len(e,m.nodes.Standplatz)<3.75)
 }
 if(n===3){
  const v=wagen(s,1)
  assert(v.fahrt===v.kurs.length&&v.strecke>75,'Vollständiger Einfädelweg')
 }
 if(n===6){
  const boot=wagen(s,1)
  const wasserweg=boot.kurs.reduce((m,q,i)=>m+len(q,boot.kurs[i-1]||boot.ursprung),0)
  assert(boot.bootstor===1&&wasserweg>850&&Math.abs(boot.strecke-wasserweg)<.01&&boot.fahrt===boot.kurs.length)
  folge(s,boot,['Abfahrt','Bootstor offen','Halt'])
  const v=wagen(s,2)
  assert(Math.abs(ausstieg(v,1).x-(m.nodes.Kaimauer.x-m.nodes.Kaimauer.w/2))<2.4)
 }
 if(n===7){const v=wagen(s,2);assert(v.strecke>60&&v.ursprung.y-v.y>5&&v.fahrt===v.kurs.length)}
 if(n===8){
  const d=m.doors.find(q=>q.to==='Schichtzimmer'||q.from==='Schichtzimmer')
  assert(d&&s.sw.doors[d.id].open>.9)
  const ziele=sitzer(s,3)
  assert(len(ziele[0],m.nodes.Regie)<3)
  for(const e of ziele.slice(1)){
   assert(e.y>11.9&&len(e,m.nodes['Lift oben'])<8)
   const folge=s.sw.protokoll.filter(q=>q.figur===e.id&&q.aktion.startsWith('Erreicht')).map(q=>q.aktion.slice(11))
   assert.deepEqual(folge,['Nottreppe','Schnittplatz','Filmarchiv','Bergportal','Lift oben'])
  }
 }
 if(n===9)assert(wagen(s,3).strecke>2000)
 if(n===10)assert.equal(uebergabe(s).length,2)
 if(n===12){
  for(const e of sitzer(s,3)){
   const orte=s.sw.protokoll.filter(q=>q.figur===e.id&&q.aktion.startsWith('Erreicht')).map(q=>q.aktion.slice(11))
   assert.deepEqual(orte,['Auslage','Schaltraum','Projektorgang','Bildtechnik','Publikumsfoyer'])
  }
  const chef=s.enemies.find(e=>e.sw.rang)
  assert(chef.rueckzug&&!chef.sw.reserve&&len(chef,m.nodes.Rang)<2)
 }
 spur?.schreibe(s)
 const zeiten=s.sw.reserve.map(r=>r.id+' '+(r.ankunft-ab).toFixed(1)+' s')
 for(let k=1;k<=3;k++)if(k!==1||n!==3)ruf(s,k)
 lauf(s,.2)
 assert.equal(offen(s).length,3)
 console.log(s.op,'· erste Ankunft nach',zeiten.join(' / '))
}

// Ausfall, Sichtverlust und tatsächliche Blockaden sind unabhängige Versuche.
if(dabei(3)){
 const s=start(3),m=karte(s.op),v=wagen(s,1)
 Object.assign(s.p,punkt(m.nodes.Uferkurve))
 lauf(s,10)
 assert(!v.strecke&&v.zustand==='bereit'&&v.y===m.nodes.Querstrasse.y)
 const bus=wagen(s,2)
 Object.assign(s.p,punkt(ausstieg(bus,0)));ruf(s,2);lauf(s,3)
 assert(bus.blockiert&&sitzer(s,2).every(e=>e.board===bus.id))
}
for(const n of [5,12])if(dabei(n)){
 const leer=start(n),m=karte(leer.op)
 const ziel=m.nodes[n===5?'Bildwagen':'Bildtechnik']
 // Isolierte Variante ohne Gegenwehr. Mit dem Fahrbefehl die schon
 // vorhandene Besatzung vor den gezielten Testtreffern freigeben.
 for(const v of leer.sw.konvoi)abfahrt(leer,v,stumm)
 for(const e of leer.enemies)aus(leer,e)
 const punkte=[leer.energy,leer.stats.kills]
 anschliessen(leer,stumm)
 lauf(leer,.2)
 assert.equal(leer.sw.reserve[2].status,'ausgefallen')
 assert(!wagen(leer,3).strecke&&!gefahr(leer,ziel))
 verlauf(leer,leer.p,{},1/120,stumm)
 assert.equal(leer.sw.signal,n===5?1:1/3)
 const neu=laden(leer)
 bediene(neu,'sendung',stumm);lauf(neu,1)
 assert.deepEqual([neu.energy,neu.stats.kills],punkte)
 assert(neu.enemies.every(e=>!e.hp))
 const spät=start(n),v=wagen(spät,3)
 const block=v.kurs.at(-1)||v
 // Für die Blockade wird die örtliche Wache vorher ausgeschaltet.
 for(const e of spät.enemies)if(!e.sw.reserve&&len(block,e)<69)aus(spät,e)
 anschliessen(spät,stumm)
 // Erst am stehenden Wagen die Trittfläche besetzen. Auf der Anfahrt
 // reagiert der Fahrer bereits mit einem Nothalt auf ein Hindernis.
 for(let i=0;i<21*30&&v.zustand!=='öffnen';i++)lauf(spät,1/30)
 assert(v.zustand==='öffnen'&&v.door<1&&!v.ausstieg)
 Object.assign(spät.p,punkt(ausstieg(v,0)))
 lauf(spät,4)
 assert(v.blockiert&&sitzer(spät,3).every(e=>e.board===v.id),spät.op+' · blockierte Wagentür')
 const offen=laden(spät)
 // Die zweite Probe beginnt nach Freigabe der Trittfläche. Ein Wechsel der
 // Beobachterposition versetzt weder das Fahrzeug noch seine Passagiere.
 Object.assign(offen.p,punkt(m.start))
 lauf(offen,n===5?42:105)
 assert(sitzer(offen,3).every(e=>e.ausstieg>spät.t&&e.angekommen>e.ausstieg))
 console.log(spät.op,'· Abfangen vor Anschluss, Tür blockiert, Laden und verspäteter Ausstieg')
}
if(dabei(6)){
 let s=start(6)
 const v=wagen(s,2)
 Object.assign(s.p,punkt(ausstieg({...v,...v.kurs.at(-1)},0)))
 const heli=s.sw.ride.flotte.find(q=>q.id==='heli')
 ruf(s,2);lauf(s,.1)
 delete s.sw.belegt;heli.pave.zeit=0
 for(const e of s.enemies)if(!e.sw.reserve&&len(s.p,e)<74)aus(s,e)
 lauf(s,45)
 assert(v.blockiert&&v.door===1&&v.speed===0)
 assert(sitzer(s,2).every(e=>e.board===v.id))
 s=laden(s)
 Object.assign(s.p,punkt(karte(s.op).start))
 let verteilt=false
 lauf(s,81,()=>{
  const gruppe=sitzer(s,2)
  if(gruppe.some(q=>q.board)&&gruppe.some(q=>q.ausstieg))verteilt=true
 })
 assert(verteilt&&sitzer(s,2).every(e=>e.angekommen>e.ausstieg))
 console.log('swiss06 · Rampe am Kai, drei an Bord, Teilausstieg und vollständige Ankunft')
}
if(dabei(8)){
 const s=start(8),m=karte(s.op),d=m.doors.find(d=>[d.to,d.from].includes('Schichtzimmer'))
 const x=sitzer(s,3).map(punkt)
 lauf(s,14)
 assert.equal(s.sw.doors[d.id].open,0)
 assert.deepEqual(x,sitzer(s,3).map(punkt))
 ruf(s,3);lauf(s,12)
 assert.equal(s.sw.doors[d.id].open,1)
 assert(s.sw.protokoll.some(p=>p.id==='R3'&&p.aktion==='Tür '+d.id))
}
if(dabei(9)){
 const a=start(9),b=start(9)
 ruf(a,3);ruf(b,3)
 const va=wagen(a,3),vb=wagen(b,3)
 lauf(a,86,i=>{if(i===122||i===2417)a.p.yaw+=Math.PI})
 lauf(b,86)
 assert.deepEqual(punkt(va),punkt(vb))
 assert(va.strecke>400&&va.fahrt>=2)
 const c=start(9),vc=wagen(c,3)
 assert(!transportTreffer(c,vc,999,stumm))
 ruf(c,3);lauf(c,32)
 assert(!transportTreffer(c,vc,999,stumm))
 lauf(c,1.2)
 assert(transportTreffer(c,vc,999,stumm))
 lauf(c,35)
 assert(!vc.strecke&&!vc.hp)
 assert.equal(c.sw.reserve[2].status,'ausgefallen')
 console.log('swiss09 · gleiche Flugposition nach Blickwechsel, ausgefallener Heli bleibt am Boden')
}
if(dabei(10)){
 const block=start(10),m=karte(block.op)
 Object.assign(block.p,punkt(m.nodes.Tankhof))
 ruf(block,2);lauf(block,47)
 const v=wagen(block,2)
 assert(v.ausgewichen&&v.door===0&&len(v,v.ursprung)<.03)
 assert(sitzer(block,2).every(e=>e.board===v.id))
 assert(!block.sw.protokoll.some(q=>q.id===v.id&&q.aktion==='Zu Fuss'))
 for(const dt of [1/30,1/60,1/120]){
  const s=start(10)
  assert.equal(uebergabe(s).length,0)
  ruf(s,3)
  const wagen=s.sw.konvoi.filter(v=>v.weiter&&v.kind!=='heli')
  assert.deepEqual(wagen.map(v=>v.id),['swiss10/escort','swiss10/R3'])
  let min=1e4
  lauf(s,65,()=>min=Math.min(min,dist(...wagen)),dt)
  delete s.sw.belegt
  const carry=uebergabe(laden(s))
  assert.equal(carry.length,2)
  assert(validGeleit(carry)&&min>8)
  assert(wagen.every(v=>v.escaped&&v.kurs.some(q=>len(q,m.nodes.Ausweichspur)<.05)))
  for(const ändere of [q=>q.push(q[0]),q=>q[0].sitze[1].person=q[0].sitze[0].person,
   q=>q[0].hp--,q=>q[1].sitze[0].rolle='heavy',q=>q[0].sitze.shift()]){
   const kopie=structuredClone(carry);ändere(kopie);assert(!validGeleit(kopie))
  }
  const weiter=laden(start(11,carry)),plan=karte(weiter.op)
  assert.equal(weiter.enemies.length,47)
  const ids=carry.flatMap(v=>v.sitze.map(q=>q.person))
  assert.deepEqual(weiter.enemies.slice(42).map(q=>q.posten),ids)
  weiter.stage=weiter.sw.phase=5
  Object.assign(weiter.p,punkt(plan.nodes.Werkallee))
  lauf(weiter,55)
  const ende=laden(weiter)
  assert(ende.sw.konvoi.slice(-2).every(q=>q.zustand==='abgesetzt'&&q.fahrt===q.kurs.length))
  assert(ende.enemies.slice(42).every(q=>!q.board&&q.ausstieg>0))
  assert.equal(start(11).enemies.length,42)
  console.log('10 → 11 ·',1/dt,'Hz, Mindestabstand',min.toFixed(2),'m, 2 Wagen, 5 übernommene Personen')
 }
 const teil=start(10)
 const escort=teil.sw.konvoi.find(q=>q.id==='swiss10/escort')
 assert(!transportTreffer(teil,escort,1,stumm))
 ruf(teil,3);lauf(teil,1/30)
 assert(transportTreffer(teil,escort,1,stumm))
 lauf(teil,65)
 assert.deepEqual(uebergabe(teil).map(v=>v.id),['swiss10/R3'])
}
if(dabei(11)){
 const einsatz=start(11),plan=karte(einsatz.op)
 einsatz.sw.belegt=einsatz.sw.seat='tank'
 Object.assign(einsatz.p,punkt(plan.nodes.Innenhof));lauf(einsatz,34)
 const schutz=einsatz.sw.konvoi.find(q=>q.kind==='apc')
 assert(len(schutz,plan.nodes['Deckung Ost'])<.1&&schutz.zustand==='Posten')
 assert(einsatz.sw.konvoi.some(q=>q.kind==='tank'&&q.zustand==='Posten'&&q.strecke>45))
 let s=start(11),m=karte(s.op)
 const tank=s.sw.ride.flotte.find(q=>q.id==='tank'),alt=punkt(tank)
 Object.assign(tank,punkt(m.nodes.Westtor))
 ruf(s,3);lauf(s,6)
 const v=wagen(s,3)
 assert(v.stau&&v.strecke===0&&sitzer(s,3).every(e=>e.board===v.id))
 s=laden(s)
 Object.assign(s.sw.ride.flotte.find(q=>q.id==='tank'),alt)
 const neu=wagen(s,3)
 let senkrecht=false
 lauf(s,61,()=>{
  if(!neu.fahrt&&neu.y>neu.ursprung.y+.2){
   assert(len({...neu,y:neu.ursprung.y},neu.ursprung)<.01)
   assert(sitzer(s,3).every(e=>e.board===neu.id))
   senkrecht=true
  }
 })
 assert(senkrecht&&neu.y===neu.hub&&sitzer(s,3).every(e=>e.angekommen>e.ausstieg))
 console.log('swiss11 · Panzer belegt die Ausfahrt, Kontrollpunkt, gleicher Lift, gleiche Sitzliste')
}
if(dabei(12)){
 const s=start(12),e=s.enemies.find(e=>e.sw.rang)
 aus(s,e);ruf(s,3);lauf(s,101)
 assert(!e.hp&&!e.rueckzug&&s.enemies.filter(e=>e.sw.rang).length===1)
 assert(sitzer(s,3).every(e=>e.angekommen>e.ausstieg))
 console.log('swiss12 · ausgeschiedener Kommandant bleibt ausgeschieden, vier Ankünfte im Foyer')
}
import {anschliessen} from './bern-schritte.mjs'
