// Isolierte Bedieneingaben am Fahrzeug und Aufprallproben auf der Werkplatte.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {achse,panzerTreffer} from '../swiss-fuhrpark.js'
import {fahren,fahrtBlick} from '../swiss-fahrt.js'
import {waermeSicht} from '../swiss-waerme.js'
import {feindzeichen} from '../swiss-fernstand.js'
import {obstacle,stand,face,wall} from '../space.js'
import {werkSchritt} from '../swiss-thun-dienst.js'

const dt=1/120,stumm=()=>{},m=karte('swiss11')
function einsteigen(){
 const s=newGame(false,m.id),v=s.sw.ride.flotte[0]
 s.difficulty='normal'
 const p=achse(v,-2.715,.25)
 Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
 step(s,{use:true},dt)
 for(let j=0;j<160;j++)step(s,{},dt)
 assert.equal(v.state,'fahrt')
 return {s,v}
}
{
 const {s,v}=einsteigen(),treffer=[]
 const tick=i=>step(s,i,dt,e=>{if(e.type==='shot'&&e.bord)treffer.push(e.id)})
 tick({fire:true})
 assert.equal(v.reload,2.6)
 tick({alt:true,fire:true})
 assert.deepEqual(treffer,['rocket','lmg'])
 assert(v.zweitwaffe.reload>2.5&&v.reload<.1)
 tick({alt:true,fire:true})
 assert.equal(treffer.length,2,'Umschalten darf die Kanone nicht nachladen')
 tick({alt:true})
 for(let j=0;j<440&&!v.hot;j++)tick({fire:true})
 assert(v.hot&&v.heat===1&&!v.zweitwaffe.reload)
 tick({alt:true,fire:true,zoomStep:1,reload:true})
 assert.equal(treffer.at(-1),'rocket')
 assert(!v.hot&&v.zweitwaffe.hot&&v.reload>2.5&&waermeSicht(s))
 const laden=lesen(JSON.stringify(s))
 assert(laden)
 assert.deepEqual(laden.sw.ride.flotte[0].zweitwaffe,v.zweitwaffe)
 for(const [i,fov] of [[{},27],[{optik:true},14],[{zoomCycle:true},72],[{aim:true},27],[{reload:true},72]]){
  tick(i)
  for(let j=0;j<32;j++)tick({aim:i.aim})
  assert(Math.abs(fahrtBlick(s,m).fov-fov)<.001)
 }
 assert(!waermeSicht(s)&&v.zweitwaffe.hot&&v.zweitwaffe.heat<.6)
 // Bei 0,31 pro Sekunde endet die Sperre nach (1 - 0,26) / 0,31 s.
 for(let j=0;j<125;j++)tick({})
 assert(!v.zweitwaffe.hot&&v.zweitwaffe.heat<.26)
 for(const a of [{stufe:3},{waerme:1},{zweitwaffe:{reload:-1,hot:true,heat:1}}]){
  const q=structuredClone(s)
  Object.assign(q.sw.ride.flotte[0],a)
  assert.equal(lesen(JSON.stringify(q)),null)
 }
}
{
 const {s,v}=einsteigen()
 // Gleicher Einschlagwert in Bug, Flanke und Heck.
 v.yaw=0
 step(s,{},dt) // Fahrerplatz mit der Wanne ausrichten.
 const werte=[{x:0,y:0,z:1},{x:1,y:0,z:0},{x:0,y:0,z:-1}].map(dir=>{
  const alt=v.hp
  panzerTreffer(s,v,47,dir,stumm)
  return alt-v.hp
 })
 assert(werte[0]<werte[1]&&werte[1]<werte[2]&&v.ketteBis>s.t&&v.motorBis>s.t)
 panzerTreffer(s,v,47,{x:1,y:-.01,z:0},stumm)
 assert(v.turmBis>s.t)
 assert(lesen(JSON.stringify(s)))
}
{
 const {s,v}=einsteigen()
 for(const b of m.sperren){
  const {x,y,z}=b
  assert(!stand(s,x,6,z))
  assert.equal(obstacle({sw:{}},b),null)
  const richtung={x:1,y:0,z:0},quelle={x:x-b.w/2-.72,y,z}
  assert.equal(wall(s,quelle,richtung,1).body?.damageId,b.damageId)
  const schuss=sek=>{
   s.sw.ride.flug.push({...quelle,nr:++s.sw.ride.schuss,quelle,richtung,art:'tank',sek,flug:0})
   s.t+=dt;fahren(s,m,{},dt,dt,stumm)
  }
  schuss(true)
  if(b.mat!=='wood'){
   assert(!s.damage[b.damageId])
   schuss(false)
  }
  assert.equal(s.damage[b.damageId]?.level,1)
  assert(stand(s,x,6,z))
  assert(!wall(s,quelle,richtung,1).body)
 }
 assert(lesen(JSON.stringify(s)))
 assert.equal(v.hp,v.maxHP)
}
{
 const {s,v}=einsteigen()
 Object.assign(v,{x:145,z:32,y:6,yaw:Math.PI/2,speed:6})
 for(let k=0;k<310;k++){s.t+=dt;fahren(s,m,{z:.55},dt,dt,stumm)}
 assert(v.x>160&&s.damage['werk-160']?.level,'Sperre überrollen')
}
{
 const {s,v}=einsteigen()
 const e=s.enemies.find(e=>e.sw.gerät==='werfer')
 Object.assign(v,{x:139,z:24,y:6})
 werkSchritt(s,dt,stumm)
 assert(s.sw.werk.ziel.some(q=>q.id===e.id))
 e.disarmed=true
 werkSchritt(s,dt,stumm)
 assert(!s.sw.werk.ziel.some(q=>q.id===e.id))
 // Ein isolierter Werfer hinter und neben demselben Holzzaun.
 e.disarmed=false;s.enemies=[e];s.sw.konvoi=[]
 const bild={canvas:{width:960,height:540},beginPath:stumm,moveTo:stumm,lineTo:stumm,stroke(){if(this.strokeStyle==='#ff8068')anzahl++}}
 const vektor={set(){return this},project(){this.x=this.y=0;this.z=.9}}
 let anzahl=0
 const kamera={position:{x:182,y:7.45,z:12}}
 Object.assign(e,{x:190,y:6,z:12})
 feindzeichen(bild,s,kamera,vektor,false)
 assert.equal(anzahl,0,'Keine Markierung durch den Zaun')
 e.z=21
 feindzeichen(bild,s,kamera,vektor,false)
 assert.equal(anzahl,1)
}
console.log('Richtstand, Optik, Wärmebild, Sichtschutz, Abwehr, zwölf Sperren, Panzerung und Speichern geprüft.')
