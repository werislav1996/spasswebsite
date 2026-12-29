// Nutzbare Grundfläche auf Zellenmitten. Dächer, Stege und Treppen zählen
// nicht zusätzlich. Wandinseln und Flächen jenseits der Tore bleiben draussen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofAuftrag,hofSchritt} from '../werkhof.js'
import {aussenposten,dachrouten,dachflanken,kanalZ,ladehalt,punkt,randX,randZ,routen,tore,werkhof} from '../werkhof-plan.js'
import {fahrzeug,fahrdienst} from '../werkhof-fahrzeuge.js'
import {floorAt} from '../layout.js'
import {stand,clear,dist,path,move,eyes} from '../space.js'

const neu=()=>werkhofStart(newGame(),31),s=neu(),still=()=>{}
const stellen=[[-56,-81],[-100,-37],[94,35],[33,75],[-115,92],[-115,-92],[115,-92],[115,92],[-155,127],[-155,-127],[155,127],[155,-127]]
function flaeche(m){
 const breite=2*randX*m,tiefe=2*randZ*m,n=breite*tiefe
 const feld=new Uint8Array(n),liste=new Uint32Array(n)
 const index=(x,z)=>Math.floor((z+randZ)*m)*breite+Math.floor((x+randX)*m)
 for(let i=0;i<n;i++){
  const x=(i%breite+.5)/m-randX,z=(Math.floor(i/breite)+.5)/m-randZ
  if(floorAt(x,z,0,s)===0&&stand(s,x,0,z,.32,1.76))feld[i]=1
 }
 let ende=0
 function auf(i){
  if(feld[i]===1){feld[i]=2;liste[ende++]=i}
 }
 auf(index(s.p.x,s.p.z))
 for(let j=0;j<ende;j++){
  const i=liste[j]
  if(i%breite)auf(i-1)
  if(i%breite<breite-1)auf(i+1)
  if(i>=breite)auf(i-breite)
  if(i<n-breite)auf(i+breite)
 }
 for(const [x,z] of stellen)assert.equal(feld[index(x,z)],2,JSON.stringify([x,z]))
 return ende/(m*m)
}
// Die Referenzmessungen stammen von der bisherigen 150 × 130 m grossen Karte.
for(const [m,vorher] of [[4,17181.1875],[8,17119.4375]]){
 const qm=flaeche(m)
 console.log('Raster',100/m,'cm ·',qm,'m² zusammenhängend am Boden · vorher',vorher,'m²')
 assert(qm>=68000&&qm>=2*vorher)
}
// Umlaufbahn für Spieler und schwere Gegner, auch an den Eckpunkten.
for(const a of [-1,1]){
 for(let x=-155;x<=155;x+=.25)assert(stand(s,x,0,a*127,.46))
 for(let z=-127;z<=127;z+=.25)assert(stand(s,a*155,0,z,.46))
 for(let x=-115;x<=115;x+=.25)assert(stand(s,x,0,a*92,.46))
 for(let z=-92;z<=92;z+=.25)assert(stand(s,a*115,0,z,.46))
}
for(const [front,eingaenge] of Object.entries(tore)){
 for(const q of eingaenge){
  const pos=punkt(q)
  assert(stand(s,pos.x,0,pos.z,.46))
  for(const sicht of [eyes(s.p),punkt([0,5,5.94]),punkt([-98,-37,6.94]),punkt([96,35,5.94]),punkt([41,56,7.94])]){
   for(const y of [.22,1.92])assert(!clear(s,sicht,{...pos,y}),JSON.stringify({front,sicht,pos}))
  }
  for(const folge of [...routen[front],dachrouten[front],dachflanken[front],aussenposten[front]].filter(Boolean)){
   let von=pos
   for(const knoten of folge){
    const bis=punkt(knoten)
    for(const r of [.34,.46]){
     const weg=path(s,von,bis,Math.abs(von.y-bis.y)>.5?3400:930,r)
     const ziel=weg.at(-1)
     assert(ziel&&dist(ziel,bis)<.8&&Math.abs(ziel.y-bis.y)<.5,JSON.stringify({front,r,von,bis,ziel}))
    }
    von=bis
   }
  }
 }
}
// An der West- und Ostfront reagiert die Sicherung auf die Stellung des
// Spielers. Wenn er zum HQ zurückkehrt, muss sie wieder absteigen können.
const dt=1/60
for(const [front,weg] of Object.entries(aussenposten)){
 const t=neu(),hq=punkt([0,11])
 starten(t)
 t.hof.nach.push({id:'fernwache',front,weg:0,platz:0,sabotage:false,ab:0})
 Object.assign(t.p,punkt(weg.at(-1)))
 hofSchritt(t,dt,still)
 const e=t.enemies[0]
 assert(e.aussen&&e.dach&&e.front===front)
 Object.assign(t.p,hq)
 let oben=false
 for(let i=0;i<55/dt&&e.dach;i++){
  t.t+=dt;hofAuftrag(t,e,dt,still)
  if(e.etappe===weg.length&&e.y>=4)oben=true
 }
 assert(oben&&!e.aussen&&!e.dach&&e.y<=.05&&!e.fest,JSON.stringify([front,e.etappe,e.x,e.y,e.z]))
}
// Der neue Steg verbindet den Turm und den Treppenabgang am Kai.
for(const [start,ende] of [[41,68],[68,41]]){
 const p=punkt([41.5,start,6.26])
 for(let i=0;i<270;i++)move(s,p,0,(ende-start)/270,.46)
 assert(Math.abs(p.z-ende)<.001&&Math.abs(p.y-6.26)<.001)
}
assert.equal(kanalZ,138)
for(const id of ['bus','truck','van','tow','ferry','boat']){
 for(const front of ['ferry','boat'].includes(id)?['Kanal']:['Nord','Süd']){
  const v=fahrzeug(id,1,front),rufe=[]
  const ruf=(_,tor)=>rufe.push([tor,v.x,v.z])
  v.waffenausfall=true
  for(let i=0;i<52/dt&&!v.halt;i++){
   fahrdienst(s,v,dt,still,still,ruf)
   if(front==='Kanal'){
    assert.equal(v.z,kanalZ)
    assert(v.box.back>randZ&&v.box.front<randZ+16)
   }
   const q=v.box
   // Unterirdische Leitungen und Decken mittig unter der Strasse
   // berühren die Kolonne nur, wenn sie über die Fahrbahn hinausragen.
   const block=werkhof.solids.find(b=>b.y+b.h/2>q.low&&b.y-b.h/2<q.high&&Math.abs(b.x-v.x)<(b.w+q.w)/2&&Math.abs(b.z-v.z)<(b.d+q.d)/2)
   assert(!block,JSON.stringify([id,front,v.x,v.z,block?.art,block?.x,block?.z]))
  }
  if(front==='Kanal'){
   assert.equal(rufe.length,+(id==='ferry'))
   if(rufe.length)assert.equal(rufe[0][0],'Süd')
  }else{
   assert(v.halt)
   assert.equal(rufe.length,1)
   const [tor,x,z]=rufe[0]
   assert.equal(front,tor);assert(dist({x,z},punkt(ladehalt[front]))<.05)
  }
 }
}
// Die Patrouille steigt im markierten Halt aus. Ohne Platz vor Ablauf des
// Halts wird der Ruf regulär eingereiht. Keine doppelte Person pro Fahrzeug.
for(const front of ['Nord','Süd'])for(const belegt of [false,true]){
 const t=neu(),h=t.hof,v=fahrzeug('bus',4,front)
 starten(t);h.lauf=h.plan.menge;h.wagen.push(v);v.waffenausfall=true
 for(let i=0;i<30/dt&&t.enemies.length===0;i++){
  if(belegt&&v.gelandet)h.naechste=h.zeit+.15
  t.t+=dt;h.zeit+=dt;hofSchritt(t,dt,still)
  if(belegt&&v.gelandet&&v.haltezeit<=0){h.naechste=0;hofSchritt(t,dt,still)}
 }
 const e=t.enemies[0]
 assert.equal(h.rufe,1)
 assert.equal(t.enemies.length,1)
 assert.equal(h.nach.length,0)
 assert(e.auftrag&&e.front===front&&stand(t,e.x,e.y,e.z,.34))
 if(belegt)assert.equal(e.etappe,0)
 else assert(e.etappe>0&&dist(e,v)<6&&v.haltezeit>0)
}
console.log('Aussenring, verdeckte Einstiege, Dach- und Bodenwege, Wachposten, Kanal und Nachschub geprüft')
