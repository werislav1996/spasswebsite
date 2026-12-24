// Isolierter Bewegungs- und Richtungswechseltest. Kontrollpunkte und
// Gefechte werden separat im vollständigen Routentest geprüft.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {stand,move,len} from '../space.js'
import {weg} from '../swiss-wege.js'
import {ortsbild} from '../swiss-ortsraum.js'
import {abfahrt} from '../swiss-konvoi.js'

const wege={
 1:['Papierlager|Zeitungsverkauf|Abonnementsbüro|Drucksaal','Hoftor|Hofgang|Velounterstand|Gemeinschaftshof'],
 2:['Schalter|Personalkontrolle|Ausweiskontrolle|Dienstgang|Personalflur|Crewschleuse|Hallentür Süd|Südlicher Vorraum|Zollzugang|Abflughalle','Personalflur|Personal-WC','Crewschleuse|Pausenraum Crew','Frachtannahme|Waagkurve|Einfahrt Waage|Frachtwaage'],
 3:['Servicehalle|Ersatzteillager|Materialübergabe|Reifenmontage|Anlieferung|Laderand|Schleppkurve|Tor'],
 4:['Gartenhaus|Rosentor|Pflegeweg|Rosenbogen|Rosengarten','Poolrand|Badehaus|Umkleide|Gartenabsatz|Hangkehre|Uferabsatz|Liegewiese|Badesteg'],
 5:['Flussufer|Mühlentor|Hofmauer|Mühlenquai|Bäckergasse|Backhaustor|Schmale Gasse|Marktbogen|Kornmarkt','Mehllager|Mehlhof|Speichertor|Kopfsteinplatz'],
 6:['Flughalle|Nordtor Flughalle|Westpodest Flugstand|Weststeg|Flugstand|Oststeg|Ostpodest Flugstand|Startvorplatz|Startfeld','Werkzeugraum|Segelmacherei|Packerei|Transporthof','Unterführung|Werkstrasse|Transporthof'],
 7:['Streckenposten|Bergungsbucht|Bergungssteg|Gischt'],
 8:['Materialgang|Materialschleuse|Ausgabeflur|Kantineneingang|Kantine','Ausgabeflur|Schichtausgabe','Schlaftrakt|Stationsflur|Sprechstunde|Sanitätsgang|Sanität','Stationsflur|Stationszimmer|Behandlung|Sprechstunde'],
 9:['Hinterhof|Hofweg|Skischuhweg|Käsereigasse|Gästeeingang|Gasthaus|Stationsgasse|Stationsplatz|Talstation','Hinterhof|Wirtschaftshof|Skiausgabe|Skiverleih|Skikeller|Talstation','Bergstation|Bergrettung|Trockenraum|Betriebsraum'],
 12:['Schaltraum|Kabeltrasse|Bühnentor|Ladehof Medienhaus|Antritt Technik|Seitenausgang']
}
const fehler=[]
let meter=0,anzahl=0
for(const n of folge){
 const m=karte(kennung(n)),s=newGame(false,m.id),N=m.nodes
 for(const d of s.sw.doors)d.ziel=d.open=1
 const teile=[]
 ortsbild(new Proxy({},{get:(_,art)=>(...v)=>teile.push([art,v])}),m)
 for(const [art,v] of teile){
  const werte=art==='sign'?v.slice(1,7):v.slice(0,6)
  assert(werte.every(Number.isFinite),n+' '+art+' '+werte)
  if(art==='box')assert(werte.slice(3).every(x=>x>0))
 }
 for(const e of m.ways.filter(q=>q.aufPlatte)){
  assert(e.nurWeg&&e.a.y===e.b.y)
  const {a,b}=e
  for(let i=0;i<=100;i++){
   const u=i/100,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u
   assert(!m.boden(x,z).some(q=>q.w===e),'verdeckte Zweitfläche')
   const h=untergrund(m,x,z,a.y)
   assert(Math.abs(h-a.y)<.14,m.id+' ohne Platte '+a.name+' '+b.name+' '+[x,z,h])
  }
 }
 if(n===6){
  for(const [a,b] of [['Aussentor','Unterführung'],['Unterführung','Werkstrasse'],['Werkstrasse','Transporthof']]){
   const p=m.ways.filter(e=>e.a.name===a&&e.b.name===b)
   assert.equal(p.length,1);assert.equal(p[0].w,12)
   if(a==='Aussentor')assert.equal(p[0].b.phase,5)
  }
  assert.deepEqual(m.konvoi.ufer.map(p=>p.name),['Aussentor','Unterführung','Werkstrasse','Verladeplatz'])
  assert.equal(m.konvoi.ufer[1].phase,6)
  // Die Einfahrt ist zunächst frei. Erst der fahrbereite Ufertransport
  // sperrt die Mittellinie, beide Randstreifen bleiben begehbar.
  const [a,b]=m.konvoi.ufer,L=Math.hypot(a.x-b.x,a.z-b.z)
  assert(stand(s,a.x,0,a.z))
  const wagen=s.sw.konvoi.find(v=>v.id==='swiss06/ufer')
  s.t=wagen.los
  abfahrt(s,wagen,()=>{})
  assert(!stand(s,a.x,0,a.z))
  for(const j of [-1,1])for(const rueck of [false,true]){
   const [A,B]=rueck?[b,a]:[a,b],dx=j*(b.z-a.z)*3.75/L,dz=-j*(b.x-a.x)*3.75/L
   const p={x:A.x+dx,y:0,z:A.z+dz},anz=Math.ceil(L/.08)
   for(let i=0;i<anz;i++)move(s,p,(B.x-A.x)/anz,(B.z-A.z)/anz,.32)
   assert(Math.hypot(p.x-B.x-dx,p.z-B.z-dz)<.12,JSON.stringify(p))
   meter+=L;anzahl++
  }
 }
 for(const zug of wege[n]||[])for(const rueck of [false,true]){
  const pfad=zug.split('|').map(q=>N[q])
  if(rueck)pfad.reverse()
  let gesamt=0
  for(let i=1;i<pfad.length;i++){
   const a=pfad[i-1],b=pfad[i],p={x:a.x,y:a.y,z:a.z}
   const schritte=weg(s,a,b)
   assert(schritte.length,m.id+' '+a.name+' '+b.name)
   for(const q of schritte){
    const l=len(p,q),anz=Math.max(1,Math.ceil(l/.085)),dx=(q.x-p.x)/anz,dz=(q.z-p.z)/anz
    for(let k=0;k<anz;k++)move(s,p,dx,dz,.32)
    if(len(p,q)>.16||!stand(s,p.x,p.y,p.z,.31,1.73)){
     fehler.push([n,a.name,b.name,...[p.x,p.y,p.z,q.x,q.y,q.z].map(x=>+x.toFixed(2))]);break
    }
    gesamt+=l
   }
  }
  meter+=gesamt;anzahl++
 }
}
console.log({anzahl,meter:Math.round(meter),fehler})
assert.equal(fehler.length,0)
