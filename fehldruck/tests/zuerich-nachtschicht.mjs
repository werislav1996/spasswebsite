// Echte Eingaben in step() über den Testspieler. Die Messung beobachtet nur,
// auch der Blick auf die Anschrift und der Missionswechsel bleiben im Spiel.
import assert from 'node:assert/strict'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {len} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss01'),N=m.nodes,markt=m.guides[0].slice(1).map(q=>q.name)
const haus='Garderobe|Hoftreppe|Spielhof|Gemeinschaftshof|'
const tor='Tramhalt|Tramquerung|Südtrottoir|Hofdurchfahrt|Hallentor|Werkplatz|'
const lager='Anlieferung|Seiteneingang|Papierlager|Drucksaal|Lieferhof'
const touren={
 Markt:markt,
 Fahrgasse:(haus+'Tiefgarage|Garagenrampe|'+tor+'Rampenbogen|Fahrgasse|Gewerbehof|'+lager).split('|'),
 Werkstatt:(haus+'Parkfelder|Einkaufshalle|Durchfahrt|Haltekante|'+tor+
  'Instandhaltung|Werkstattgang|Warenprüfung|Rollenwechsel|Torausfahrt|'+lager).split('|'),
 Rundweg:(haus+'Parkfelder|Einkaufshalle|Marktgasse|Marktplatz|Tramhalt|Tramquerung|Hofdurchfahrt|Hallentor|Gewerbehof|Seiteneingang|Papierlager|Drucksaal|Lieferhof').split('|'),
 Rückweg:[...markt.slice(0,markt.indexOf('Versand')+1),
  'Sanitätsraum','Papierlager','Sanitätsraum','Versand','Rollenbahn','Drucksaal',
  'Maschinengang','Personalausgang','Personaltür','Laderampe','Hofausgang','Leergut','Ausgabe','Lieferhof']
}
const rund=x=>+x.toFixed(2)
// Zusatzlauf mit normaler Gegenwehr ausserhalb des Werks. Im Hof selbst
// bleiben das Abzugsignal und die Schusstaste losgelassen. Keine KI-Eingriffe.
if(process.argv.includes('OhneHofschuss'))touren.OhneHofschuss=m.guides[1].slice(1).map(q=>q.name)
for(const [name,leitweg] of Object.entries(touren)){
 if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
 const db=new Map(),speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const l=lauf(speicher),s=l.start(1,false,'normal'),hinweise=[],checkpoint=[]
 // Die Streckenbilanz misst die Abstände tatsächlich besuchter Abzweige
 // und Arbeitsplätze. Keine Annahme darüber, was Menschen wahrnehmen.
 const teile=[],entscheidungen=['EG · Briefkästen','Spielhof','Gemeinschaftshof','Tiefgarage',
  'Parkfelder','Garagenrampe','Einkaufshalle','Tramhalt','Tramquerung','Südtrottoir','Hofdurchfahrt',
  'Hallentor','Werkplatz','Rampenbogen','Fahrgasse','Instandhaltung','Werkstattgang','Warenprüfung',
  'Rollenwechsel','Torausfahrt','Gewerbehof','Anlieferung','Seiteneingang','Marktgasse','Marktplatz',
  'Arkaden','Ladenpassage','Versand','Sanitätsraum','Rollenbahn','Papierlager','Drucksaal',
  'Maschinengang','Personalausgang','Personaltür','Laderampe','Hofausgang','Leergut','Ausgabe']
 const faltblatt=new Set(entscheidungen),punkte=entscheidungen.map(k=>N[k])
 let vorher=null,zuletzt=null,schuss=0,luecke=0,anfang=null,hofmeter=0
 function melde(q,k){
  const {meters,active}=q.sw
  if(vorher)teile.push({von:vorher.k,nach:k,m:rund(meters-vorher.m),s:rund(active-vorher.s)})
  vorher={k,m:meters,s:active}
 }
 const r=spielen(s,name==='Markt'||name==='Rückweg'?0:1,(e,q)=>{
  if(e.type==='swissSave'){
   assert(l.schreibe(q),'Kontrollpunkt '+q.stage)
   assert(lesen(JSON.stringify(q)),q.op+' · Laden '+q.stage)
   checkpoint.push(q.stage)
  }
  if(e.type==='hint'&&e.text==='R17 · Zürich Flughafen'){
   assert(!q.sw.done&&q.mode==='play'&&q.sw.evidence)
   hinweise.push([rund(q.sw.active),rund(q.p.x),rund(q.p.z),rund(len(q.p,m.exit))])
   melde(q,'R17')
  }
 },{leitweg,zuFuss(q,i){
  const {x,z}=q.p
  if(name!=='OhneHofschuss'||x<=54||x>=171||z<=228||z>=254)return
  anfang??={m:q.sw.meters,schüsse:q.stats.shots}
  hofmeter=q.sw.meters-anfang.m
  assert.equal(q.stats.shots,anfang.schüsse)
  i.fire=false;i.pressed=false
 },nachTakt(q,i,t){
  if(q.stats.shots!==schuss){
   if(zuletzt!=null)luecke=Math.max(luecke,q.sw.active-zuletzt)
   schuss=q.stats.shots;zuletzt=q.sw.active
  }
  if(t%12!==1)return
  const p=punkte.find(a=>len(q.p,a)<2.2)
  if(!p||vorher?.k===p.name)return
  melde(q,p.name)
 }})
 melde(s,'Lieferhof')
 const besucht=teile.map(t=>t.von)
 for(const k of leitweg.filter(n=>faltblatt.has(n)))assert(besucht.includes(k),name+' · '+k+' fehlt')
 assert.equal(hinweise.length,1)
 assert(hinweise[0][0]<s.sw.active&&s.sw.done&&s.sw.evidence&&s.mode==='report')
 assert(besucht.includes('Drucksaal')&&s.sw.rows[5].end==='Lieferhof')
 if(name==='Rückweg')assert.equal(besucht.filter(n=>n==='Sanitätsraum').length,2)
 if(name==='Fahrgasse')assert(!besucht.includes('Marktplatz'))
 if(name==='OhneHofschuss')assert(hofmeter>110)
 const fort=l.naechste(l.ziel(s))
 assert.equal(fort.op,'swiss02')
 assert.equal(karte(fort.op).start.name,'Parkdeck')
 assert(len(fort.p,karte(fort.op).start)<1)
 const werk=teile.filter(t=>['Werkplatz','Rampenbogen','Fahrgasse','Instandhaltung','Werkstattgang','Warenprüfung','Gewerbehof','Rollenwechsel','Torausfahrt'].includes(t.von))
 console.log(JSON.stringify({name,m:r.meter,s:r.sekunden,alarme:r.alarm,schüsse:r.schuesse,
  ersteSicht:r.sicht,schusspause:rund(luecke),checkpoint,hinweis:hinweise[0],fort:fort.op,
  besuche:besucht,werk,ohneSchuss:hofmeter?rund(hofmeter):undefined,
  längsteAbstände:teile.sort((a,b)=>b.s-a.s).slice(0,3)}))
}
