// Kontrollpunkte, Übergaben und Luft-/Bodenoptik an der normalen Simulation.
// Die vier Verläufe unterscheiden sich durch Zielen und Feuern im echten Luftbild.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {gesperrt,oeffnen} from '../swiss-wege.js'
import {karte} from '../swiss-karte.js'
import {spielen} from './swiss-weg.mjs'
import {uebergabe,validGeleit} from '../swiss-dienst.js'
import {abfahrt,konvoiSchritt,einschlagWagen} from '../swiss-konvoi.js'
import {lesen} from '../swiss-lauf.js'
import {fahrtBlick,fahrtZiel,pruefeFahrt} from '../swiss-fahrt.js'
import {len,angle,clear} from '../space.js'
import {eigeneFahrt,fahrzeugSchaden,fuhrparkSperre,vorOrt,achse} from '../swiss-fuhrpark.js'

const dt=1/120,fahrten=[]
const id=n=>'swiss'+String(n).padStart(2,'0')
function neu(n,geplanteWagen=[]){
 const s=newGame(false,id(n),2,geplanteWagen)
 s.difficulty='normal'
 return s
}
function laden(s){
 const raw=JSON.stringify(s)
 assert(pruefeFahrt(s,karte(s.op)),'Fehler im Fahrzeugzustand '+s.op+' '+s.sw.phase+' '+s.sw.seat)
 const q=lesen(raw)
 assert(q,'Kein gültiger Kontrollpunkt '+s.op+' '+s.sw.phase+' '+s.sw.seat)
 assert.deepEqual(q.sw.ride,JSON.parse(raw).sw.ride)
 assert.deepEqual(q.sw.carry,JSON.parse(raw).sw.carry)
 return q
}
function ungueltig(s,manipuliere){
 const q=JSON.parse(JSON.stringify(s))
 manipuliere(q)
 assert.equal(lesen(JSON.stringify(q)),null,'Beschädigter Kontrollpunkt angenommen')
}
function takte(s,anzahl,i={}){
 for(let j=0;j<anzahl;j++)step(s,{...i},dt)
}
function pruefeOptik(s){
 const m=karte(s.op),v=eigeneFahrt(s),art=v.kind
 if(v.state!=='fahrt'||!['heli','ac','tank'].includes(art))return
 const nah=fahrtBlick(s,m)
 // Am Bug schaltet ALT keine Zweitwaffe um, sondern zündet eine Rakete.
 const bug=v.pave?.station==='bug',ursprung={...s.p}
 const wahl=()=>bug?v.pave.modus:art==='ac'?v.waffe:v.secondary
 const auswahl=wahl()
 step(s,{alt:!bug,paveModus:bug,dx:.11,aim:bug?v.pave.bug.zoom<.5:!v.zoom},dt)
 const neu=bug?(auswahl==='frei'?'lock':'frei'):art==='ac'?({minigun:'spreng',spreng:'schwer',schwer:'minigun'})[auswahl]:!auswahl
 assert.equal(wahl(),neu)
 assert.notEqual(fahrtBlick(s,m).fov,nah.fov)
 if(art==='ac'){
  assert(len(s.p,ursprung)<.01)
  assert(len(fahrtBlick(s,m),s.p)>65)
  ungueltig(s,t=>eigeneFahrt(t).optik.x+=.3)
  ungueltig(s,t=>delete eigeneFahrt(t).einstieg)
 }
 if(art==='tank')assert(Math.abs(angle(v.turret-s.p.yaw))>.01)
 const anzahl=s.sw.ride.schuss
 takte(s,42,{inputLocked:true,alt:true,paveModus:bug,fire:true})
 assert.equal(s.sw.ride.schuss,anzahl)
 assert.equal(wahl(),neu)
 s.mode='paused'
 const stand=JSON.stringify(s.sw.ride)
 takte(s,120,{alt:true,fire:true,x:1,z:1})
 assert.equal(JSON.stringify(s.sw.ride),stand)
}
// Gesonderte Fortsetzung ab einem echten Flugkontrollpunkt. In 09 wird in
// dieser Kopie der Verlust des Führungshelis über den Schadenseinstieg erzwungen.
function ohneBeschuss(q){
 const s=laden(q),m=karte(s.op),v=eigeneFahrt(s),schuss=s.sw.ride.schuss
 if(s.sw.n===9){
  const leitung=s.sw.konvoi.find(w=>w.id==='swiss09/leitung')
  assert(leitung&&!leitung.escaped)
  einschlagWagen(s,leitung.id,leitung.maxHP,()=>{})
  assert.equal(leitung.hp,0)
 }
 for(let j=0;j<270*120&&v.state==='fahrt'&&s.mode==='play';j++)step(s,{flare:!!v.flugschutz?.flug.length},dt)
 assert.equal(s.sw.ride.schuss,schuss)
 assert.equal(v.state,'halt')
 assert(s.sw.passed.heli&&len(v,m.routes.heli.at(-1))<.01&&s.p.hp>0)
 assert.equal(fahrtZiel(s,m)?.aktion,'aus')
 step(s,{use:true},dt);takte(s,154)
 assert(!s.sw.seat)
}
function abschnitt(n,weg=0,gefolge=[],angriff=[]){
 // Die Fortsetzung benutzt den zurückgelesenen Kapitelstand. Damit fällt
 // auch eine erst beim Deserialisieren verlorene Sitzzuordnung auf.
 const s=laden(neu(n,gefolge))
 for(const v of gefolge)for(const sitz of v.sitze){
  const besatzung=s.enemies.filter(e=>e.posten===sitz.person)
  assert.equal(besatzung.length,1)
  const [e]=besatzung
  assert.equal(e.board,v.id);assert.equal(e.seat,sitz.sitz);assert.equal(e.hp,sitz.hp)
  assert.equal(!!e.helmetOff,sitz.helm);assert.equal(!!e.disarmed,sitz.entwaffnet)
 }
 let spur=false,sitz,feuer=0
 const punkte=[]
 const r=spielen(s,weg,(e,g)=>{
  if(e.type!=='swissSave')return
  const t=laden(g)
  if(t.sw.seat==='heli'&&!punkte.some(k=>k.endsWith('/heli')))ohneBeschuss(t)
  punkte.push(t.sw.phase+'/'+(t.sw.seat||'Fuss'))
  if(t.sw.seat)pruefeOptik(t)
 },n!==10?{}:{
  ziele:angriff,
  // Ein früher Einschlag am Südhof treibt die Wache auf die Fahrspur
  // von R3. Für den Einzeltreffer erst jenseits der Querung schiessen.
  freigabe(g,w){
   return angriff.length!==1||w.id!=='swiss10/escort'||w.x>347
  },
  abzug(g,w){
   assert(angriff.includes(w.id.split('/')[1]))
   feuer++
  },
  vorTakt(g){
   const v=eigeneFahrt(g)
   if(v.kind!=='ac'||v.state!=='fahrt')return
   if(!sitz){
    const zugänge=karte(g.op).doors.filter(d=>d.from==='Fernstation'||d.to==='Fernstation')
    assert.equal(zugänge.length,3)
    for(const {id} of zugänge){
     assert(gesperrt(g,id)&&!oeffnen(g,id))
     assert.equal(g.sw.doors[id].open,0)
    }
   }
   sitz??={...g.p}
   assert(len(g.p,sitz)<.001,'Martin hat die Fernstation während des Beschusses verlassen')
   if(!spur&&g.sw.ride.flug.some(q=>['minigun','spreng','schwer'].includes(q.waffe)&&!('sek' in q)&&q.flug>5)){
    spur=true
    laden(g)
    ungueltig(g,t=>t.sw.ride.flug[0].x+=9)
    assert(g.sw.konvoi.filter(w=>angriff.includes(w.id.split('/')[1])).every(w=>w.hp===w.maxHP),
     'Geleit vor Projektilankunft getroffen')
   }
  }
 })
 if(n===10){
  for(const q of karte(s.op).doors)if(q.from==='Fernstation'||q.to==='Fernstation')assert(!gesperrt(s,q.id))
  assert.equal(spur,!!angriff.length)
  assert.equal(feuer>0,!!angriff.length)
  for(const suffix of angriff)assert.equal(s.sw.konvoi.find(q=>q.id==='swiss10/'+suffix).hp,0)
 }
 assert(s.sw.done&&s.mode==='report')
 assert(!s.sw.seat&&punkte.length>0)
 const besucht=s.sw.ride.flotte.map(v=>[v.id,Math.round(v.km||v.meter)])
 fahrten.push({op:s.op,weg,t:r.sekunden,besucht,punkte})
 console.log(JSON.stringify(fahrten.at(-1)))
 return s
}

// Bei dieser Einzelprüfung fährt dieselbe Bootsreserve durch eine echte
// Toröffnung. Eine Kamera bei der Ausfahrt ersetzt keine Simulationstakte.
function pruefeBootshaus(){
 const s=neu(6),v=s.sw.konvoi.find(q=>q.id==='swiss06/R1')
 const p=v.ursprung,a=achse(p,0,-11,1.62),b=achse(p,0,-2.7,1.62),c=achse(p,0,-11,3.43),d=achse(p,0,-2.7,3.43)
 const seite=achse(p,8,0,1.41),innen=achse(p,2,0,1.41),stumm=()=>{}
 assert(!clear(s,a,b)&&!clear(s,c,d)&&!clear(s,seite,innen))
 const zeit=n=>{for(let j=0;j<n;j++){s.t+=dt;konvoiSchritt(s,dt,stumm,stumm,stumm)}}
 abfahrt(s,v,stumm)
 zeit(132)
 assert(v.bootstor>0&&v.bootstor<1)
 assert(clear(s,a,b)&&!clear(s,c,d)&&!clear(s,seite,innen))
 assert.equal(len(v,p),0)
 zeit(534)
 assert.equal(v.bootstor,1)
 assert(len(v,p)>10)
 assert(clear(s,a,b)&&clear(s,c,d)&&!clear(s,seite,innen))
}
function pruefeAntrieb(){
 const s=neu(3),m=karte(s.op),v=eigeneFahrt(s),[a,b]=s.sw.ride.flotte
 assert.equal(a,v)
 assert(!fuhrparkSperre(s).some(q=>q.fahrzeug===v.id))
 assert(fuhrparkSperre(s).some(q=>q.fahrzeug===b.id))
 ungueltig(s,q=>q.sw.ride.flotte[0].id='heli')
 ungueltig(s,q=>q.sw.passed.heli=true)
 ungueltig(s,q=>q.p.x+=7)
 ungueltig(s,q=>q.sw.ride.flotte[1].z=1580)
 takte(s,159,{z:1})
 assert(v.speed>8&&!fahrtZiel(s,m))
 const normal=fahrtBlick(s,m)
 step(s,{alt:true},dt)
 assert(Math.abs(angle(fahrtBlick(s,m).yaw-normal.yaw))>3)
 step(s,{alt:true},dt)
 takte(s,132,{z:-1})
 assert(v.speed<0)
 step(s,{jump:true},dt);takte(s,93)
 assert.equal(v.speed,0)
 assert.equal(fahrtZiel(s,m)?.aktion,'aus')
 step(s,{use:true,fire:true,grenade:true},dt)
 laden(s)
 takte(s,139)
 assert(!s.sw.seat&&s.stats.shots===0)
 assert(fuhrparkSperre(s).some(q=>q.fahrzeug===v.id))
 assert.equal(fahrtZiel(s,m)?.id,v.id)
 step(s,{use:true},dt)
 takte(s,140)
 assert.equal(eigeneFahrt(s),v)
 assert.equal(eigeneFahrt(neu(3)).km,0)
 laden(s)
 // Isolierter Schadensfall direkt an der Werkstatt, ohne Missionszeitmessung.
 step(s,{use:true},dt);takte(s,140)
 assert(!s.sw.seat)
 fahrzeugSchaden(s,b,b.hp)
 assert(!b.hp)
 Object.assign(s.p,achse(b,-2.01,0))
 assert.equal(fahrtZiel(s,m)?.id,b.id)
 step(s,{use:true},dt);takte(s,140)
 assert.equal(eigeneFahrt(s),b)
 assert(b.notsystem&&b.hp>0&&b.hp<b.maxHP)
}
// Ohne Beschuss erreicht der zuvor in der Werft verfolgte Transport
// das Ende der Zufahrt. Nur diese tatsächliche Ankunft geht an den Pass.
function pruefeWerft(){
 const s=neu(6)
 let letzter
 spielen(s,0,(e,g)=>{if(e.type==='swissSave')letzter=laden(g)},{pilot:'ohne'})
 assert.equal(s.mode,'report')
 const liste=uebergabe(s)
 assert(validGeleit(liste,7))
 assert.deepEqual(liste,uebergabe(letzter))
 assert.deepEqual(liste.map(v=>v.id).sort(),['swiss06/rampe','swiss06/streife'])
 const q=neu(7,JSON.parse(JSON.stringify(liste)))
 for(const g of [q,laden(q)])for(const w of liste){
  const v=g.sw.konvoi.find(v=>v.id===w.id)
  assert(vorOrt(v)&&v.hp===w.hp)
  assert(fuhrparkSperre(g,false).some(b=>b.kind==='fahrzeug'&&b.fahrzeug===w.id))
  assert.equal(g.sw.protokoll.filter(p=>p.id===w.id&&p.aktion==='Abfahrt').length,1)
  assert.equal(v.sitze.length,2)
  assert.deepEqual(v.sitze.map(i=>g.enemies[i].posten),w.sitze.map(e=>e.person))
 }
 console.log('06 → 07 · Werft bis Brücke, beide Fahrzeuge und vier Sitze')
}
pruefeAntrieb()
pruefeBootshaus()
if(!process.argv.includes('--ohne-geleit'))for(const angriff of [[],['R3'],['escort'],['R3','escort']]){
 const s=abschnitt(10,0,[],angriff)
 const carry=uebergabe(s)
 assert(validGeleit(carry))
 const erwartet=['escort','R3'].filter(k=>!angriff.includes(k)).map(k=>'swiss10/'+k)
 assert.deepEqual(carry.map(v=>v.id).sort(),erwartet.sort())
 for(const w of carry){
  const v=s.sw.konvoi.find(q=>q.id===w.id)
  assert(v.escaped&&v.hp===v.maxHP&&v.fahrt===v.kurs.length)
  assert.equal(w.sitze.length,v.id.endsWith('R3')?2:3)
  for(const platz of w.sitze){
   const e=s.enemies[v.sitze[platz.sitz]]
   assert.equal(platz.person,e.posten)
   assert.equal(platz.hp,e.hp)
  }
 }
 console.log('10 → 11',carry.map(v=>v.id+' mit '+v.sitze.length))
 abschnitt(11,+angriff.includes('escort'),JSON.parse(JSON.stringify(carry)))
}
if(!process.argv.includes('--geleit')){
 pruefeWerft()
 for(const n of [3,6,8,9,12])abschnitt(n)
 abschnitt(3,1)
}
console.log('Fahrzeugprüfungen bestanden')
