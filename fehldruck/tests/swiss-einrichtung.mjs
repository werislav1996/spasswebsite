// Inneneinrichtung über alle Karten. Dies prüft die tatsächlich erzeugten
// Baukörper und die Geometrieaufrufe, unabhängig von einer WebGL-Vorschau.
import assert from 'node:assert/strict'
import {karte} from '../swiss-karte.js'
import {raumBild} from '../swiss-innenbild.js'
import {mobiliar} from '../swiss-requisiten-bild.js'
import {sonderformat,bezeichnung} from '../swiss-inventar.js'
import {plaene} from '../swiss-raumplan.js'
import {stellplan} from '../swiss-stellplan.js'

// Zürich ergänzt Behandlung, Schichtgarderobe, Verbrauchsmaterial und Schichtbüro.
const erwartet=[30,24,12,41,11,16,14,32,17,15,15,20]
const werte={},verbaut=new Set(),motive=new Set(),belaege=new Set(),lichter=new Set()
let neu=0,gesamt=0,anker=0,teile=0,treppen=0
const wichtig={
 1:['Drucksaal/presse','Drucksaal/band','Drucksaal/rollen','Korrekturplatz/pult','Küche/kueche','Bad/wc'],
 2:['Abflughalle/zeitung','Abflughalle/kaffee','Personal-WC/kabine'],
 3:['Küche/kuehl','Küche/ofen','Servicehalle/heber'],
 4:['Wohnküche/kuehlzeile','Wohnküche/kueche','Bibliothek/regal','Aufnahmeraum/buehne','Regie/mischpult'],
 5:['Kühlraum/kuehl','Alte Markthalle/obst'],
 6:['Segelmacherei/naeh','Flughalle/trieb'],
 7:['Streckenposten/pult','Brückenansatz/sand'],
 8:['Liftvorraum/schild','Schlaftrakt/stockbett','Grossküche/kuehl','Grossküche/kueche','Sanität/liege','Kantine/tischreihe'],
 9:['Hotelbar/kaffee','Suite/doppelbett'],
 10:['Westhangar/trieb','Reprografie/kopie','Reprografie/rollen','Reprografie/akten'],
 11:['Malersaal/naeh','Montage/rad'],
 12:['Rang/reihe','Bühne/buehne','Presselounge/kaffee']
}
const mode=(art,a)=>art==='flat'?a[6]:a[7]
function bausatz(hinweis){
 const formen=[]
 const check=(art,...a)=>{
  assert.ok(a.every(Number.isFinite),hinweis+' '+art+' '+a)
  if(['box','cyl','ell','shaft','halo'].includes(art))
   assert.ok(Math.min(...a.slice(3,6))>0,hinweis+' '+art+' '+a)
  formen.push([art,a])
 }
 const k={formen,sign:(t,...a)=>check('sign',...a),begin:()=>({}),end:()=>{},poster:(uv,...a)=>{assert.ok(uv);check('poster',...a)},
  stamp:(key,ratio,malen,h)=>{
   assert.ok(key&&ratio>0&&h>0,hinweis+' Druckbogen')
   const g=new Proxy({},{get:(o,k)=>o[k]||(()=>{})})
   malen(g,ratio*h,h)
   return {key}
  }}
 for(const art of ['flat','box','ell','shaft','halo','cyl','wire','shade'])k[art]=(...a)=>check(art,...a)
 return k
}
// Prüfe auch die vom Modell abgegebenen Abmessungen. Ein Torus aus
// world-ink.js ist nur 0,12 Einheiten tief. Griff und Frontscheibe dürfen
// höchstens neun Zentimeter über den eigentlichen Schrankkörper stehen.
function volumen(k,b){
 let boden=Infinity,dach=-Infinity
 const drehe=(x,y,a)=>[Math.abs(Math.cos(a))*x+Math.abs(Math.sin(a))*y,Math.abs(Math.sin(a))*x+Math.abs(Math.cos(a))*y]
 for(const [art,p] of k.formen){
  if(!['box','ell','cyl','halo'].includes(art))continue
  const [x,y,z,w,h,d,,,rx=0,ry=0,rz=0]=p
  let X=w/2,Y=h/2,Z=art==='halo'?.06*d:d/2
  ;[X,Y]=drehe(X,Y,rz)
  ;[Y,Z]=drehe(Y,Z,rx)
  ;[X,Z]=drehe(X,Z,ry)
  boden=Math.min(boden,y-Y);dach=Math.max(dach,y+Y)
  assert.ok(Math.abs(b.x-x)+X<=b.w/2+.09&&Math.abs(b.z-z)+Z<=b.d/2+.09,b.room+' '+b.type+' Überstand')
 }
 assert.ok(Math.abs(boden-b.y+b.h/2)<.012,b.type+' Bodenkontakt')
 assert.ok(Math.abs(dach-b.y-b.h/2)<.075,b.type+' Oberkante')
}
function sitzt(m,r,a){
 const quer=a.seite==='N'||a.seite==='S',t=quer?'x':'z',n=quer?'z':'x',w=quer?'w':'d',d=quer?'d':'w'
 return m.solids.some(q=>(q.kind==='swall'||q.zuerich==='putz')&&
  Math.abs(Math.abs(q[n]-a[n])-q[d]/2)<.001&&
  Math.abs(q[t]-a[t])+a.w/2<q[w]/2+.001&&
  Math.abs(q.y-a.y)+a.h/2<q.h/2+.001&&
  (r.x-a.x)*Math.sin(a.a)+(r.z-a.z)*Math.cos(a.a)>0)
}
for(let n=1;n<=12;n++){
 const id='swiss'+String(n).padStart(2,'0'),m=karte(id)
 const raeume=m.rooms.filter(r=>r.inside)
 assert.equal(raeume.length,erwartet[n-1])
 // Der Zürcher Schichttrakt teilt ein bestehendes Deck. Seine Einrichtung
 // entsteht im Druckwerk direkt am Baukörper, ohne zweiten Katalogauftrag.
 const trakt=n===1?{Behandlung:'Medizinschrank',Schichtgarderobe:'Umkleide',Verbrauchsmaterial:'Materialregal',Schichtbüro:'Schichtpult'}:{}
 for(const [name,einbau] of Object.entries(trakt)){
  const r=raeume.find(q=>q.name===name)
  assert.ok(r?.zugang&&m.ways.some(e=>e.a===r||e.b===r),name+' Zugang')
  assert.ok(m.solids.some(b=>b.druckwerk===einbau&&Math.abs(b.x-r.x)<r.w/2&&Math.abs(b.z-r.z)<r.d/2),name+' Einrichtung')
 }
 const innen=raeume.filter(r=>!Object.hasOwn(trakt,r.name))
 assert.deepEqual(plaene(n).sort(),innen.map(r=>r.name).sort())
 const benoetigt=wichtig[n].filter(a=>!m.props.some(b=>b.room+'/'+b.type===a))
 assert.deepEqual(benoetigt,[],id)
 for(const r of innen){
  const q=r.ausbau,ort=id+' '+r.name
  assert.ok(q.titel&&q.hinweis.includes(q.titel),ort+' Name')
  assert.ok(q.anker&&sitzt(m,r,q.anker),ort+' Wandmontage')
  anker++;motive.add(q.motiv);belaege.add(q.belag);lichter.add(q.licht)
  if(q.wandfeld){
   const [l,u]=q.wandfeld
   assert.equal(q.anker.seite,q.seite,ort+' Wandseite laut Raumplan')
   const mitte=q.seite==='W'||q.seite==='E'?q.anker.z:q.anker.x
   assert.ok(mitte-q.anker.w/2>=l-.001&&mitte+q.anker.w/2<=u+.001,ort+' Wandfeld')
   if(q.montagehoehe)assert.ok(Math.abs(q.anker.y-r.y-q.montagehoehe)<.001,ort+' Höhe über Geländer')
  }
  const k=bausatz(ort)
  assert.equal(raumBild(k,m,r),true)
  assert.ok(k.formen.length>=3,ort+' Ausstattung')
  if(n===6&&r.name==='Segelmacherei'){
   const ecken=k.formen.filter(([art,p])=>art==='box'&&p[6]===0xe9b541&&p[4]===.016)
   assert.equal(ecken.length,8,'Vier vollständige Markierungen am Zuschneidetisch')
  }
  assert.ok(k.formen.some(([art,a])=>mode(art,a)===12),ort+' Licht')
  if(q.motiv!=='spiegel')assert.ok(k.formen.some(([art])=>art==='poster'),ort+' Grafik')
  if(!m.props.some(p=>p.room===r.name)){
   assert.ok(/treppe|stiege|lauf/i.test(r.name)&&q.belag==='tritt',ort+' unerwartet leer')
   treppen++
  }
  for(const t of q.plan)assert.ok(bezeichnung[t],ort+' Bezeichnung '+t)
  const neuImRaum=m.moebelbericht.filter(a=>a.neu&&a.raum===r.name)
  assert.deepEqual(neuImRaum.map(a=>a.modell),q.plan,ort+' Ausführung')
 }
 if(n===10){
  const saeulen=m.props.filter(b=>b.room==='Tankhof'&&b.type==='treibstoff')
  assert.equal(saeulen.length,4,'Vier Zapfsäulen im Tankhof')
  // Auch an den Enden der Fahrwege muss die gesamte Säule ausserhalb der Fahrbahn liegen.
  const strassen=m.ways.filter(e=>e.kind==='road')
  assert(strassen.some(e=>e.a===m.nodes.Tankhof||e.b===m.nodes.Tankhof))
  for(const q of saeulen)for(const {a,b,w} of strassen){
   const dx=b.x-a.x,dz=b.z-a.z,x=q.x-a.x,z=q.z-a.z
   const t=Math.max(0,Math.min(1,(x*dx+z*dz)/(dx*dx+dz*dz||1)))
   assert(Math.hypot(x-t*dx,z-t*dz)>(w+Math.hypot(q.w,q.d))/2,
    'Zapfsäule auf der Fahrbahn '+a.name+' / '+b.name)
  }
 }
 const protokoll=m.moebelbericht
 assert.equal(protokoll.filter(q=>q.ort).length,m.props.length,id+' Stellprotokoll')
 for(const a of protokoll){
  const name=id+' '+a.raum+'/'+a.typ
  assert.ok(a.versuche>0,name)
  werte[a.ergebnis]=(werte[a.ergebnis]||0)+1
  if(a.ergebnis==='Einbau'){
   const r=m.nodes[a.raum],traeger=a.traeger==='wand'?r.ausbau.anker:m.props.find(b=>b.room===a.raum&&b.einbau===a.modell)
   assert.equal(traeger.einbau,a.modell,name)
   assert.ok(r.ausbau.einbauten.includes(a.modell)&&a.grund&&a.versuche>1,name)
   continue
  }
  if(!a.ort){
   assert.ok(!a.neu&&a.grund&&a.ergebnis==='kein Platz'&&a.versuche>1,name)
   continue
  }
  if(a.neu)neu++
  assert.ok(m.props.some(p=>p.room===a.raum&&p.type===a.modell&&p.x===a.ort[0]&&p.z===a.ort[1]),name)
 }
 for(const b of m.props){
  gesamt++
  for(const d of m.doors){
   if(Math.abs(d.y-b.y)>(d.h+b.h)/2)continue
   const treffer=Math.abs(d.x-b.x)<b.w/2+(d.d>d.w?1.06:.31)&&Math.abs(d.z-b.z)<b.d/2+(d.w>d.d?1.06:.31)
   assert.ok(!treffer,id+' '+d.from+' / '+d.to+' · Türschwelle '+b.type)
  }
  if(n===2&&b.room==='Abflughalle')for(const x of [-127,-99])for(const z of [-71.54,-52.46])
   assert.ok(Math.abs(b.x-x)>=b.w/2+8.575||Math.abs(b.z-z)>=b.d/2+1.44,'Galeriestufe '+b.type)
  const fmt=sonderformat[b.type]
  if(b.type==='auto'||b.type==='ausgabe')continue
  const k=bausatz(id+' '+b.room+' '+b.type)
  mobiliar(k,b,m,[])
  assert.ok(k.formen.length>1,b.type+' ohne Modell')
  if(!fmt)continue
  verbaut.add(b.type)
  assert.ok(k.formen.length>=4,b.type+' Modell')
  volumen(k,b)
  const [w,h,d,mat]=fmt,quer=Math.abs(Math.sin(b.angle))>.99
  assert.deepEqual([b.w,b.h,b.d,b.mat],[quer?d:w,h,quer?w:d,mat])
  assert.ok(m.solids.includes(b),b.type+' nicht fest')
  teile+=k.formen.length
 }
 console.log(n,raeume.length,'Innenräume',m.props.length,'feste Objekte',protokoll.filter(p=>p.neu).length,'zusätzliche Einbauten')
}
assert.deepEqual([...verbaut].sort(),Object.keys(sonderformat).sort())
assert.equal(anker,243)
assert.equal(werte['kein Platz']||0,0,'Ungeloester Stellauftrag')
assert.ok(neu>500&&motive.size>=19&&belaege.size>=12&&lichter.size>=8)
assert.ok(werte.gedreht>0&&werte.kompakt>0&&werte.versetzt>0)
// Ein versperrtes Testzimmer muss einen überprüfbaren Ablehnungsgrund liefern.
// Der zweite Versuch mit freiem Grund darf keinen früheren Zustand übernehmen.
function probe(frei){
 const r={name:'Stellprobe',x:10,y:2,z:5,w:8,d:8,h:3}
 const m={n:1,props:[],solids:frei?[]:[{...r,kind:'swall'}],ramps:[],points:[],posts:[],ways:[]}
 stellplan(m,sonderformat)(r,'hockerN50')
 return m.moebelbericht
}
assert.equal(probe(false)[0].ergebnis,'kein Platz')
assert.equal(probe(false)[0].grund,'swall')
assert.deepEqual(probe(true),probe(true))
console.log({anker,treppen,gesamt,neu,modelle:verbaut.size,teile,werte})
