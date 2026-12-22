// Vollständige Wege mit dem Eingabespieler der Kampagne. Der Wegfinder löst
// jeden Zwischenhalt über den tatsächlich gebauten Graphen auf. Keine Vorgaben
// von Position, Gesundheit, Ausrüstung, Reserveauslösung oder Belegstatus.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lauf} from '../swiss-lauf.js'
import {aufgabe} from '../swiss-einsatz.js'
import {len,stand,dist,angle,face,eyes} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss08'),N=m.nodes
assert.deepEqual([m.id,m.n,m.name,m.start.name,m.exit.name],
 ['swiss08',8,'Réduit','Fahrzeughalle','Bergportal'])
const wohn='Grossküche|Wäscheausgabe|Schlaftrakt|Sanität|Liftvorraum'
const dienst='Materialgang|Filterkammer|Rückkühler|Rohrschacht|Servicetreppe'
const haupt='Prüfstand|Schichtausgabe|Kantine|Druckschleuse|'+wohn
const werk='Werkstatt|'+dienst
const maschinen='Montageweg|Maschinensaal|Schaltnische'
const wasser='Pumpenraum|Wasserwerk|Wartungsbrücke|Abgang|Schaltnische'
const lift='Lastenlift|Bergportal'
const abluft='Archivschwelle|Abluft|Bergportal'
const wege={
 A:[haupt,maschinen,'Regie','Regie|'+lift],
 B:[werk,wasser,'Regie','Regie|Schnittplatz|Filmarchiv|'+abluft],
 C:['Prüfstand|Schichtausgabe|'+dienst,maschinen,'Schnittplatz','Nottreppe|Schnittplatz|Regie|'+lift],
 D:['Werkstatt|Materialgang|Kantine|Spülküche|'+wohn,wasser,'Schnittplatz','Nottreppe|Schnittplatz|Filmarchiv|'+abluft],
 E:['Prüfstand|Schichtausgabe|Kantine|Druckschleuse|Fahrdienst|Rückkühler|Rohrschacht|Servicetreppe',
    wasser,'Filmarchiv','Nottreppe|Schnittplatz|Filmarchiv|Schnittplatz|Regie|'+lift],
 F:[werk,maschinen,'Filmarchiv','Nottreppe|Schnittplatz|Filmarchiv|'+abluft],
 G:[werk,maschinen,'Filmarchiv','Nottreppe|Schnittplatz|Filmarchiv|'+abluft+
    '|Abluft|Archivschwelle|Filmarchiv|Schnittplatz|Regie|'+lift],
 // Früh ins Archiv, mit derselben Kabine hinauf und zurück. Erneut durch
 // die Räume der Nachtschicht laufen und diesmal die Abluft nehmen.
 H:[werk,maschinen,'Filmarchiv','Nottreppe|Schnittplatz|Filmarchiv|Schnittplatz|Regie|Lastenlift|'+
    'Lift oben|Regie|Schnittplatz|Filmarchiv|'+abluft]
}
const patronen=s=>Object.fromEntries(s.w.slots.filter(Boolean).map(g=>[g.id,[g.mag,g.reserve]]))
const rund=x=>Math.round(x*100)/100
function pruefe(id){
 const [oben,unten,ort,ende]=wege[id]
 const leitweg=['Fahrzeughalle',oben,'Schachtende','Kabelgang',unten,'Schaltgang','Schaltwarte',ende].join('|').split('|')
 const s=newGame(false,m.id),sw=s.sw
 s.difficulty='normal'
 const posten=s.enemies.map(e=>e.posten)
 assert.equal(new Set(posten).size,44)
 assert.equal(s.enemies.filter(e=>!e.sw.reserve).length,36)
 assert.deepEqual(sw.reserve.map(r=>[r.auslöser,r.ids.length]),[['A',2],['D',3],['lift',3]])
 for(const e of s.enemies)assert(stand(s,e.x,e.y,e.z,.36,1.79),'Posten '+e.posten)
 for(const [j,[x,z,y,posten]] of [[2.6,2.2,0,18],[32,19.6,0,20],[16,7.6,3.1,23]].entries()){
  const p=m.posts[j]
  assert.deepEqual([p.x,p.z,p.y],[x,z,y])
  assert(stand(s,x,y,z,.36,1.79),p.room)
  assert(len(s.enemies[posten],p)<.01,p.room+' versetzt')
 }
 const getroffen=[],phasen=[],besucht=new Set(),befehle=new Set()
 const fahrten=[]
 let inKabine=false,ruf
 let ton=0,beleg=false,vorzeitig=false,vorHalle,letzter=0,meter=0
 let leer={s:0,m:0},von='Fahrzeughalle',kontakt=null
 const beobachte=e=>{
  if(e.type==='hint'&&e.text==='Machtübergabe in Bern · Kopie gesichert'){
   getroffen.push(['Regie','Schnittplatz','Filmarchiv'].find(k=>len(s.p,N[k])<=7.1))
  }
  if(e.type==='sound'&&e.name==='camera')ton++
  if(e.type==='swissSave')phasen.push(sw.phase)
 }
 const daten=spielen(s,0,beobachte,{
  leitweg,
  zuFuss(q,i){
   // Beim Durchqueren eines anderen Filmraums den Blick über die Geräte
   // führen. Auch im Rücklauf bleibt die Aufnahme eine echte Blickaktion.
   if(sw.evidence)return
   if(id==='G'&&vorzeitig&&len(q.p,N[ort])<6.9){
    const [text,punkt]=aufgabe(q)
    if(text==='Aufnahme ansehen · '+ort){
     const [x,y,z]=punkt,a=eyes(q.p),ziel={x,y,z}
     // Den Blick auch beim Rückweg von der Archivschwelle aus auf den
     // sichtbaren Koffer richten. Die Bewegung geht weiter zum nächsten Halt.
     const dx=angle(face(a,ziel)-q.p.yaw)
     const richtung=Math.atan2(i.x||0,i.z||0)+(i.dx||0)-dx
     const bewegung=Math.hypot(i.x||0,i.z||0)
     Object.assign(i,{dx,dy:Math.atan2(y-a.y,dist(a,ziel))-q.p.pitch,
      x:bewegung*Math.sin(richtung),z:bewegung*Math.cos(richtung)})
    }
   }
   for(const name of ['Regie','Schnittplatz','Filmarchiv']){
    if(name===ort&&(id!=='G'||vorzeitig))continue
    if(len(q.p,N[name])<7.35){
     i.dy=1.15-q.p.pitch
     i.pressed=i.fire=false
    }
   }
  },
  nachTakt(q,i,k){
   const p=q.p
   if(beleg)assert.equal(sw.evidence,true,'Aufnahme verloren')
   beleg=sw.evidence
   if(!vorHalle&&len(p,N.Kabelgang)<4.6)vorHalle=patronen(q)
   if(sw.seat)besucht.add(sw.seat)
   if(inKabine&&!sw.seat)fahrten.push(Math.round(p.y))
   inKabine=!!sw.seat
   if(id==='H'&&sw.reserve[2].ruf!=null){
    ruf??=sw.reserve[2].ruf
    assert.equal(sw.reserve[2].ruf,ruf,'Nachtschicht zweimal gerufen')
   }
   if(k%12===0){
    for(const name of leitweg)if(len(p,N[name])<1.25)besucht.add(name)
    if(id==='F')assert(len(p,N.Kantine)>20,'Umweg durch die Kantine')
    for(const r of sw.reserve){
     if(r.status==='bereit')assert(!befehle.has(r.id),'Reaktiviert '+r.id)
     else befehle.add(r.id)
    }
   }
   // Längste zusammenhängende Fussstrecke ohne eigenen Feuerbefehl,
   // Zielvorgang, Nachladen, Benutzen oder sichtenden Gegner.
   if(i.fire||i.aim||i.reload||i.use||sw.seat||q.enemies.some(e=>e.hp>0&&e.visible)){
    if(i.fire||i.aim||q.enemies.some(e=>e.hp>0&&e.visible))kontakt??=rund(sw.active)
    letzter=sw.active;meter=sw.meters
    von=[...besucht].at(-1)||m.start.name
   }else if(sw.meters-meter>leer.m){
    leer={von,s:rund(sw.active-letzter),m:rund(sw.meters-meter),bis:[rund(p.x),rund(p.z)]}
   }
   if(id==='G'&&!vorzeitig&&len(p,m.exit)<.7){
    assert.equal(sw.evidence,false)
    assert.equal(q.mode,'play')
    const [text,ziel]=aufgabe(q)
    assert.match(text,/Zurück zur Aufnahme/)
    assert(ziel&&ziel[0]<p.x-2&&ziel[2]<p.z-2,text)
    vorzeitig=true
   }
  }
 })
 assert.deepEqual(getroffen,[ort])
 assert.equal(ton,1)
 assert.equal(sw.done,true)
 assert.equal(s.mode,'report')
 assert.equal(daten.stufe,'normal')
 assert.deepEqual(s.enemies.map(e=>e.posten),posten)
 assert.deepEqual([...new Set(phasen)],phasen,'Kontrollpunkt wiederholt')
 for(const name of leitweg){
  if(['Bergportal','Lastenlift','Lift oben'].includes(name))continue
  assert(besucht.has(name),'Verpasst '+name)
 }
 assert.equal(besucht.has('lift'),ende.includes('Lastenlift'))
 if(id==='H'){
  assert.deepEqual(fahrten,[12,0])
  assert.equal(sw.reserve[2].quelle,'Liftmotor')
  assert(Number.isFinite(ruf))
 }
 assert.equal(vorzeitig,id==='G')
 assert(vorHalle)
 const db=new Map(),kampagne=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 assert.equal(kampagne.naechste(kampagne.ziel(s)).op,'swiss09')
 assert.equal(kampagne.weiter().op,'swiss09')
 console.log(JSON.stringify({id,karte:m.name,beleg:ort,sekunden:daten.sekunden,meter:daten.meter,
  kontakt,sicht:daten.sicht,leer,vorHalle,amZiel:patronen(s),hp:daten.hp,
  reserve:daten.reserve,phasen,vorzeitig,fahrten,naechste:karte(kampagne.weiter().op).name}))
}
for(const id of process.argv.slice(2).length?process.argv.slice(2):Object.keys(wege)){
 assert(Object.hasOwn(wege,id),id)
 pruefe(id)
}
