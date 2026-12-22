// Lokale Stand- und Querproben mit der realen Bewegungs- und Sichtlogik.
// Die Positionen sind Messpunkte. Die vollständigen Eingabeläufe stehen separat.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {clear,move,stand} from '../space.js'
import {dienstSchritt} from '../swiss-dienst.js'
import {ausstieg,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {altstadt} from '../swiss-bern-altstadt.js'

const s=newGame(false,'swiss12'),m=karte(s.op)
assert.equal(m.name,'Eidgenosse')
assert.equal(m.n,12)
let schritte=0
function quer(x,z,X,Z){
 const p={x,z,y:untergrund(m,x,z,12)}
 assert(stand(s,p.x,p.y,p.z))
 const n=Math.ceil(Math.hypot(X-x,Z-z)/.085)
 for(let i=1;i<=n;i++){
  move(s,p,(X-x)/n,(Z-z)/n)
  assert(Math.hypot(p.x-x-(X-x)*i/n,p.z-z-(Z-z)*i/n)<.001,'Hindernis bei '+JSON.stringify(p))
  assert(p.y>=12&&p.y<12.11)
  schritte++
 }
}
for(const [x,z,X,Z] of [
 [-208,137,-181,137],[-178,154,-108,154],
 [-218,80,-83,80],[-92.25,129,-92.25,45],[-96.3,106.55,-82,106.55],
 ...[-171.5,-158.8,-150,-132,-128].map(x=>[x,142,x,x===-150?165:155])
]){
 quer(x,z,X,Z)
 quer(X,Z,x,z)
}
// Seitlich am Kiosk vorbei ist der Cafézugang vom Marktrand einsehbar.
// Der Kontakt in der Mitte bleibt echte Deckung für die Marktpatrouille.
const auge=(x,z)=>({x,y:13.56,z})
for(const x of [-93,-92.5,-92])assert(clear(s,auge(x,129),auge(x,44.5),.03,true))
assert(!clear(s,auge(-90,142),auge(-90,44.5),.03,true))
const lauben=m.props.filter(p=>p.room==='Lauben'&&p.type==='pfeiler')
assert.equal(lauben.length,12)
for(const p of lauben)assert(!stand(s,p.x,12,p.z))
for(const x of [-94,-93,-92,-91,-90,-89,-88,-87,-86])assert(stand(s,x,12.022,109))
const lampen=m.strassenraum.filter(p=>p.type==='laterne')
for(const p of lampen)assert(!m.solids.some(q=>q.id==='Passagendecke'&&q.low<p.high+.22&&
 Math.abs(q.x-p.x)<(q.w+p.w)/2&&Math.abs(q.z-p.z)<(q.d+p.d)/2))

// Die Zeiger werden an den tatsächlichen Endpunkten der gezeichneten
// Balken gemessen. Beide Seiten desselben Turms müssen übereinstimmen.
const zeiger=[],koerper=[]
const leer=()=>{}
const k={begin:()=>({}),end:leer,stamp:leer,poster:leer,flat:leer,shade:leer,sign:leer,halo:leer,
 cyl:leer,ell:leer,shaft:leer,
 box(x,y,z,w,h,d){
  assert([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0)
  if(y+h/2>12.2&&y-h/2<14.55)koerper.push({x,z,w,d})
 },
 wire(x,y,z,X,Y,Z,w,f,form){
  if(y!==33||form!=='beam')return
  const u=x<-54?Z-z:x===-49&&z<157?x-X:null
  if(u!==null)zeiger.push(Math.round((Math.atan2(u,Y-y)*180/Math.PI+360)%360))
 }}
altstadt(k,m,{},[],leer)
assert.deepEqual(zeiger.sort(),[240,240,290,290])
for(const b of koerper)if(Math.abs(b.z-109)<b.d/2)
 assert(Math.abs(b.x+90)-b.w/2>=4.34,'Fassade in der Passage '+JSON.stringify(b))

// Nur die Funkmeldung wird gestellt. Fahrweg und Aussteigen kommen aus
// dem regulären Dienst. Auch die Ecken des Transporters müssen frei sein.
const wache=s.enemies.find(e=>e.group===1&&e.kind==='radio')
Object.assign(wache,{state:'combat',spotted:true,lastSeen:s.t,goal:{x:wache.x,y:wache.y,z:wache.z},visible:true,ruf:s.t})
const v=s.sw.konvoi.find(q=>q.id==='swiss12/R1')
assert.equal(v.kind,'van')
assert.equal(v.sitze.length,3)
const {w,h,d}=fahrzeugMasse(v.kind)
let halt=null
for(let i=0;i<360;i++){
 s.t+=1/30
 dienstSchritt(s,m,1/30,leer)
 assert.equal(v.yaw,0)
 const streift=b=>Math.abs(b.x-v.x)<(b.w+w)/2&&Math.abs(b.z-v.z)<(b.d+d)/2
 const treffer=m.solids.find(b=>!b.floor&&b.high>v.y+.23&&b.low<v.y+h&&streift(b))
 assert(!treffer,'Fahrzeug berührt '+treffer?.id)
 assert(!koerper.some(streift),'Kulisse im Fahrweg bei '+v.z)
 if(v.zustand==='öffnen'&&halt===null)halt=s.t
 if(v.sitze.some(id=>!s.enemies[id].board))assert(halt!==null&&v.z===m.nodes.Endhalt.z)
}
assert.equal(v.zustand,'abgesetzt')
for(const [i,id] of v.sitze.entries()){
 const p=ausstieg(v,i)
 assert(stand(s,p.x,p.y,p.z,.34))
 assert(!s.enemies[id].board)
}
console.log('Bern ·',schritte,'Schritte in beiden Richtungen, Caféblick, 09.40 Uhr, R1-Halt nach',halt.toFixed(2),'s')
