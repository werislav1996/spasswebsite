// node tests/sonderwege.mjs. Die vier Zusatzflügel zuerst ohne Gefecht.
// Keine Zuweisung von Spielerkoordinaten. Jeder Hin- und Rückweg durchläuft
// die normale Kollisionsprüfung mit höchstens 7 cm pro Teilschritt.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {editions} from '../extras.js'
import {perform} from '../assignments.js'
import {impact} from '../environment.js'
import {deliveryPose} from '../world-maps.js'
import {auftrag} from '../dienstplan.js'
import {path,move,stand,dist,clear,eyes,wall} from '../space.js'
import {floorAt} from '../layout.js'

for(const id of ['tower','depot','tunnel','vault']){
 const s=newGame(false,id),p=s.p,m=editions[id]
 let weg=0,portale=0
 for(const e of s.enemies){
  const [name,,,,route]=auftrag(s,e)
  if(!['Negativtisch','Rollbehälter','Rangierfunk','Kundensaal'].includes(name))continue
  assert(route?.length)
  for(const [x,z] of route)assert(stand(s,x,e.y,z,.34),name+' '+[x,z])
 }
 s.enemies.length=0
 for(const b of m.solids)if(b.kind==='bauSturz'){
  const y=b.y-b.h/2-2.43
  const x=b.w>b.d?0:1,z=1-x
  assert(Math.abs(y-floorAt(b.x,b.z,y,s))<.03)
  for(const j of [-.55,0,.55])assert(stand(s,b.x+x*j,y,b.z+z*j,.34),[id,b.titel,b.x,y,b.z,j].join(' '))
  assert(clear(s,{x:b.x-x*.48,y:y+1.65,z:b.z-z*.48},{x:b.x+x*.48,y:y+1.65,z:b.z+z*.48}))
  portale++
 }
 function folge(y,...punkte){
  for(const [x,z] of punkte){
   const ziel={x,y,z},runde=path(s,p,ziel,32000,.33)
   assert(runde.length&&dist(runde.at(-1),ziel)<.81&&Math.abs(runde.at(-1).y-y)<.33,id+' Weg fehlt '+JSON.stringify({von:[p.x,p.y,p.z],ziel}))
   for(const q of runde){
    for(let i=0;i<40&&dist(p,q)>.002;i++){
     const vorher={x:p.x,z:p.z},f=Math.min(1,.07/dist(p,q))
     move(s,p,(q.x-p.x)*f,(q.z-p.z)*f)
     weg+=dist(vorher,p)
    }
    assert(dist(p,q)<.003&&Math.abs(q.y-p.y)<.01,id+' gesperrt '+[q.x,q.y,q.z])
   }
  }
 }
 if(id==='tower'){
  folge(0,[20,51],[16,54],[10,54],[8,46],[20,51],[38,50],[44,54],[48,54],[47,46])
  folge(5,[54,6],[46,50],[36,54],[30,49],[19,49],[8,49],[7,45],[29,2])
  Object.assign(s.flags,{ausweis:true,negativ:true})
  perform(s,'lift',()=>{})
  for(let i=0;i<535;i++)step(s,{},1/120)
  assert.equal(p.y,10)
  folge(10,[16,51],[22,53],[28,50],[40,53],[50,52],[53,57],[41,54],[42,45])
  folge(15,[54,41],[51,53],[39,54],[29,58],[18,54],[9,48],[52,47])
 }else if(id==='depot'){
  folge(0,[91,74],[98,74],[98,67],[108,67],[106,59],[101,59])
  folge(5,[101,41],[108,62],[108,75],[99,75],[99,61],[107,40],[78,40],[47,41])
  folge(5,[44,35])
  // Vom Pult blickt man durch genau eine klare Scheibe auf den Endhalt
  // von Linie 9. Die eigentliche Schussprobe bleibt an dieser Scheibe hängen.
  const auge=eyes(p),halt={x:54,y:3.55,z:18}
  const hit=wall(s,auge,{x:halt.x-auge.x,y:halt.y-auge.y,z:halt.z-auge.z},1)
  assert(hit.body?.kind==='pane'&&!hit.body.frost)
  assert(!clear(s,auge,halt))
  impact(s,hit,{id:'pistol'},()=>{})
  assert.equal(s.damage[hit.body.damageId]?.level,1)
  assert(clear(s,auge,halt),'Blick zum Abstellgleis blockiert')
  folge(0,[87,74],[98,74])
 }else if(id==='tunnel'){
  folge(0,[31,81],[38,86],[51,86],[51,62])
  folge(5,[51,41],[52,32],[105,31],[105,33])
  assert(clear(s,eyes(p),{x:105,y:1.25,z:38}),'Freie Sicht auf Gleis R 17')
  // Bei neutraler Eingabe fährt R 17 direkt unter dem Aussichtspunkt
  // vorbei. Prüfe den Wagen selbst als ersten getroffenen Körper.
  const blick=eyes(p)
  let sichtbar=0
  for(let i=0;i<120*m.delivery.duration;i++){
   step(s,{},1/120)
   const q=deliveryPose(m,s)
   if(q.x<104.99||q.z<37)continue
   if(q.z>39)break
   const v={x:q.x-blick.x,y:.88-blick.y,z:q.z-blick.z}
   if(wall(s,blick,v,1).body?.kind==='courier')sichtbar++
  }
  assert(sichtbar>=60,'Wagen R 17 unter der Galerie '+sichtbar)
  folge(5,[98,32])
  folge(0,[98,54],[55,76],[51,76],[51,86],[38,86],[31,81])
 }else{
  folge(0,[29,90],[113,90],[114,66],[106,66],[97,66],[97,44],[106,44],[114,44],[114,90],[29,90],[29,84])
  folge(0,[25,58],[24,21],[76,20],[108,21],[113,12],[109,8],[103,8],[79,20])
 }
 console.log(id,portale,'Durchgänge und',Math.round(weg),'Meter ohne Gefecht')
}
