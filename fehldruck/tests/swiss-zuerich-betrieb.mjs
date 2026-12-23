// Zürich · echte Kampagneneingaben. Standardlauf prüft R2 vom ersten
// Alarm bis zur Halle. --alle ergänzt die drei übrigen Kombinationen.
import assert from 'node:assert/strict'
import {spielen} from './swiss-weg.mjs'
import {lauf} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {ausfahrt} from '../swiss-zuerich-nachtschicht.js'
import {anschriften} from '../swiss-zuerich-r17.js'
import {clear,dist,len,stand,wall} from '../space.js'
import {gang} from '../swiss-wege.js'
import {ausstieg,fahrzeugMasse} from '../swiss-fuhrpark.js'

const m=karte('swiss01'),N=m.nodes
const namen=s=>s.split('|')
const hof=namen('Garderobe|Hoftreppe|Spielhof|Gemeinschaftshof|Parkfelder|Einkaufshalle|Durchfahrt|Haltekante|Tramhalt|Tramquerung|Südtrottoir|Hofdurchfahrt|Hallentor|Werkplatz')
const lager=namen('Anlieferung|Torstütze|Seiteneingang|Papierlager|Drucksaal')
const markt=m.guides[0].slice(1,-1).map(q=>q.name)
const tor=namen('Laderampe|Hofausgang|Lieferhof')
const person=namen('Maschinengang|Personalausgang|Personaltür|Laderampe|Hofausgang|Leergut|Ausgabe|Lieferhof')
const routen=[
 ['Fahrgasse',...hof,'Rampenbogen','Fahrgasse','Gewerbehof',...lager,...tor],
 ['Werkstatt',...hof,'Instandhaltung','Werkstattgang','Warenprüfung','Rollenwechsel','Torausfahrt','Altpapierrückgabe',...lager,...person],
 ['Markt · Tor',...markt,...tor],
 ['Markt · Personaltür',...markt,...person]
]

function flaechen(s){
 assert.equal(N.Garderobe.phase,1,'Wohnungsgarderobe nicht überschreiben')
 for(const a of ['Torausfahrt','Anlieferung']){
  for(const [von,bis] of [[N[a],N.Altpapierrückgabe],[N.Altpapierrückgabe,N[a]]])assert(gang(s,von,bis),a)
 }
 assert(gang(s,N.Gewerbehof,N.Anlieferung))
 const deckung=m.solids.find(b=>b.id==='Altpapierwagen')
 assert(!stand(s,deckung.x,4,deckung.z,.32,1.76))
 const hit=wall(s,{x:deckung.x,y:5.08,z:245},{x:0,y:0,z:-1},4)
 assert.equal(hit.body?.id,deckung.id,'Deckung am Wagen')
 const d=[deckung.x-N.Torausfahrt.x,N.Anlieferung.x-deckung.x]
 assert(d.every(l=>l>10&&l<=15),'Abstände zur Übergabe '+d)
 const {x,z,w}=ausfahrt
 for(let j=-w/2+.35;j<w/2;j+=.21){
  assert(stand(s,x+j,4,z+.5,.32))
  assert(!stand(s,x+j,4,z-.03,.32),'Schrankenfeld')
 }
 const [heck]=anschriften(m.props.find(b=>b.type==='ausgabe'))
 for(const y of [5.49,5.74]){
  for(const u of [-.89,0,.89])assert(clear(s,{x:312,y:5.65,z:297},{x:heck.x+u,y,z:heck.z},.01,true),'Freie Heckschrift '+u)
 }
 assert(!clear(s,{x:113,y:5.65,z:238.85},{x:125,y:5.65,z:238.85},.01,true),'Mauer hinter dem Zähler')
}
function tour([name,...leitweg]){
 const db=new Map(),serie=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 const s=serie.start(1,false,'normal')
 flaechen(s)
 const v=s.sw.konvoi.find(q=>q.id==='swiss01/R2'),ids=v.sitze
 const gruppe=ids.map(i=>s.enemies[i]),start={x:v.x,y:v.y,z:v.z}
 const {w,d}=fahrzeugMasse(v.kind)
 assert.deepEqual(ids,[35,36,37])
 assert(gruppe.every(e=>e.board===v.id))
 const sitz=new Set(ids),abstand=new Map(),ziel=leitweg.includes('Personaltür')?255.8:248
 let letzte={...start},halt=false,oeffnet=false,hinweis=0,ausgang=null,cp5=null
 let x=s.p.x
 const reihe=leitweg.includes('Werkstattgang')?['Warenprüfung','Altpapierrückgabe','Anlieferung']:leitweg.includes('Fahrgasse')?['Rampenbogen','Fahrgasse','Anlieferung']:['Versand','Rollenbahn']
 reihe.push('Drucksaal')
 const result=spielen(s,leitweg.includes('Hallentor')?1:0,e=>{
  if(e.type==='hint'&&e.text==='R17 · Zürich Flughafen')hinweis++
  if(e.type==='swissSave'){
   assert(serie.schreibe(s))
   const stand=serie.weiter()
   assert.equal(stand.stage,s.stage)
   assert.deepEqual(stand.sw.konvoi,JSON.parse(JSON.stringify(s.sw.konvoi)))
   if(s.stage===5)cp5=stand
  }
 },{leitweg,nachTakt(q){
  if(reihe.length&&len(q.p,N[reihe[0]])<1.1)reihe.shift()
  if(x<N.Personaltür.x&&q.p.x>=N.Personaltür.x)ausgang=q.p.z
  x=q.p.x
  if(v.zustand==='bereit')return
  assert(len(v,letzte)<.18,'Sprung auf der Anfahrt')
  if(!halt){
   assert(v.z>=letzte.z&&v.x===start.x,'Zufahrt im Lieferkorridor')
   for(const a of [-1,1])for(const b of [-1,1]){
    assert(stand(q,v.x+a*(w/2-.12),v.y,v.z+b*(d/2-.12),.12,2.53,k=>k.fahrzeug===v.id),'Fahrzeugumriss')
   }
   if(v.door>0){
    assert(len(v,N.Lieferbucht)<.02)
    assert(v.speed===0)
    for(const e of gruppe){
     const p=ausstieg(v,e.seat)
     assert(stand(q,p.x,p.y,p.z,.32,1.76),'Ausstiegsseite '+e.id)
    }
    halt=true
   }
  }
  letzte={x:v.x,y:v.y,z:v.z}
  if(v.door>0&&v.door<1)oeffnet=true
  for(const e of gruppe){
   if(e.board){
    assert(sitz.has(e.id)&&e.board===v.id,'Doppelter Einstieg')
   }else if(sitz.delete(e.id)){
    assert(halt&&oeffnet&&v.door===1)
    assert(len(e,ausstieg(v,ids.indexOf(e.id)))<.02,'Ausstieg '+e.id)
    abstand.set(e.id,{x:e.x,y:e.y,z:e.z})
   }else if(e.hp>0){
    assert(len(e,abstand.get(e.id))<.18,'Sprung zu Fuss '+e.id)
    abstand.set(e.id,{x:e.x,y:e.y,z:e.z})
   }
  }
 }})
 assert.equal(s.mode,'report')
 assert(s.sw.done&&s.sw.evidence&&cp5)
 assert.equal(hinweis,1)
 assert.equal(sitz.size,0)
 assert.deepEqual(reihe,[],'Vorgesehene Route')
 assert(Math.abs(ausgang-ziel)<(ziel===248?4:.8),'Ausgang bei '+ausgang)
 assert.equal(s.sw.konvoi.filter(q=>q.id===v.id).length,1)
 assert.equal(s.sw.reserve.filter(q=>q.id==='R2').length,1)
 const log=s.sw.protokoll.filter(e=>e.id==='R2'||e.id===v.id)
 for(const a of ['Abfahrt','Halt','Tür offen'])assert.equal(log.filter(e=>e.aktion===a).length,1,a)
 for(const id of ids){
  const weg=log.filter(e=>e.figur===id).map(e=>e.aktion)
  assert.deepEqual(weg,['Ausstieg','Zu Fuss','Erreicht · Versand','Erreicht · Drucksaal'],'R2 / '+id)
 }
 assert(dist(start,v)>26)
 assert.deepEqual(cp5.sw.reserve.map(r=>r.id),s.sw.reserve.map(r=>r.id))
 console.log(JSON.stringify({name,sekunden:result.sekunden,meter:result.meter,ausgang,alarm:result.alarm,log}))
}
for(const r of process.argv.includes('--alle')?routen:routen.slice(0,1))tour(r)
