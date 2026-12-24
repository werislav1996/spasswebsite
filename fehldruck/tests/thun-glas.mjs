// Die Grenzproben starten in vorgegebenen Parklagen. Die anschliessenden
// Spielläufe benutzen ausschliesslich den regulären Eingabepfad von step().
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {verlauf} from '../swiss-einsatz.js'
import {fahren,einsteigen,fahrtZiel} from '../swiss-fahrt.js'
import {achse,fahrzeugMasse,lokal} from '../swiss-fuhrpark.js'
import {angle,clear,dist,eyes,face,stand} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {buehnen,vorlage} from '../swiss-bildbeweis.js'

const m=karte('swiss11'),N=m.nodes,glas=N.Glasdach,dt=1/120
const meldung='Bern · Vorlage und Nachbau gesichert'
const rund=v=>Math.round(v*100)/100
const lage=p=>[p.x,p.y,p.z].map(rund)
function parkprobe(von,rest,quer=0,schraeg=0){
 const s=newGame(false,m.id),v=s.sw.ride.flotte.find(q=>q.id==='tank')
 const yaw=face(N[von],glas)
 const p=achse({...glas,yaw},quer,rest)
 Object.assign(v,{x:p.x,z:p.z,yaw:yaw+schraeg,turret:yaw+1.15,state:'fahrt'})
 s.sw.seat=v.id
 const fahr=()=>fahren(s,m,{},dt,dt)
 fahr()
 assert.equal(!!s.sw.passed.tank,dist(v,glas)<=22,JSON.stringify(lage(v)))
 const {w,d}=fahrzeugMasse(v.kind)
 for(const x of [-w/2,w/2])for(const z of [-d/2,0,d/2]){
  const q=achse(v,x,z)
  assert.equal(untergrund(m,q.x,q.z,v.y),v.y,'Kettenauflage '+lage(q))
 }
 assert.equal(fahrtZiel(s,m)?.aktion,'aus')
 assert(einsteigen(s,m),'Keine freie Ausstiegsseite '+lage(v))
 for(let i=0;s.sw.seat&&i<150;i++)fahr()
 assert(!s.sw.seat&&v.state==='abgestellt')
 assert(stand(s,s.p.x,s.p.y,s.p.z),'Ausstieg '+lage(s.p))
 assert(Math.abs(lokal(v,s.p).x)>w/2+.32)
 assert.equal(fahrtZiel(s,m)?.aktion,'ein')
 assert(einsteigen(s,m))
 for(let i=0;v.state==='ein'&&i<150;i++)fahr()
 assert.equal(v.state,'fahrt')
 assert(dist(v,p)<.01,'Positionssprung beim Wiedereinstieg')
 console.log(von,lage(v),'Winkel',rund(v.yaw),'passed',!!s.sw.passed.tank)
}
for(const von of ['Werkallee','Liefergasse']){
 for(const rest of [22.1,21.9,0])parkprobe(von,rest)
 parkprobe(von,9,-7,.53)
}

{
 // Separate Belegungsprobe. Sechs stehende Personen decken die beiden
 // Ausstiegsseiten ab. Der Fahrer muss tatsächlich aus der Gruppe rangieren.
 const s=newGame(false,m.id),v=s.sw.ride.flotte.find(q=>q.id==='tank')
 Object.assign(v,{x:glas.x,z:glas.z,yaw:0,state:'fahrt'})
 s.sw.seat=v.id
 const {w,d}=fahrzeugMasse(v.kind)
 let index=0
 for(const seite of [-1,1])for(const z of [0,d*.24,-d*.25])
  Object.assign(s.enemies[index++],achse(v,seite*(w/2+.64),z),{board:null})
 const meldungen=[]
 assert.equal(einsteigen(s,m,e=>meldungen.push(e)),false)
 assert(meldungen.some(e=>e.text==='Ausstieg belegt · Fahrzeug versetzen'))
 for(let i=0;i<220;i++)fahren(s,m,{z:-1},dt,dt)
 for(let i=0;i<120;i++)fahren(s,m,{jump:true},dt,dt)
 assert(v.z>5&&v.speed===0)
 assert(einsteigen(s,m))
 assert(stand(s,v.ausgang.x,6,v.ausgang.z))
}

// Hüllflächen der drei Anfahrten bis zum gemeinsamen Endpunkt, inklusive
// der beiden Kettenenden, des seitlichen Versatzes und des Transporters.
for(const von of ['Werkallee','Liefergasse','Nebenstrasse']){
 const s=newGame(false,m.id),art=von==='Nebenstrasse'?'van':'tank'
 const {w,h,d}=fahrzeugMasse(art),yaw=face(N[von],glas)
 for(const versatz of art==='tank'?[-5,0,2.7,5]:[-2,0,2]){
  for(let rest=65;rest>=0;rest-=.5){
   const p=achse({...glas,yaw},versatz,rest)
   for(const x of [-w/2,0,w/2])for(const z of [-d/2,0,d/2]){
    const q=achse(p,x,z)
    assert(stand(s,q.x,q.y,q.z,.12,h),'Hindernis '+von+' '+lage(q))
   }
  }
 }
}
// Ein Rasterpunkt liegt im Inneren einer 50-cm-Zelle. Eine freie Zelle
// muss über ihre vier Nachbarn mit dem übrigen Hallenboden verbunden sein.
for(const [name,l,r,t,b] of [['Glasdach',1150,1226,-21.5,21.5],['Laderampe',1300,1316,-7,7],['Ladebucht',1284.5,1300,-5,5]]){
 const s=newGame(false,m.id),breite=(r-l)*2,tiefe=(b-t)*2
 const frei=new Set()
 for(let i=0;i<breite;i++)for(let j=0;j<tiefe;j++){
  const x=l+.25+i*.5,z=t+.25+j*.5
  assert.equal(untergrund(m,x,z,6),6,'Bodenlücke '+[x,z])
  if(stand(s,x,6,z,.32))frei.add(i*(tiefe+2)+j)
 }
 const anzahl=frei.size,wartend=[frei.values().next().value]
 while(wartend.length){
  const k=wartend.pop()
  if(!frei.delete(k))continue
  for(const h of [-1,1,-tiefe-2,tiefe+2])if(frei.has(k+h))wartend.push(k+h)
 }
 assert(anzahl>0&&!frei.size,'Abgetrennte Standfläche '+name+' '+[...frei].slice(0,12))
 console.log('Standraster 0.5 m',name,{frei:anzahl,belegt:breite*tiefe-anzahl})
}

for(const [name,x,z,yaw,seite] of [
 ['Glasdachstütze',1216.35,1.11,0,1],
 ['Kistenrand',1310.95,4.96,Math.PI/2,1],
 ['Laderampe',1298.15,-3.66,Math.PI/2,-1],
 ['Panzerseite',1187.16,2.55,0,1]
]){
 const s=newGame(false,m.id),p=s.p
 if(name==='Panzerseite'){
  const v=s.sw.ride.flotte.find(q=>q.id==='tank')
  Object.assign(v,{x:glas.x,z:glas.z,yaw:0,state:'abgestellt'})
 }
 // Einmalig in die freie Anlaufposition stellen. Dann nur noch Eingaben.
 Object.assign(p,{x,y:6,z,yaw,pitch:0})
 assert(stand(s,x,6,z,.32),name+' Anlauf')
 const eingabe={x:seite,z:1}
 step(s,{...eingabe,jump:true},dt)
 assert(!p.ground&&!s.transit,name+' Absprung')
 for(let tick=0;tick<150&&!p.ground;tick++)step(s,{...eingabe},dt)
 const ort=lage(p)
 assert(p.ground&&p.y===6&&stand(s,p.x,p.y,p.z,.32),name+' Landung '+ort)
 const q=achse(p,seite*.1,0)
 let kontakt
 stand(s,q.x,p.y,q.z,.32,1.76,b=>{kontakt=b;return false})
 assert(kontakt,name+' Kante verfehlt bei '+ort)
 for(const z of [1,-1]){
  const a={...p}
  for(let tick=0;tick<12;tick++)step(s,{z},dt)
  assert(dist(a,p)>.24&&p.y===6,name+' fest bei '+lage(p))
 }
 console.log(name,{anlauf:[x,6,z],yaw:rund(yaw),eingabe,landung:ort,
  kontakt:kontakt.fahrzeug||kontakt.id||kontakt.type||kontakt.kind,zurueck:lage(p)})
}
const kamera=e=>e.type==='sound'&&e.name==='camera'
const hinweis=e=>e.type==='hint'&&e.text===meldung
function probe(s,x,z){
 Object.assign(s.p,{x,z,y:6})
 assert(stand(s,x,6,z),'Unzugänglich '+lage(s.p))
 const ereignisse=[]
 verlauf(s,{...s.p,schuesse:s.stats.shots},{},dt,e=>ereignisse.push(e))
 return ereignisse
}
{
 // Die Lackierwand liegt innerhalb des Erkennungsradius. Dieselbe Distanz
 // allein darf weder die Meldung noch den Kameraton auslösen.
 const s=newGame(false,m.id),ziel=N.Kulissenbau
 const e=probe(s,1262.12,-2.66)
 assert(dist(s.p,ziel)<7)
 assert(!clear(s,eyes(s.p),{...ziel,y:ziel.y+1.32,z:ziel.z},.21))
 assert(!s.sw.evidence&&!e.some(kamera)&&!e.some(hinweis))
}
for(const b of buehnen(m)){
 const s=newGame(false,m.id)
 s.difficulty='normal'
 const [x,z]=b.angle===0?[1259,0]:[1278,-5]
 const yaw=face({x,z},vorlage(b))
 s.p.yaw=yaw+Math.PI;s.p.pitch=0
 probe(s,x,z)
 assert(!s.sw.evidence,'Rücken zum Motiv')
 s.p.yaw=yaw
 const alle=[...probe(s,x,z),...probe(s,N.Requisite.x,N.Requisite.z)]
 assert.equal(s.sw.vergleich,b.angle===0?'Atelier':'Montage')
 assert(lesen(JSON.stringify(s))?.sw.evidence)
 const falsch=structuredClone(s)
 falsch.sw.vergleich=null
 assert.equal(lesen(JSON.stringify(falsch)),null)
 assert.equal(alle.filter(kamera).length,1)
 assert.equal(alle.filter(hinweis).length,1)
}
{
 // Das Ausfalltor verweigert die Freigabe vor der Gegenüberstellung.
 const s=newGame(false,m.id)
 s.sw.passed.tank=true
 probe(s,N.Ausfalltor.x,N.Ausfalltor.z)
 assert(!s.sw.evidence&&!s.sw.done&&s.mode==='play')
}
// Fortsetzung desselben Durchlaufs ab der westlichen Tür. Der schmale
// Fenstergang führt ausserhalb des 7-m-Radius zum südlichen Transportweg.
function seitenweg(stand){
 const s=lesen(stand)
 assert(s&&!s.sw.evidence&&s.sw.passed.tank)
 const p=s.p
 for(const [x,z] of [[1228,13.7],[1229.55,10.28],[1237.9,10.26],[1240.3,11.49],
  [1245.61,11.53],[1245.25,26.94],[1244,29],[1244,36.5],[1249.6,36.5],[1254,37.6],[1259,41]]){
  const ziel={x,z}
  for(let i=0;dist(p,ziel)>.16;i++){
   assert(i<1200&&s.mode==='play','Seitengang '+lage(p)+' → '+[x,z]+' '+s.mode)
   step(s,{dx:angle(face(p,ziel)-p.yaw),dy:-p.pitch,z:1,sprint:true},dt)
   assert(!s.sw.evidence,'Sichtkreis betreten bei '+lage(p))
  }
 }
 spielen(s,0,()=>{},{leitweg:['Fundus','Laderampe','Ausfalltor','Laderampe','Kulissenbau','Laderampe','Ausfalltor']})
 assert(s.mode==='report'&&s.sw.evidence)
 console.log('Rückkehr vom Tor zum Nachbau über die Laderampe',rund(s.sw.active),'s')
}
if(!process.argv.includes('--kurz'))for(const [modus,raum] of [[0,N.Requisite],[1,N.Kulissenbau]]){
 const s=newGame(false,m.id)
 s.difficulty='normal'
 let ton=0,belege=0,ausstieg,abzweig
 const lauf=spielen(s,modus,(e,g)=>{
  if(kamera(e))ton++
  if(hinweis(e)){
   belege++
   assert(buehnen(m).some(b=>dist(g.p,b)<18.5),'Beleg am falschen Ort '+lage(g.p))
  }
  if(e.type==='sitzwechsel'&&g.sw.passed.tank&&!g.sw.seat)ausstieg=lage(g.p)
 },{nachTakt(g){
  if(!modus&&!abzweig&&g.p.x>1226.3&&!g.sw.evidence)abzweig=JSON.stringify(g)
 }})
 assert.equal(s.mode,'report')
 assert.equal(ton,1)
 assert.equal(belege,1)
 assert(ausstieg&&s.sw.evidence&&s.sw.passed.tank)
 console.log(raum.name,ausstieg,lauf.sekunden,'s bis zum Bericht')
 if(!modus)seitenweg(abzweig)
}
