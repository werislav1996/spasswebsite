// Isolierte Bewegungsproben. Nur der Ausgangspunkt wird gesetzt. Sprung,
// Landung, Ausweichen und Rückweg laufen durch dieselbe Eingabe wie im Spiel.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,dist,overlaps} from '../space.js'

const m=karte('swiss12')
assert.equal(m.name,'Eidgenosse')
function start(x,y,z,yaw=0){
 const s=newGame(false,m.id)
 for(const e of s.enemies)e.stun=100
 Object.assign(s.p,{x,y,z,yaw})
 assert.equal(untergrund(m,x,z,y),y)
 assert(stand(s,x,y,z,.32,2.12),'Start versperrt bei '+[x,y,z])
 return s
}
const ort=p=>[p.x,p.y,p.z]
const kontakt=p=>m.solids.filter(b=>!b.floor&&overlaps(b,p.x,p.y,p.z,.32,1.76))
 .map(b=>[b.id||b.type||b.kind,b.x,b.z,b.low,b.high])
const koerper=id=>{
 const b=m.solids.find(o=>o.id===id)
 assert(b,id)
 return b
}
const koffer=m.solids.find(b=>b.room==='Bühne'&&b.type==='koffer'&&b.x>25)
assert(koffer)
// Auch bei einer flach liegenden Stuhllehne ohne eigenen Sperrkörper
// dieselbe Stelle neben der Tischgruppe ansteuern.
const stuhl=m.solids.find(b=>b.id==='Gefallener Stuhl')??{id:'Caféstuhl',x:-98.05,z:39.27,w:.94,d:.55}
const kanten=[koerper('Sandsteinbrunnen'),koerper('Berner Wochenmarkt'),stuhl,
 koerper('Rednerpult'),koerper('Regiepult'),koffer]
const fehler=[]
let landungen=0
for(const b of kanten)for(const hz of [30,60,120])for(const seite of [-1,1])for(const ecke of [false,true]){
 // Freier Sprung von Süden, ausserhalb der Reichweite des Übersteigens.
 // Einmal auf die Stirnseite, einmal schräg auf die jeweilige Ecke.
 const x=b.x-seite*(1.4+(ecke?b.w/2-.08:0)),z=b.z+b.d/2+1.32
 const s=start(x,12,z),p=s.p,dt=1/hz
 let takt=0
 do{
  step(s,{x:seite,z:1,jump:takt===0},dt)
  if(!takt)assert(!p.ground&&!s.transit&&p.vy>0)
  assert(++takt<hz)
 }while(!p.ground)
 assert.equal(p.y,12)
 assert(Math.abs(p.x-b.x)<=b.w/2+.32&&Math.abs(p.z-b.z)<=b.d/2+.45,
  'Kante verfehlt '+JSON.stringify([b.id||b.type,hz,seite,ort(p)]))
 const landung=ort(p),treffer=kontakt(p)
 const frei=stand(s,p.x,p.y,p.z,.32,1.76),schritte=[]
 for(const i of [{x:seite},{z:-1}]){
  const vor={...p}
  step(s,i,dt)
  const erster=dist(vor,p),dx=p.x-vor.x,dz=p.z-vor.z
  // Am flach liegenden Stuhl erreicht der seitliche Schritt die Tischreihe.
  // Jede weitere freie Position muss erreichbar sein, auch rückwärts.
  for(let j=1;j<Math.ceil(.16*hz);j++){
   if(!stand(s,p.x+dx,p.y,p.z+dz,.32,1.76))break
   const a={...p}
   step(s,i,dt)
   assert(dist(a,p)>dt,JSON.stringify({kante:b.id||b.type,hz,i,ort:ort(p),kontakt:kontakt(p)}))
  }
  schritte.push({i,erster,weg:dist(vor,p)})
 }
 if(!frei||schritte.some(v=>v.erster<dt)){
  fehler.push({kante:b.id||b.type,hz,ecke,start:[x,12,z],eingabe:{x:seite,z:1,jump:'erster Takt'},
   takt,landung,boden:untergrund(m,landung[0],landung[2],12),treffer,schritte,ende:ort(p)})
 }
 landungen++
}
console.log('Kantensprünge',landungen,'bei 30, 60, 120 Hz · blockiert',fehler.length)
for(const f of fehler)console.error(JSON.stringify(f))

// Zwei freie, quer zueinander liegende Strecken je Ort. In beiden
// Richtungen muss jeder Takt Boden behalten und in Laufrichtung führen.
let laeufe=0,meter=0
for(const [ortname,x,z,X,Z] of [
 ['Aareufer',-261,143,-241,143],['Aareufer',-249,133.3,-249,147],
 ['Innenhof',-9,84,20,84],['Innenhof',8,65,8,95],
 ['Bühne',11.5,14,29,14],['Bühne',21.7,9.45,21.7,18.4],
 ['Dachterrasse',149,17,185,17],['Dachterrasse',171,1.2,171,26.8]
])for(const [a,b,c,d] of [[x,z,X,Z],[X,Z,x,z]]){
 const y=m.nodes[ortname].y,s=start(a,y,b,Math.atan2(c-a,b-d)),p=s.p
 const ziel={x:c,z:d},l=dist(ziel,p)
 for(let j=0;dist(ziel,p)>.1;j++){
  const vor=dist(ziel,p)
  step(s,{z:1,sprint:true},1/60)
  assert(s.mode==='play'&&p.ground&&p.y===y&&vor-dist(ziel,p)>.01&&j<l*60,
   JSON.stringify({ortname,von:[a,b],ziel,ort:ort(p),kontakt:kontakt(p)}))
 }
 laeufe++
 meter+=l-dist(ziel,p)
}
console.log('Querläufe',laeufe,'·',meter.toFixed(1),'m')
assert.equal(fehler.length,0,'Blockierte Landungen siehe Kontaktprotokoll')
