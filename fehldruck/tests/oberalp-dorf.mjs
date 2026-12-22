// Rasterproben und isolierte Bewegungsversuche. Für die Vergleichszahlen
// kann ein separater unveränderter fehldruck-Ordner als Argument folgen.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,move,dist,eyes,clear,face} from '../space.js'
import {gang,tueren,weg} from '../swiss-wege.js'
import {dienstSchritt} from '../swiss-dienst.js'
import {ai,order} from '../combat.js'
import {fahrzeugMasse,achse} from '../swiss-fuhrpark.js'
import {dachraum} from '../swiss-bau.js'

const id='swiss09',m=karte(id),N=m.nodes,stumm=()=>{}
const start=()=>{const s=newGame(false,id);s.difficulty='normal';return s}
const s=start()
assert.equal(m.name,'Weisser Tod')
assert.equal(m.n,9)
const punkt=p=>[p.x,p.y,p.z].map(t=>+t.toFixed(3))
const titel=b=>b.id||b.type||b.kind
const felder=[
 ['Platz und Hof',-190,-120,-9,75],['Bus und Post',-201,-110,76,121],['Buszufahrt',-239,-201,99,121],
 ['Werkhof',-81,-15,-41,1],['Vorplatz',-76,-16,24,73],['Talperron',-15,9,-9,9]
]
function raster(s,m,boden,stehen,alt=false){
 let alle=0,frei=0,leer=0,blockiert=0
 for(const [name,l,r,t,b] of felder){
  const f={name,punkte:0,ohneBoden:0,frei:0,belegt:0}
  for(let x=l+.25;x<r;x+=.5)for(let z=t+.25;z<b;z+=.5){
   f.punkte++
   if(boden(m,x,z,0)<0)f.ohneBoden++
   else if(stehen(s,x,0,z,.32))f.frei++
   else {
    // Ein nicht begehbarer Rasterpunkt braucht einen konkreten Kontakt.
    let kontakt
    stehen(s,x,0,z,.32,1.77,q=>{kontakt=titel(q);return false})
    assert(kontakt,JSON.stringify({name,x,z}))
    f.belegt++
   }
  }
  alle+=f.punkte;frei+=f.frei;leer+=f.ohneBoden;blockiert+=f.belegt
  console.log(alt?'Bestand':'Dorf',JSON.stringify(f))
 }
 console.log({alle,frei,leer,blockiert})
 if(!alt)assert.equal(leer,0)
}
if(process.argv[2]){
 const modul=name=>import(pathToFileURL(resolve(process.argv[2],name+'.js')))
 const alt=await modul('swiss-karte'),spiel=await modul('mission'),raum=await modul('space')
 raster(spiel.newGame(false,id),alt.karte(id),alt.untergrund,raum.stand,true)
}
raster(s,m,untergrund,stand)
assert.equal(dachraum(m,{x:-152.4,y:0,z:55.2}).klang,'street')
assert(stand(s,-154.7,0,55.9)) // Arbeitsort am offenen Skiständer
assert(stand(s,s.p.x,0,s.p.z))
for(const z of [-4.5,4.5]){
 const fenster={x:393.94,y:139.1,z}
 assert(clear(s,eyes(s.p),fenster,.05,true),'Talblick '+z)
 assert(!clear(s,eyes(N.Dorfplatz),fenster,.05,true),'Alte Sichtachse verfehlt die Käserei')
}
const routen=['Dorfplatz|Skischuhweg|Skiverleih|Skikeller|Talstation',
 'Dorfplatz|Hinterhof|Skiverleih','Hinterhof|Gasthaus|Talstation',
 'Dorfplatz|Posthalt|Gasthaus','Buskehre|Gasthaus','Talstation|Pistenwerk']
let meter=0
function laufen(s,p,ziel){
 const n=Math.ceil(dist(p,ziel)/.045),dx=(ziel.x-p.x)/n,dz=(ziel.z-p.z)/n
 for(let i=0;i<n;i++)move(s,p,dx,dz,.32)
 assert(dist(p,ziel)<.001,JSON.stringify({ziel:punkt(ziel),erreicht:punkt(p)}))
 meter+=Math.hypot(dx,dz)*n
}
for(const route of routen)for(const rueck of [false,true]){
 const punkte=route.split('|').map(name=>N[name])
 if(rueck)punkte.reverse()
 const p={...punkte[0]}
 for(const ziel of punkte.slice(1))for(const q of weg(s,p,ziel)){
  assert(gang(s,p,q),route+' '+punkt(p)+' → '+punkt(q))
  laufen(s,p,q)
 }
}
for(const x of [-219,-174,-153])for(const [z,Z] of [[101,118],[118,101]]){
 laufen(s,{x,y:0,z},{x,y:0,z:Z})
}
console.log('Fusswege mit Gegenrichtung',meter.toFixed(1),'m')

// Funkmeldung wie in swiss-dienst-wege. Der Bus und die drei Besatzungsmitglieder
// benutzen anschliessend ihren regulären Dienst mit Fahrzeug- und Fusswegen.
const v=s.sw.konvoi.find(v=>v.id===id+'/R1'),r=s.sw.reserve[0],dt=1/30
function tick(){
 s.t+=dt;tueren(s,dt,stumm);dienstSchritt(s,m,dt,stumm);ai(s,dt,stumm)
}
const dienst=s.enemies.find(e=>e.sw?.key==='swiss09/B/7')
assert.equal(dienst.sw.arbeit,'Keller kontrollieren')
// Die Diagonale aus der Ecke verläuft durch die Bank. Getrennter
// Dienstbefehl mit der regulären lokalen Hindernissuche des Gegners.
const keller=start(),wache=keller.enemies.find(e=>e.sw?.key===dienst.sw.key)
const kellerweg=weg(keller,wache,N.Skikeller)
for(let i=0;i<30*32&&dist(wache,N.Skikeller)>.5;i++){
 keller.t+=dt
 order(keller,wache,N.Skikeller,2.77,dt,stumm)
}
assert(dist(wache,N.Skikeller)<.51,'B/7 am Keller '+punkt(wache))
console.log('B/7 · separater Dienstbefehl',keller.t.toFixed(2),'s bis',punkt(wache))
let links=Infinity,rechts=-Infinity
for(let j=0;j<360;j++){
 tick()
 links=Math.min(links,dienst.x);rechts=Math.max(rechts,dienst.x)
}
console.log('B/7 · erste 12 s, x',links.toFixed(2),rechts.toFixed(2),'Weg zum Keller',kellerweg.map(punkt))
assert.equal(s.p.hp,100);assert(!s.stats.detections&&!s.stats.alarms)
assert.equal(r.status,'bereit')
const funker=s.enemies.find(q=>q.group===1&&q.kind==='radio')
Object.assign(funker,{state:'combat',spotted:true,lastSeen:s.t,goal:{x:funker.x,y:funker.y,z:funker.z},visible:true,ruf:s.t})
const {w,h,d}=fahrzeugMasse(v.kind),startzeit=s.t
let proben=0,halt
for(let j=0;j<30*125;j++){
 tick()
 if(!halt){
  // Gerade Fahrt in +X. Gesamte lichte Hülle inklusive der Fahrzeugfront
  // und des Daches. Die vier äusseren Radspuren müssen voll aufliegen.
  assert(Math.abs(v.yaw-Math.PI/2)<.001)
  assert(Math.abs(v.z-113)<.001)
  for(const b of m.solids)if(b.y+b.h/2>.02&&b.y-b.h/2<h)
   assert(Math.abs(b.x-v.x)>=(b.w+d)/2||Math.abs(b.z-v.z)>=(b.d+w)/2,titel(b)+' bei '+punkt(v))
  for(const a of [-w/2,w/2])for(const t of [-d/2,d/2]){
   const p=achse(v,a,t)
   assert.equal(untergrund(m,p.x,p.z,0),0)
  }
  proben++
  if(v.strecke>69.7&&v.speed<.05)halt=s.t-startzeit
 }
 if(r.status==='vor Ort'&&r.ids.every(i=>s.enemies[i].angekommen>r.ruf))break
}
assert(halt&&Math.abs(v.x-N.Buskehre.x)<.35&&r.status==='vor Ort',JSON.stringify({halt,x:v.x,status:r.status}))
assert.equal(r.ids.length,3)
for(const i of r.ids)assert(s.enemies[i].angekommen>r.ruf)
assert.equal(s.sw.protokoll.filter(p=>p.id===v.id&&p.aktion==='Zu Fuss').length,3)
console.log('Skibus',JSON.stringify({proben,halt:halt.toFixed(2),ziel:punkt(v),ankunft:r.ankunft-startzeit}))

// Jede isolierte Probe beginnt mit einem Standtest. Danach bewegen nur
// reale Sprung-, Lauf- und Rückwärtseingaben den Spieler bis zur Landung.
const probe=start()
for(const e of probe.enemies)e.drillAbsent=true
for(const [name,x,z,X,Z,koerper] of [
 ['Skiständer',-153.88,57.4,-153.31,55.51,'skistand'],
 ['Ausgabetresen',-115.95,17.88,-114.74,15.81,'tresen'],
 ['Spind',-117.28,18.32,-119.04,19.66,'spind'],
 ['Stubentisch',-84.84,83.12,-83.2,80.94,'tischreihe'],
 ['Liftpfosten',-5.42,3.82,-3.16,3.46,'Seilportal'],
 ['Kabinentür',-1.27,3.84,-.18,1.76,'fahrzeug']
]){
 const p=probe.p,anfang={x,y:0,z},ziel={x:X,z:Z}
 assert(stand(probe,x,0,z,.32),name+' Start')
 const yaw=face(anfang,ziel)-Math.atan2(.45,1)
 Object.assign(p,anfang,{yaw,ground:true,vy:0,crouch:false})
 const eingabe=(x,z,jump=false)=>step(probe,{x,z,jump},1/120,stumm)
 let oben=0,kontakt
 for(let j=0;j<100;j++){
  eingabe(.45,1,j===0)
  oben=Math.max(oben,p.y)
  const a=Math.atan2(.45,1)+yaw
  stand(probe,p.x+.06*Math.sin(a),0,p.z-.06*Math.cos(a),.32,1.76,b=>{kontakt=titel(b);return false})
 }
 eingabe(0,0)
 assert.equal(kontakt,koerper,name)
 const landung=punkt(p),boden=untergrund(m,p.x,p.z,p.y)
 assert(oben>.5&&p.ground&&stand(probe,p.x,p.y,p.z,.32),name+' Landung '+landung)
 eingabe(-.45,-1)
 const schritt=punkt(p).map((n,i)=>+(n-landung[i]).toFixed(3))
 assert(Math.hypot(...schritt)>.009,name+' erster freier Schritt')
 console.log(name,JSON.stringify({landung,boden,schritt,kontakt:kontakt||'frei',sprunghoehe:+oben.toFixed(2)}))
}
