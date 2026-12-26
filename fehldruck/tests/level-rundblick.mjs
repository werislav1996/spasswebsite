// Teilstarts an allen frei erreichbaren benannten Verzweigungen. Durchlauf
// und reale Gefechte prüft swiss-v6-routen. Hier geht es nur um Drehung und
// einen kurzen Schritt zum Weg und zurück. Keine Eingabe an Sitzkameras.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {angle,dist,face,stand} from '../space.js'
import {gang} from '../swiss-wege.js'
import {helideck} from '../swiss-oberalp-lage.js'
const protokoll=[]
for(const n of folge){
 const start=newGame(false,kennung(n)),m=karte(start.op),probe=[]
 for(const e of start.enemies)if(!e.board)e.stun=1000
 for(const d of start.sw.doors)d.open=d.ziel=1
 if(n===13)Object.assign(start.sw.adlerauge.zug,{galerie:1,pforte:1,tor:1})
 start.sw.seat=null
 for(const knoten of m.points){
  let p=knoten
  const ziele=[...new Set(m.links[p.i].map(([j])=>j))].map(i=>m.points[i])
  if(!p.name||ziele.length<3)continue
  const q={n,name:p.name,blick:[],hin:0,zurueck:0}
  probe.push(q)
  const s=structuredClone(start)
  // Am Berg sind beide Helis schon vor Ankunft zu Fuss aufgestellt.
  // Auch beim Teilstart vor der Suche nach dem freien Stand einsetzen.
  if(n===9&&p.name==='Helideck'){s.p.x=p.x;helideck(s)}
  const frei=r=>Math.abs(untergrund(m,r.x,r.z,r.y)-r.y)<.23&&stand(s,r.x,r.y,r.z,.33,1.76)
  if(!frei(p)){
   // Karren, Bus, Helikopter, Konvoi und Vorführpanzer dürfen nicht
   // verschwinden. Vom nächsten freien Stand an der Zufahrt her schauen.
   suche:for(let d=.5;d<=12;d+=.5)for(const a of ziele){
    const t=d/dist(knoten,a)
    if(t>=1)continue
    const x=knoten.x+t*(a.x-knoten.x),z=knoten.z+t*(a.z-knoten.z)
    const y=untergrund(m,x,z,knoten.y+t*(a.y-knoten.y))
    if(y<-10||Math.abs(y-knoten.y)>2.2||!frei({x,y,z}))continue
    p={x,y,z};q.versatz=d;q.stand=p;break suche
   }
   if(!frei(p)){q.ausnahme='kein freier Fussstand am Knoten oder seiner Zufahrt';continue}
  }
  const a=ziele.find(b=>dist(p,b)>1&&gang(s,p,{x:p.x+(b.x-p.x)/dist(p,b),y:p.y+(b.y-p.y)/dist(p,b),z:p.z+(b.z-p.z)/dist(p,b)}))
  const u=face(p,a||ziele[0]),dt=1/60
  Object.assign(s.p,{x:p.x,y:p.y,z:p.z,yaw:u,pitch:0,ground:true,vy:0})
  for(const t of [0,.5,-.5,1,0]){
   const ziel=u+t*Math.PI
   step(s,{dx:angle(ziel-s.p.yaw)},dt)
   for(let j=0;j<3;j++)step(s,{},dt)
   if(Math.abs(angle(s.p.yaw-ziel))>.01||s.mode!=='play'||s.sw.seat)break
   q.blick.push(+s.p.yaw.toFixed(4))
  }
  if(q.blick.length!==5){q.ausnahme='Sonderzustand '+(s.sw.seat||s.mode);continue}
  if(!a){q.ausnahme='keine freie lineare Antrittsachse';continue}
  for(let j=0;j<15;j++)step(s,{z:1},dt)
  q.hin=+dist(p,s.p).toFixed(3)
  for(let j=0;j<15;j++)step(s,{dx:angle(u+Math.PI-s.p.yaw),z:1},dt)
  q.zurueck=+dist(p,s.p).toFixed(3)
  if(q.hin<.45||q.zurueck>.22)q.ausnahme='kurzer Richtungswechsel eingeschränkt'
 }
 protokoll.push(...probe)
 console.log(n,probe.length,probe.filter(q=>q.blick.length===5).length,probe.filter(q=>!q.ausnahme).length)
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(protokoll,null,1))
const dreher=protokoll.filter(q=>q.blick.length===5),beide=protokoll.filter(q=>!q.ausnahme)
console.log({knoten:protokoll.length,dreher:dreher.length,beide:beide.length})
assert.deepEqual([...new Set(dreher.map(q=>q.n))],folge)
assert.deepEqual(protokoll.filter(q=>q.ausnahme),[],'Ein Rundblick oder Richtungswechsel ist blockiert')
