// Leitwege werden vom bestehenden Testspieler in Bewegungs-, Blick- und
// Aktionsbefehle umgesetzt. Kein Versetzen und keine Eingriffe in die KI.
// Ohne Argument alle sechs normalen Läufe, sonst z.B. A,B hard oder F easy.
import assert from 'node:assert/strict'
import {spielen} from './swiss-weg.mjs'
import {sichtfenster} from './swiss-fahrer.mjs'
import {lauf} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {aufgabe} from '../swiss-einsatz.js'
import {step} from '../mission.js'
import {fahrtZiel,fahrtBlick} from '../swiss-fahrt.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {dist,len,face,angle,clear,clamp} from '../space.js'

const m=karte('swiss09'),dt=1/120,r=x=>+x.toFixed(2)
const h=m.rooms.find(o=>o.name==='Helideck')
assert.deepEqual([m.n,m.id,m.name],[9,'swiss09','Weisser Tod'])
const routen={
 A:'Skiverleih|Skikeller|Talstation|Talperron|Bergstation|Glasgang|Empfang|Dachtreppe|Dachabsatz',
 B:'Posthalt|Gasthaus|Talstation|Talperron|Bergstation|Glasgang|Garderobe|Frühstück|Terrasse|Terrassenstieg|Dachgarten',
 C:'Hinterhof|Skiverleih|Skikeller|Talstation|Pistenwerk|Talstation|Talperron|Bergstation|Bergrettung|Trockenraum|Bergrettung|Bergstation|Glasgang|Empfang|Dachtreppe|Dachabsatz',
 D:'Hinterhof|Gasthaus|Talstation|Talperron|Bergstation|Glasgang|Empfang|Hotelbar|Zimmerflur|Suite|Terrasse|Terrassenstieg|Dachgarten',
 E:'Posthalt|Gasthaus|Posthalt|Dorfplatz|Skiverleih|Skikeller|Talstation|Talperron|Bergperron|Talperron|Bergstation|Glasgang|Empfang|Hotelbar|Zimmerflur|Dachtreppe|Dachabsatz',
 F:'Posthalt|Gasthaus|Talstation|Talperron|Betriebsraum|Trockenraum|Bergrettung|Bergstation|Glasgang|Empfang|Dachtreppe|Dachabsatz|Dachtreppe|Empfang|Hotelbar|Terrasse|Terrassenstieg|Dachgarten'
}
const ausgabe=s=>[r(s.sw.active),s.sw.phase,s.sw.seat,aufgabe(s)[0]]
const schuss=s=>s.w.slots.map(g=>g&&[g.id,g.mag,g.reserve])
const zustand=s=>[s.sw.passed,s.sw.seat,s.sw.ride,s.sw.konvoi,s.sw.reserve,s.sw.vorrat,schuss(s)]
const landung={...m.nodes.Landepiste,y:m.nodes.Landepiste.y+.5}
function imBlick(b,ziel){
 // Wie main.js, camera.rotation.set(pitch,-yaw,roll,'YXZ'). Reale
 // Sitzachse und aktueller Zoom. Bildformat der Abnahme 16 zu 9.
 const x=ziel.x-b.x,y=ziel.y-b.y,z=ziel.z-b.z
 const u=x*Math.cos(b.yaw)+z*Math.sin(b.yaw),t=x*Math.sin(b.yaw)-z*Math.cos(b.yaw)
 const v=y*Math.cos(b.pitch)-t*Math.sin(b.pitch),d=t*Math.cos(b.pitch)+y*Math.sin(b.pitch)
 const a=Math.cos(b.roll),e=Math.sin(b.roll),h=d*Math.tan(b.fov*Math.PI/360)
 return d>0&&d<b.far&&Math.abs(a*u+e*v)<h*16/9&&Math.abs(a*v-e*u)<h
}
export function pruefeOberalp(n,stufe='normal'){
 assert(Object.hasOwn(routen,n),n)
 const db=new Map([['nassfutter.fehldruck.swissman.v1.kapitel','9']])
 const storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const spiel=lauf(storage),pause=Symbol('Wiederaufnahme'),warten=Symbol('Dachpause')
 let s=spiel.start(9,false,stufe)
 assert.equal(s.difficulty,stufe)
 assert.equal(s.op,m.id)
 const besetzung=s.enemies.map(e=>e.posten)
 assert.equal(new Set(besetzung).size,43)
 assert.equal(s.enemies.filter(e=>!e.sw.reserve).length,36)
 assert.deepEqual(s.sw.konvoi.find(v=>v.id==='swiss09/piste').sitze,[41,42])
 assert.deepEqual(s.sw.reserve.map(v=>[v.id,v.ids.length]),[['R1',3],['R2',2],['R3',2]])
 const leitweg=['Dorfplatz',...routen[n].split('|'),'Helideck','Kameraplatz','Flugplatzrand']
 const phasen=[ausgabe(s)],sitze=[],sicht={},schussAuf={},abschnitt=[],besucht=[],reserve={}
 const fussweg=leitweg.filter(name=>!['Talperron','Bergperron','Kameraplatz','Flugplatzrand'].includes(name))
 let sitz=null,einstieg,deck,geladen=false,verzoegert=false,uebergang=0,flug,frueh
 const optionen={leitweg,ziele:n==='B'?['leitung','R3','raupe2','raupe1']:
  n==='D'?['raupe2','raupe1','R3']:['raupe1','raupe2','R3'],
  zuFuss(g,i){
   if(!i.use)return
   const aktion=fahrtZiel(g,m)
   if(aktion?.aktion==='ein'&&aktion.id==='gondel')uebergang+=dt
   if(aktion?.id!=='heli')return
   assert(!g.sw.passed.heli&&g.sw.passed.gondel)
   if(n==='E'&&!verzoegert)throw warten
   uebergang+=dt
   deck={ziel:ausgabe(g),hp:r(g.p.hp),schutz:r(g.p.armor),munition:schuss(g)}
  },
  vorTakt(g,i){
   const v=eigeneFahrt(g)
   if(v?.flugschutz?.flug.length)i.flare=true
   if(v?.state==='ein'||v?.state==='aus'||i.use&&fahrtZiel(g,m)?.aktion==='aus')uebergang+=dt
   if(n==='D'&&v?.kind==='heli'&&v.state==='fahrt'&&v.x>1090&&v.x<1530){
    const h=Math.atan2(landung.y-g.p.y,dist(g.p,landung))
    Object.assign(i,{dx:clamp(angle(face(g.p,landung)-g.p.yaw),-.035,.035),
     dy:clamp(h-g.p.pitch,-.03,.03),fire:false,aim:false})
   }
  },
  abzug(g,w){schussAuf[w.id]??=r(g.sw.active-flug)},
  nachTakt(g,i,k){
   const {sw,p}=g,jetzt=sw.active
   if(sw.phase!==phasen.at(-1)[1])phasen.push(ausgabe(g))
   if(!sw.seat&&k%12===0&&besucht.length<fussweg.length){
    const name=fussweg[besucht.length]
    // Der Mittelpunkt des Helidecks liegt im Rumpf der abflugbereiten
    // Leitung. Den Eintritt auf der realen, tragenden Westplatte prüfen.
    const belegt=name==='Helideck'?Math.abs(p.x-h.x)<h.w/2-.33&&Math.abs(p.z-h.z)<h.d/2-.33&&
     Math.abs(p.y-h.y)<.05:len(p,m.nodes[name])<1.25
    if(belegt)besucht.push(name)
   }
   if(sitz!==sw.seat){
    sitze.push(ausgabe(g))
    if(sw.seat){
     assert(i.use,'Einstieg ohne Aktion')
     einstieg=jetzt
     if(sw.seat==='heli')flug=jetzt
    }else if(sitz){
     assert(sw.passed[sitz])
     abschnitt.push([sitz,r(jetzt-einstieg),r(p.x),r(p.y),r(p.z)])
     if(n==='F'&&sitz==='gondel'&&!geladen){sitz=null;throw pause}
    }
    sitz=sw.seat
   }
   if(k%12)return
   for(const a of sw.reserve){
    const status=reserve[a.id]??=[]
    if(status.at(-1)?.[1]!==a.status)status.push([r(jetzt),a.status])
   }
   if(sw.seat!=='heli'||eigeneFahrt(g).state!=='fahrt')return
   const id=aufgabe(g)[3],leitung=sw.konvoi.find(v=>v.id==='swiss09/leitung')
   if(!leitung.hp)assert(!['transport','talflug','grat','tal'].includes(id.split('/')[1]))
   const b=fahrtBlick(g,m)
   for(const w of sw.konvoi){
    const key=w.id.split('/')[1]
    if(key==='leitung'&&!w.hp)frueh??=[r(jetzt-flug),r(w.x)]
    if(sicht[key]==null&&sichtfenster(g,m,w)&&imBlick(b,w))sicht[key]=r(jetzt-flug)
   }
   const d=len(b,landung)
   if(d<(sicht.Landepiste?.[1]??Infinity)&&imBlick(b,landung)&&clear(g,b,landung))
    sicht.Landepiste=[r(jetzt-flug),r(d)]
  }
 }
 let ergebnis
 for(;;){
  try{ergebnis=spielen(s,0,()=>{},optionen);break}
  catch(e){
   if(e===pause){
    assert(spiel.schreibe(s))
    const q=lauf(storage).weiter()
    assert(q&&!q.sw.seat&&q.sw.passed.gondel&&!q.sw.passed.heli)
    assert.deepEqual(zustand(q),JSON.parse(JSON.stringify(zustand(s))))
    s=q;geladen=true
    optionen.leitweg=leitweg.slice(leitweg.indexOf('Talperron')+1)
   }else if(e===warten){
    const vor=ausgabe(s)
    for(let j=0;j<8*120;j++)step(s,{},dt)
    assert(!s.sw.seat&&!s.sw.passed.heli&&s.mode==='play')
    assert.equal(fahrtZiel(s,m)?.aktion,'ein')
    verzoegert=[vor,ausgabe(s)]
    optionen.leitweg=['Kameraplatz','Flugplatzrand']
   }else throw e
  }
 }
 const {sw}=s
 assert(sw.done&&sw.passed.heli&&sw.passed.gondel&&!sw.seat&&s.mode==='report')
 assert.equal(sw.rows[5].end,'Flugplatzrand')
 assert(len(s.p,m.exit)<=3.25)
 assert.deepEqual(s.enemies.map(e=>e.posten),besetzung)
 assert.equal(new Set(sw.konvoi.map(v=>v.id)).size,sw.konvoi.length)
 assert.deepEqual(phasen.map(q=>q[1]),[1,2,3,4,5,6])
 assert.equal(abschnitt.filter(([art])=>art==='gondel').length,n==='E'?3:1)
 assert.equal(abschnitt.filter(([art])=>art==='heli').length,1)
 assert(deck&&flug>0)
 if(n==='F'){
  assert(geladen)
  const bericht=spiel.ziel(s),weiter=lauf(storage).weiter()
  const nacht=karte(weiter.op)
  assert.equal(bericht.n,9)
  assert.deepEqual([weiter.op,nacht.name,nacht.start.name,weiter.sw.phase],['swiss10','Schwarzer Himmel','Waldrand',1])
  assert.equal(len(weiter.p,nacht.nodes.Waldrand),0)
  assert.equal(spiel.naechste(bericht).op,weiter.op)
  console.log('Anschluss',s.op,weiter.op,nacht.start.name,weiter.p.x,weiter.p.z)
 }
 if(n==='E')assert(verzoegert)
 const suchflug=!!sw.konvoi.find(w=>w.id==='swiss09/R3').suchflug
 const zeit=sw.rows.map(q=>r(q.wait))
 const result={lauf:n,beobachtung:sw.oberalp,id:s.op,stufe:s.difficulty,sekunden:ergebnis.sekunden,meter:ergebnis.meter,
  deck,ende:[r(s.p.hp),r(s.p.x),r(s.p.y),r(s.p.z),s.mode],abschnitt,sitze,phasen,wartezeit:zeit,
  einAus:r(uebergang),geladen,verzoegert,suchflug,frueh,sicht,schussAuf,bordschuesse:sw.ride.schuss,
  reserve,besucht}
 console.log(JSON.stringify(result))
 if(n==='A')assert(!suchflug&&sw.oberalp.empfang&&sw.oberalp.erkannt)
 assert(sw.oberalp.ladung!==null)
 if(n==='B')assert(frueh?.[1]<910&&suchflug)
 if(n==='C')assert(sicht.raupe1!=null)
 if(n==='D')assert(sicht.raupe2!=null&&sicht.Landepiste)
 assert.deepEqual(besucht,fussweg,'Zwischenhalt fehlt oder Abfolge falsch')
}
if(process.argv[1]?.endsWith('oberalp-wege.mjs')){
 for(const n of process.argv[2]?.split(',')??Object.keys(routen))pruefeOberalp(n,process.argv[3])
}
