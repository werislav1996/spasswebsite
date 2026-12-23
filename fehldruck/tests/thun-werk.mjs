// Lokaler Prüfstand für Baukanten. Die Startpose wird je Versuch gesetzt,
// danach arbeiten das reguläre Kettenfahrwerk, die Optik und die Hubsteuerung.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {fahrwerk,panzerBlick,panzerSchuss} from '../swiss-strassenantrieb.js'
import {achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {abfahrt,konvoiSchritt} from '../swiss-konvoi.js'
import {angle,clamp,dist,face,vec,stand,wall} from '../space.js'

const m=karte('swiss11'),dt=1/60,ruhe=()=>{},pi=Math.PI
function versuch(x,z,yaw){
 const s=newGame(false,'swiss11'),v=s.sw.ride.flotte[0]
 Object.assign(v,{x,z,yaw,turret:yaw,state:'fahrt'})
 s.sw.seat=v.id
 s.p.yaw=yaw;s.p.pitch=0
 function tick(i){
  s.t+=dt
  fahrwerk(s,m,v,i,dt,ruhe)
  Object.assign(s.p,achse(v,0,-.48,.78),{yaw:s.p.yaw})
 }
 return {s,v,tick}
}
function pruefen(s,v){
 const {w,d}=fahrzeugMasse('tank'),b=panzerBlick(v)
 assert(stand(s,b.x,b.y-.1,b.z,.1,.24),'Optik')
 for(const x of [-1,1])for(const z of [-1,1]){
  const q=achse(v,x*(w/2-.21),z*(d/2-.26))
  assert.equal(untergrund(m,q.x,q.z,q.y),6,'Kettenende')
  assert(stand(s,q.x,v.y,q.z,.195,2.77),'Wanne')
 }
 assert.equal(v.hp,v.maxHP)
}
// Separater Negativtest für strassenprofil in swiss-strassenantrieb.js.
// Nur auf der Aussenseite des Knicks verfehlen beide Lotfüsse die Achsen.
if(process.argv.includes('--hall')){
 const {v,tick}=versuch(694.89,20.07,0)
 assert(dist(v,m.nodes.Unterführung)<6)
 tick({})
 assert.equal(v.antrieb.hall,1,'Kein Motorhall im überdeckten Knick')
 process.exit(0)
}
function strecke(name,punkte,gas,seite=0,tunnel=!!seite){
 const [a,b]=punkte,richtung=gas<0?pi:0
 const {s,v,tick}=versuch(a.x,a.z,face(a,b)+richtung)
 let n=1,luecke=0,wand=0
 for(let j=0;j<120*60;j++){
  if(dist(v,punkte[n])<5&&++n===punkte.length)break
  const x=clamp(2.1*angle(face(v,punkte[n])+richtung-v.yaw),-1,1)
  s.p.yaw=v.yaw+seite*pi/2
  tick({x,z:gas})
  if(!(j%12)){
   pruefen(s,v)
   if(tunnel){
    const {block}=panzerSchuss(s,v,panzerBlick(v),vec(v.turret))
    if(block.body){
     assert.equal(block.body.kind,'Tunnelwand')
     assert(dist(panzerBlick(v),block.at)>3,'Mündung zu nah an der Wand')
     wand++
    }
    if(v.x>550&&v.x<790&&!v.antrieb.hall){
     if(!luecke++)console.log('Hallunterbruch',v.x.toFixed(2),v.z.toFixed(2))
     assert(Math.abs(v.x-692)<7,'Motorhall fehlt auf der Geraden')
    }
   }
  }
 }
 assert.equal(n,punkte.length,name+' bei '+JSON.stringify([v.x,v.z]))
 console.log(name,gas,seite,v.km.toFixed(1)+' m',{luecke,wand})
}
const punkte=(...paare)=>paare.map(([x,z])=>({x,z}))
for(const seite of [-1,1]){
 const p=punkte([529,-38.7],[692,25],[786,81.66]).map(q=>({...q,z:q.z+seite*6.7}))
 strecke('Tunnelknick',p,.88,seite)
 strecke('Tunnel rückwärts',p.toReversed(),-.92,seite)
}
for(const [name,p] of [
 ['Hallentor',punkte([42,24],[100,24])],
 ['Bahnquerung',punkte([468,-45.5],[518,-43],[560,-26.6])],
 ['Brückenkurve',punkte([834,-234],[887,-230],[962,-192.3])],
 ['Werkallee',punkte([1100,64.6],[1188,1.4])],
 ['Liefergasse',punkte([1130,-76.8],[1188,-2.56])]
]){
 strecke(name,p,.95)
 strecke(name+' rückwärts',p.toReversed(),-.75)
}
if(!process.argv.includes('--bestand')){
 for(const weg of m.werkspuren){
  const titel=weg[0].name+' → '+weg.at(-1).name
  strecke(titel,weg,.72,1,false)
  strecke(titel+' rückwärts',weg.toReversed(),-.85,-1,false)
 }
 strecke('Schotterbogen',punkte([96,22],[96,-19],[112,-27],[128,-19],[128,24]),.42)
 assert.equal(untergrund(m,140,-10,6),-50,'Westwand der Montagezulieferung bleibt ausserhalb des Kiesbogens')
}
for(const [x,z] of [[113,24],[692,25],[838,113],[887,-230],[1187,0]]){
 const {s,v,tick}=versuch(x,z,0)
 for(let i=0;i<400;i++){
  tick({x:1,z:0})
  pruefen(s,v)
 }
 assert(v.antrieb.links>8&&v.antrieb.rechts< -8)
 assert.equal(v.km,0)
 assert.equal(v.turret,0)
}
{
 const {s,v}=versuch(615,-13,0),e=m.ways.find(q=>q.kind==='tunnel')
 const p=achse({...e.a,yaw:face(e.a,e.b)},8.2,-100)
 Object.assign(v,p,{turret:p.yaw+pi/2})
 assert.equal(panzerSchuss(s,v,panzerBlick(v),vec(v.turret)).block.body?.kind,'Tunnelwand')
 assert.equal(wall(s,panzerBlick(v),vec(0,pi/2),6).body?.kind,'Tunneldecke')
}
{
 const {s,v,tick}=versuch(782,219,pi/2)
 const lift=s.sw.konvoi.find(q=>q.id==='swiss11/R3')
 const schritt=()=>konvoiSchritt(s,dt,ruhe,ruhe,ruhe)
 abfahrt(s,lift,ruhe)
 for(let i=0;i<180;i++){tick({});schritt()}
 assert.equal(lift.y,lift.ursprung.y)
 assert(lift.stau)
 for(let i=0;i<960;i++){
  tick(v.x<792?{z:.6}:{jump:true})
  schritt()
 }
 assert.equal(lift.y,lift.hub)
 assert(lift.strecke>40,'Wagen muss aus dem Schacht fahren')
 abfahrt(s,lift,ruhe)
 assert.equal(s.sw.protokoll.filter(e=>e.id===lift.id&&e.aktion==='Abfahrt').length,1)
 console.log('Lift wartet und fährt einmal an',lift.strecke.toFixed(1)+' m')
}
