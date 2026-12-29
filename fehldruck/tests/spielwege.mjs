// Reproduktion der Stopps aus den Spielproben, jeweils mit Laufphysik.
import assert from 'node:assert/strict'
import {newGame,locomotion,objective,focus} from '../mission.js'
import {stand,face,dist,eyes,point} from '../space.js'
import {spots} from '../layout.js'
import {editions} from '../extras.js'
import {extraEvents} from '../assignments.js'
import {deliveryPose} from '../world-maps.js'

const dt=1/120,still=()=>{}
function start(s,x,y,z){
 Object.assign(s.p,{x,y,z,ground:true,vy:0})
 assert(stand(s,x,y,z,.32,1.76),[s.op,x,y,z].join('/'))
}
function lauf(s,x,z,sprint=true){
 const p=s.p,ziel={x,z}
 const limit=(dist(p,ziel)/2+1)/dt
 for(let i=0;i<limit&&dist(p,ziel)>.05;i++){
  p.yaw=face(p,ziel)
  locomotion(s,{z:1,sprint},dt,still)
 }
 assert(dist(p,ziel)<.06,JSON.stringify([s.op,x,z,p.x,p.y,p.z]))
}

// Bei einem schrägen Abstieg darf der Fuss nie unter die Treppenwange
// geraten. Der Holm hält den Sprint auf, die Gegenrichtung bleibt frei.
const turm=newGame(false,'tower')
for(const sprint of [true,false])for(const x of [4,54])for(const dach of [true,false]){
 const y=dach?15:5,z=dach?40:6,vor=dach?-1:1,innen=x===4?1:-1
 for(const rand of [false,true]){
  start(turm,rand?x+1.61*innen:x,y,z)
  const p=turm.p
  p.yaw=face(p,{x:rand?p.x:29,z:z+30*vor})
  for(let i=0;i<116;i++){
   locomotion(turm,{z:1,sprint},dt,still)
   assert(stand(turm,p.x,p.y,p.z,.32,1.76),JSON.stringify([x,y,p.x,p.y,p.z]))
  }
  assert(p.y<y-.3)
  lauf(turm,x,p.z,sprint)
  lauf(turm,x,z,sprint)
  assert.equal(p.y,y)
 }
}
start(turm,52.376,14.562,37.949)
lauf(turm,54,37.95)
lauf(turm,54,40)
lauf(turm,51,40)
lauf(turm,29,10)

const kai=newGame(false,'port')
const spur=[[58.1,4.9],[58.1,17],[66,17],[66,4.9],[83,4]]
start(kai,58.1,0,4.9)
for(const [x,z] of [...spur,...spur.slice().reverse()])lauf(kai,x,z)
assert(!stand(kai,62,0,5),'Wasser bleibt gesperrt')

const post=newGame(false,'tunnel')
Object.assign(post.flags,{laufzettel:true,weichenplan:true})
start(post,100,0,12)
const ost=editions.tunnel.kontakte[2]
post.lineTime=ost.zeit-4
assert.match(objective(post)[0],/R 17/)
const ziel=s=>{
 const [x,,z]=objective(s)[1]
 lauf(s,x,z)
}
ziel(post)
assert.equal(Math.round(post.p.z),18)
ziel(post)
assert(Math.abs(post.p.z-24.7)<.06)
post.lineTime=ost.zeit+1
assert.match(objective(post)[0],/Kapsel abfangen/)
post.flags.carriage=true
assert.match(objective(post)[0],/Westtreppe/)

// Mit laufendem Wagen jedem Wechsel der Raute folgen. Auch im Gehen
// muss die letzte Querung vor der Weiterfahrt zur Endstation klappen.
for(const sprint of [false,true]){
 const s=newGame(false,'tunnel'),p=s.p
 Object.assign(s.flags,{laufzettel:true,weichenplan:true})
 s.enemies=[]
 start(s,100,0,12)
 s.t=s.lineAt=s.lineTime=58
 while(s.t<63){
  const [text,[x,,z]]=objective(s)
  if(text.includes('Kapsel abfangen'))break
  assert.match(text,/R 17/)
  const d=dist(p,{x,z})
  p.yaw=face(p,{x,z})
  locomotion(s,{z:d>.07?1:0,sprint},dt,still)
  s.t+=dt
  extraEvents(s,still)
 }
 assert.match(objective(s)[0],/Kapsel abfangen/)
 assert(dist(p,deliveryPose(editions.tunnel,s))<=2.4)
}

const bank=newGame(false,'vault')
Object.assign(bank.flags,{eingang:true,konto:true,schliessfach:true,duplicate:true})
for(const [x,z] of [[113,23.5],[106,23.5],[105,16]]){
 start(bank,x,0,z)
 assert.match(objective(bank)[0],/Seitentür/)
 for(let j=0;j<480&&bank.p.x>102;j++){
  const [X,,Z]=objective(bank)[1]
  bank.p.yaw=face(bank.p,{x:X,z:Z})
  locomotion(bank,{z:1,sprint:true},dt,still)
 }
 assert(bank.p.x<=102,JSON.stringify([x,z,bank.p.x,bank.p.z]))
 assert.match(objective(bank)[0],/Nordtor/)
}
console.log('Treppen an Archiv und Mast, Nordkai, R 17 und Zählraum geprüft')

// Unterschiedliche Anläufe auf den Rufknopf, die Rollenannahme und den
// Wartungshaken im Druckhaus. Die Raute muss zu einem echten Griff führen.
const haus=newGame()
for(const [key,x,z] of [['call',16.2,65.2],['entrance',20.7,34],['hook',28.2,27]]){
 const q=point(spots[key])
 for(const dx of [-.17,0,.17]){
  start(haus,x+dx,0,z)
  const p=haus.p
  p.yaw=face(p,q);p.pitch=Math.atan2(q.y-eyes(p).y,dist(p,q))
  assert.equal(objective(haus)[1],key)
  assert.equal(focus(haus)?.key,key,'Druckhaus '+key+' '+dx)
 }
 if(key==='call'){haus.flags.call=true;haus.vanAt=-4}
 if(key==='entrance'){haus.flags.entry=true;haus.stage=2}
}

// Im normalen Schritttempo und im Sprint die wechselnde Raute verfolgen.
// Der Spieler berührt nie einen Pfosten und erreicht die Gegenseite.
function folge(s,x,z,angekommen,sprint){
 start(s,x,0,z)
 const p=s.p
 // Nach dem Abbremsen erst den erneuten Waffenanschlag abwarten.
 s.t+=1
 for(let i=0;i<1200&&!angekommen(p);i++){
  s.t+=dt
  const [titel,ort]=objective(s),q=point(ort)
  const a=p.x,b=p.z
  p.yaw=face(p,q)
  locomotion(s,{z:1,sprint},dt,still)
  assert.equal(p.sprinting,sprint)
  const schritt=(sprint?5.82:3.45)*dt
  assert(Math.hypot(p.x-a-schritt*Math.sin(p.yaw),p.z-b+schritt*Math.cos(p.yaw))<.0001,
   'Wandkontakt '+JSON.stringify([s.op,x,z,titel,p.x,p.z,q]))
 }
 assert(angekommen(p),JSON.stringify([s.op,x,z,p.x,p.z,objective(s)]))
}
const service=newGame(false,'vault')
Object.assign(service.flags,{funkGetrennt:true,eingang:true,konto:true})
service.enemies=[]
const pumpe=newGame(false,'tunnel')
pumpe.flags.funkGetrennt=true
pumpe.enemies=[]
for(const sprint of [true,false]){
 for(const x of [113,114.5,116])for(const z of [25,28,35])folge(service,x,z,p=>p.z<23.4,sprint)
 for(const z of [62,63.5,64,64.5,66]){
  for(const x of [49.7,52])folge(pumpe,x,z,p=>p.x<46.3,sprint)
 }
}
Object.assign(service.flags,{schliessfach:true,duplicate:true})
Object.assign(pumpe.flags,{laufzettel:true,weichenplan:true})
for(const sprint of [true,false]){
 for(const x of [113,114.5,116])for(const z of [19,21,23])folge(service,x,z,p=>p.z>24.7,sprint)
 for(const z of [62,63.5,64,64.5,66]){
  for(const x of [43,45])folge(pumpe,x,z,p=>p.x>47.7,sprint)
 }
}
console.log('Druckhaus und 76 Anläufe an den neuen Durchgängen geprüft')
