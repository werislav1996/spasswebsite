// Isolierte 120-Hz-Proben auf den echten Karten. Nur Fahrwerk, Konvoi und
// Geschosse laufen. Kein externer Aufruf von notice, keine Sichtprobe der
// Fusswachen und kein nachträgliches Setzen ihrer Ziele.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {einsteigen,fahren,fahrtZiel} from '../swiss-fahrt.js'
import {eigeneFahrt,fahrzeugMasse,achse} from '../swiss-fuhrpark.js'
import {abfahrt,konvoiSchritt} from '../swiss-konvoi.js'
import {injure,fireBack} from '../combat.js'
import {face,len,dist} from '../space.js'

const dt=1/120,still=()=>{},stufen=['easy','normal','hard']
function szene(n,difficulty,sitz=true){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op)
 s.difficulty=difficulty
 const ereignisse=[],emit=a=>ereignisse.push(a)
 const tick=(i={})=>{s.t+=dt;fahren(s,m,i,dt,dt,emit)}
 if(sitz){
  const id=({6:'heli',9:'heli',10:'ac',11:'tank'})[n]
  const v=s.sw.ride.flotte.find(q=>q.id===id)
  const p=achse(v,-(fahrzeugMasse(v.kind).w/2+.94),.25)
  Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
  assert.equal(fahrtZiel(s,m)?.id,id);assert(einsteigen(s,m))
  for(let k=0;k<160;k++)tick()
  assert.equal(eigeneFahrt(s),v);assert.equal(v.state,'fahrt')
 }
 assert(s.enemies.every(e=>!e.akustik))
 return {s,ereignisse,emit,tick}
}
function reize(s,art,quelle,schuetze,getroffen=null){
 const alle=s.enemies.filter(e=>e.akustik?.art===art)
 for(const e of alle){
  const a=e.akustik
  assert(!e.board&&!e.sw.reserve&&!e.spotted&&!e.visible&&e.id!==schuetze)
  assert.equal(a.schuetze,schuetze)
  // Die Druckwelle beginnt 35 mm vor der getroffenen Fläche.
  assert(len(a,quelle)<(art==='explosion'?.03501:1e-7),s.op+' '+art+' '+e.id)
  assert.notEqual(a,quelle);assert.equal(a.t,s.t);assert(a.bis>s.t&&e.heardUntil>s.t)
  assert.equal(e.evidence,'sound');assert.equal(e.state,e.id===getroffen?'combat':'inspect');assert.equal(e.lastSeen,-10)
  assert.equal(e.spur.hinweis.art,art)
  assert(dist(e.goal,a)<1e-7&&dist(e.spur.hinweis,a)<1e-7)
  assert(dist(e.goal,s.p)>.1,'Verdeckte Spielerposition als Suchziel')
 }
 assert.equal(s.stats.alarms,0);assert(!s.stats.detections)
 return alle.map(e=>e.id)
}
function eingabe(n,alt,id,explosiv,stufe){
 const {s,tick,ereignisse}=szene(n,stufe)
 for(let j=0;j<Number(alt);j++)tick({alt:true})
 for(let j=0;j<80&&!s.sw.ride.schuss;j++)tick({fire:true})
 const schuss=ereignisse.find(a=>a.type==='shot')
 assert(schuss?.bord&&schuss.id===id)
 assert.equal(s.sw.ride.schuss,1);assert.equal(s.sw.ride.flug.length,1)
 const quelle=s.sw.ride.flug[0].quelle
 assert(len(quelle,schuss.origin)<1e-7)
 const gehört=reize(s,'shot',quelle,-1)
 if(n===10){
  // Fernstation im Gebäude, Geschütz in der Luft. Der Abschuss bleibt
  // für die Wache am Bildschirm ausser Reichweite.
  assert(len(s.p,quelle)>220);assert.equal(gehört.length,0)
 }else{
  assert(gehört.includes(n===6?4:n===9?23:9))
  if(n===11)assert(!s.enemies[21].akustik,'Westtor hört den Abschuss in der Halle')
 }
 assert(!ereignisse.some(a=>a.type==='boom'))
 // Die beiden HE-Einschläge des kurzen Feuerstosses liegen sechs Takte
 // auseinander. Den ersten Hörreiz im Takt des Einschlags prüfen.
 const schwer=n===10&&id==='rocket',vorher=schwer&&s.enemies[11].hp
 let knall
 for(let k=0;k<400&&s.sw.ride.flug.length;k++){
  tick()
  const boom=ereignisse.find(a=>a.type==='boom')
  if(boom&&!knall)knall=reize(s,'explosion',boom.pos,-2,schwer?11:null)
 }
 assert.equal(s.sw.ride.flug.length,0)
 assert.equal(ereignisse.filter(a=>a.type==='shot').length,n===10&&id==='gatling'?2:1)
 const explosionen=ereignisse.filter(a=>a.type==='boom')
 assert.equal(explosionen.length,explosiv?s.sw.ride.schuss:0)
 if(!explosiv){
  assert(!s.enemies.some(e=>e.akustik?.art==='explosion'))
  return [gehört.length,0]
 }
 const ort=explosionen[0].pos
 assert(len(ort,quelle)>6&&s.t>schuss.time)
 // Posten 11 steht knapp 15 m neben dem Einschlag, Posten 13 hört
 // nur die grösseren Ladungen. Der Werfer im Westen hört auch die HE-MG.
 if(schwer)assert(s.enemies[11].hp<vorher&&knall.includes(11))
 if(n===10&&id==='gatling')assert(knall.includes(100)&&!knall.includes(13))
 else assert(knall.includes(({6:4,9:23,10:13,11:9})[n]))
 if(n===10)assert(dist(ort,s.p)>80&&len(ort,quelle)>300)
 return [gehört.length,knall.length]
}
function gegenwehr(n,anBord,stufe){
 const {s,tick,emit,ereignisse}=szene(n,stufe,anBord)
 const gegner=s.sw.konvoi.find(v=>v.id.endsWith(n===9?'/leitung':'/gegenpanzer'))
 if(n===11){
  // Zwei identische Startorte am Westtor. Zu Fuss bedient der Schütze
  // fireBack, gegen einen Panzer das unabhängig fliegende Bordgeschoss.
  const {x,y,z}=gegner.kurs.at(-1)
  if(anBord){Object.assign(eigeneFahrt(s),{x,y,z,hp:1});tick()}
  else Object.assign(s.p,{x,y,z})
 }
 abfahrt(s,gegner,still)
 const weiter=()=>{
  if(n===9)tick()
  else s.t+=dt
  konvoiSchritt(s,dt,emit,injure,fireBack)
 }
 let schuss
 for(let k=0;k<(n===9?3000:900)&&!schuss;k++){
  weiter()
  schuss=ereignisse.find(a=>a.type==='hostile')
  if(!schuss)assert(s.enemies.every(e=>!e.akustik),'Warnung als Schuss gebucht')
 }
 assert(schuss&&ereignisse.some(a=>a.name==='heavyWarn'),n+' Warnung und Gegenschuss '+anBord)
 assert.equal(schuss.attacker,gegner.sitze[1]);assert.equal(!!schuss.flight,anBord)
 assert.equal(schuss.id,n===9?'lmg':'m82')
 assert(dist(schuss.pos,s.p)>15);assert(!s.enemies[schuss.attacker].akustik)
 const gehört=reize(s,'shot',schuss.pos,schuss.attacker)
 if(n===9){
  // Der erste Gegenschuss fällt jetzt über dem Aussenbogen vor dem Felssporn.
  assert.deepEqual(gehört,[])
  assert(s.enemies.filter(e=>[23,24].includes(e.id)).every(e=>len(e,schuss.pos)>111||Math.abs(e.y-schuss.pos.y)>5.6))
 }else{
  const posten=s.enemies.find(e=>e.sw.gerät==='werfer'&&e.sw.herkunft==='Innenhof')
  assert.deepEqual(gehört,[21,22,23,posten.id])
 }
 assert.equal(s.sw.ride.schuss,0)
 if(!anBord)return [gehört.length,0]
 const geschoss=s.sw.ride.beschuss[0]
 assert.equal(geschoss.id,gegner.id);assert(len(geschoss.start,schuss.pos)<1e-7)
 for(let k=0;k<180&&s.sw.ride.beschuss.length;k++)weiter()
 assert.equal(s.sw.ride.beschuss.length,0)
 assert.equal(ereignisse.filter(a=>a.type==='hostile').length,1)
 const explosionen=ereignisse.filter(a=>a.type==='boom')
 if(n===9){assert.equal(explosionen.length,0);return [gehört.length,0]}
 assert.equal(explosionen.length,1);assert.equal(s.mode,'dead')
 assert(len(schuss.pos,explosionen[0].pos)>40)
 const knall=reize(s,'explosion',explosionen[0].pos,-2)
 assert.deepEqual(knall,gehört)
 return [gehört.length,knall.length]
}
const protokoll=[]
for(const stufe of stufen){
 const proben={}
 for(const [n,alt,id,explosiv] of [[6,false,'gatling',false],[6,true,'gl',true],[9,false,'gatling',false],
  [9,true,'gl',true],[10,0,'gatling',true],[10,1,'gl',true],[10,2,'rocket',true],[11,false,'rocket',true],[11,true,'lmg',false]])
  proben[n+'-'+id]=eingabe(n,alt,id,explosiv,stufe)
 proben['9-Begleitheli']=gegenwehr(9,true,stufe)
 proben['11-gegenFuss']=gegenwehr(11,false,stufe)
 proben['11-gegenPanzer']=gegenwehr(11,true,stufe)
 if(protokoll.length)assert.deepEqual(proben,protokoll[0])
 protokoll.push(proben)
 console.log(stufe,'· Wachen mit Schuss- bzw. Explosionshinweis',JSON.stringify(proben))
}
console.log('39 Abschüsse · 30 eigene und 9 gegnerische · 24 Explosionen räumlich und zeitlich getrennt geprüft.')
