// Eine echte Anfahrt und ein durchgehender Orbit. Einzelne Schussversuche
// starten danach von unveränderten, mit lesen() geprüften Kontrollpunkten.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {eigeneFahrt,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {flugauftrag,sperrposten} from '../swiss-flugplatz.js'
import {orbit} from '../swiss-orbit.js'
import {tore,platzkurse,rolltore} from '../swiss-schattenried-feld.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {angle,len} from '../space.js'
import {bordEingabe,nachfuehren,sichtfenster} from './swiss-fahrer.mjs'
import {vorEinstieg} from './swiss-fernstation.mjs'

const dt=1/120,r=n=>+n.toFixed(3),m=karte('swiss10'),ausgabe={fenster:{},schuss:[],punkte:[],tore:[],insassen:{}}
const arg=k=>process.argv.includes(k)&&process.argv[process.argv.indexOf(k)+1]
const bilder=arg('--bilder')
if(bilder)mkdirSync(bilder,{recursive:true})
function bild(s,gruppe){
 if(bilder)writeFileSync(bilder+'/'+gruppe+'.json',JSON.stringify(s))
}
const w=(s,id)=>s.sw.konvoi.find(v=>v.id==='swiss10/'+id)
const zeit=s=>s.sw.flugplatz.sekunden
const tick=(s,i={})=>{step(s,i,dt,()=>{});assert.equal(s.mode,'play')}
const pruefen=(s,name)=>{
 const q=lesen(JSON.stringify(s))
 assert(q,name+' bei '+zeit(s))
 assert.deepEqual(q.sw.konvoi,JSON.parse(JSON.stringify(s.sw.konvoi)))
 assert.deepEqual(q.sw.flugplatz,s.sw.flugplatz)
 assert.deepEqual(q.sw.ride.flug,s.sw.ride.flug)
 ausgabe.punkte.push([name,r(zeit(s)),q.sw.konvoi.length])
 return q
}
const snapshot=new Map(),zeiten=[0,7,37,45,52,70,79,87,107,116,122,130,135,138,142,146,152,160,172,196,206,221,232,238]
const bewegung=['trupp1','trupp2','trupp3','trupp4','panzer1','panzer2','schuetze1','schuetze2','begleitheli','transportheli','escort','R3']
const anschluss=arg('--start')
const s=anschluss?lesen(readFileSync(anschluss,'utf8')):vorEinstieg()
assert(s)
if(!anschluss){
 tick(s,{use:true})
 while(eigeneFahrt(s)?.state!=='fahrt')tick(s)
}
assert.equal(s.sw.konvoi.length,20)
assert.equal(rolltore(s).length,tore.length)
for(const b of tore){
 const {h,w:breite,d}=fahrzeugMasse(w(s,b.id).kind)
 const licht=Math.max(b.w,b.d)
 assert(licht>breite&&b.h>h,b.id)
 ausgabe.tore.push({id:b.id,durchfahrt:licht,hoehe:b.h,breite,h,d})
}
for(const [id,weg] of Object.entries(platzkurse))for(let j=1;j<weg.length;j++){
 const [x,z]=weg[j-1],[X,Z]=weg[j],L=Math.hypot(X-x,Z-z)
 for(let u=0;u<=L;u+=.5)assert(Math.abs(untergrund(m,x+(X-x)*u/L,z+(Z-z)*u/L,0))<.13,id+' ohne Strassenbelag')
}
const sichtbar={},aufnahmen={},proben=new Set(),stufen={},drehung={}
let blick,delta=0
for(let j=0;zeit(s)<orbit.dauer-1e-5;j++){
 assert(j<orbit.dauer*120+2)
 const t=zeit(s)
 while(zeiten.length&&t+.00001>=zeiten[0])snapshot.set(zeiten.shift(),JSON.stringify(s))
 if(t>66&&t<115)assert(!flugauftrag(s).fertig,'Alte Abschlusszeit')
 if(j%12===0){
  const b=fahrtBlick(s,m)
  if(blick)delta=Math.max(delta,len(b,blick))
  blick=b
  for(const id of bewegung){
   const v=w(s,id),sicht=sichtfenster(s,m,v),a=ausgabe.fenster[id]??=[]
   if(!sicht)continue
   if(!a.length||t-a.at(-1)[1]>.16)a.push([r(t),r(t)])
   else a.at(-1)[1]=r(t)
   const q=sichtbar[id]??=new Set()
   if(v.speed>.2)q.add('Fahrt')
   if(v.zustand==='öffnen'&&v.door>0)q.add('Tür')
   if(v.ausstieg)q.add('Ausstieg')
   if(v.zustand==='abgesetzt')q.add('Abgesetzt')
   if(v.y>5&&!v.escaped)q.add('Flug')
   if(v.speed>.4&&v.turret!=null)(drehung[id]??=new Set()).add(r(v.turret))
   if(v.kind==='heli'&&v.y>5){
    const p=eigeneFahrt(s)
    if([53,15,5].includes(p.bildwinkel)&&Math.abs(angle(b.yaw-sicht.yaw))<.025&&Math.abs(b.pitch-sicht.pitch)<.025){
     const gesehen=stufen[id]??=new Set()
     if(!gesehen.has(p.bildwinkel))bild(s,id+'-'+p.bildwinkel)
     gesehen.add(p.bildwinkel)
    }
   }
  }
  for(const id of ['trupp1','trupp2','trupp3','trupp4','transportheli']){
   const v=w(s,id),aus=v.sitze.map(j=>s.enemies[j]).filter(e=>e.ausstieg)
   if(v.ausstieg&&aus.length&&!proben.has(id)){
    proben.add(id);pruefen(s,'Tür '+id)
   }
  }
 }
 const ziel=t<28?'trupp1':t<46?'schuetze1':t<60?'trupp2':t<77?'panzer1':t<106?'begleitheli':
  t<115?'trupp3':t<122?'transportheli':t<124?'schuetze2':t<130?'trupp3':t<148?'transportheli':
  t<155?'panzer2':t<172?'trupp4':t<193?'panzer2':t<206?'escort':'R3'
 if(j===0||j%60===0&&[6,15,23,24,26,39,51,54,56,59,74,114,123,125,127,129,141,143,145,147,152,160,165,167,170,180,199,215,230].includes(j/120))
  bild(s,ziel+'-t'+j/120)
 const stufe=ziel.endsWith('heli')?Math.floor(t/3)%3:2
 tick(s,nachfuehren(s,m,w(s,ziel),'minigun',stufe))
}
pruefen(s,'Orbitende')
for(const id of bewegung){
 const v=w(s,id)
 aufnahmen[id]=[...sichtbar[id]||[]]
 if(id.startsWith('trupp')||id==='transportheli'){
  const crew=v.sitze.map(j=>s.enemies[j])
  ausgabe.insassen[id]=crew.map(e=>({id:e.posten,platz:e.seat,anBord:!!e.board,weg:e.einsatz,ausstieg:!!e.ausstieg,hp:e.hp,x:r(e.x),z:r(e.z)}))
  assert.equal(crew[0].board,v.id)
  assert(crew.slice(1).every(e=>!e.board&&e.ausstieg&&(e.befehl>0||e.einsatz?.length)&&e.hp>0),id+' nicht abgesetzt')
 }
}
ausgabe.optik={meter:r(eigeneFahrt(s).meter),maxWegProZehntel:r(delta),aufnahmen,
 stufen:Object.fromEntries(Object.entries(stufen).map(([k,q])=>[k,[...q]])),drehung:Object.fromEntries(Object.entries(drehung).map(([k,q])=>[k,q.size]))}
console.log(ausgabe.optik,ausgabe.fenster)
assert(delta<1.2&&eigeneFahrt(s).meter>2700&&eigeneFahrt(s).meter<3000)
assert(w(s,'escort').escaped&&w(s,'R3').escaped)
function knapp(){
 const s=lesen(snapshot.get(0)),f=s.sw.flugplatz
 // Die beiden Frachtwagen vor dem Ausstieg abfangen. Den letzten
 // Sperrposten bis an die Grenze der automatischen Entscheidung verfolgen.
 while(zeit(s)<34)tick(s,zeit(s)>=6?bordEingabe(s,m,{ziele:['trupp1','trupp2','ausladen','hofbus']}):{})
 while(f.kurs==='vorfeld'&&zeit(s)<64){
  const i=bordEingabe(s,m,{ziele:['trupp2','crew']})
  if(sperrposten(s).length<=1&&zeit(s)<61.7)i.fire=false
  tick(s,i)
 }
 assert(f.kurs==='rollweg'&&f.funk.weiter>orbit.schutz-1&&f.funk.weiter<orbit.schutz)
 while(f.ergebnis==='offen'&&zeit(s)<114)tick(s)
 assert.equal(f.ergebnis,'sicher')
 pruefen(s,'Letzte Sekunde')
 ausgabe.grenzfall=f.funk
 console.log('Rollweg in letzter Sekunde',r(f.funk.weiter),'Crew hinter H1',r(f.funk.sicher))
}
function versuch(zeitpunkt,id,ab,waffe='schwer',nachlauf=1.85){
 const s=lesen(snapshot.get(zeitpunkt))
 assert(s,id+' gesichert '+zeitpunkt)
 const v=w(s,id),alt=v.hp,serie=s.sw.ride.schuss
 let vorher,geschossen,treffer,vor,j=0
 const personen=()=>v.sitze.map(i=>{const e=s.enemies[i];return [e.posten,!!e.board,!!e.ausstieg,r(e.hp)]})
 while(zeit(s)<ab+nachlauf&&zeit(s)<orbit.dauer&&j++<120*15){
  const feuer=zeit(s)>=ab&&s.sw.ride.schuss===serie
  if(!treffer)vor={t:r(zeit(s)),hp:v.hp,zustand:v.zustand,hoehe:r(v.y),ausstieg:v.ausstieg?.u,personen:personen()}
  tick(s,nachfuehren(s,m,v,waffe,1,feuer))
  if(!geschossen&&s.sw.ride.schuss>serie){
   geschossen=r(zeit(s))
   if(waffe==='schwer'&&s.sw.ride.flug.length){
    const q=pruefen(s,'Geschoss '+id)
    q.sw.ride.flug[0].quelle.y+=.11
    q.sw.ride.flug[0].y+=.11
    assert.equal(lesen(JSON.stringify(q)),null)
   }
  }
  if(v.hp!==alt&&!treffer){treffer=r(zeit(s));vorher=vor}
 }
 assert(geschossen,id+' keine Auslösung')
 pruefen(s,'Folge '+id)
 const daten={id,waffe,ab,geschossen,treffer,hp:[alt,v.hp],vorher,danach:personen(),zustand:v.zustand,y:r(v.y),drehung:v.turret}
 ausgabe.schuss.push(daten)
 console.log(id,waffe,geschossen,treffer,alt,v.hp,vorher?.zustand,vorher?.ausstieg,v.zustand,r(v.y))
 return daten
}
const fahrten=[versuch(7,'trupp1',12),versuch(52,'trupp2',54.63),versuch(130,'trupp3',132)]
for(const id of ['minigun','spreng','schwer'])versuch(87,'panzer1',89,id)
versuch(37,'schuetze1',39)
versuch(122,'schuetze2',125)
versuch(160,'panzer2',163)
versuch(79,'begleitheli',83,'schwer',6)
versuch(122,'transportheli',125,'schwer',7)
versuch(138,'transportheli',141.18,'schwer',5)
versuch(146,'transportheli',148)
versuch(0,'trupp1',.72)
versuch(206,'escort',208)
versuch(206,'R3',210)
versuch(232,'escort',234)
versuch(238,'R3',239)
knapp()
if(arg('--beleg'))writeFileSync(arg('--beleg'),JSON.stringify(ausgabe,null,2))
assert.equal(proben.size,5)
assert(fahrten.every(d=>d.hp[1]===0))
assert(fahrten[0].vorher.zustand==='unterwegs'&&fahrten[1].vorher.ausstieg>0&&fahrten[1].vorher.ausstieg<1&&fahrten[2].vorher.zustand==='abgesetzt')
for(const id of ['begleitheli','transportheli'])assert.equal(stufen[id]?.size,3,id+' Zoomstufen')
const treffer=(id,t)=>ausgabe.schuss.find(a=>a.id===id&&a.ab===t)
assert.equal(treffer('trupp1',.72).hp[1],194)
for(const [id,vor,nach] of [['escort',208,234],['R3',210,239]]){
 assert.equal(treffer(id,vor).hp[1],0)
 assert(!treffer(id,nach).treffer)
}
for(const id of ['trupp1','trupp2','trupp3','trupp4'])for(const zustand of ['Fahrt','Tür','Ausstieg','Abgesetzt'])
 assert(sichtbar[id].has(zustand),id+' nie sichtbar bei '+zustand)
for(const id of ['panzer1','panzer2','schuetze1','schuetze2'])assert(drehung[id]?.size>3,id+' Turm')
for(const id of ['begleitheli','transportheli'])assert(ausgabe.schuss.some(a=>a.id===id&&a.vorher.hoehe>5&&a.hp[1]===0&&a.zustand==='Wrack'&&a.y===0))
const hp=ausgabe.schuss.filter(a=>a.id==='panzer1').map(a=>a.hp[1])
assert(hp[0]>hp[1]&&hp[1]>hp[2]&&hp[2]>0)
assert.equal(fahrten[1].danach[1][1],false)
assert.equal(fahrten[1].danach[2][1],false)
assert(fahrten[1].danach.slice(3).every(([,board])=>board))
