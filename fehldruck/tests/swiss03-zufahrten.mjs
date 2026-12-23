// Beide Nebenstrassen mit dem regulären Wagen vom Missionsstart bis zum
// Abschluss. Pro benanntem Ort den tatsächlich nächsten Takt protokollieren.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {len} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss03'),r=x=>+x.toFixed(2),grad=x=>r(x*180/Math.PI)
const ort=p=>[p.x,p.y,p.z].map(r)
for(const ast of ['spange','hof']){
 const s=newGame(false,m.id),obst=ast==='hof'
 s.difficulty='normal'
 const weg=m.mittellandWege[ast].filter(p=>p.name)
 assert.deepEqual(weg.map(p=>p.name),obst?
  ['Obstweide','Mostweg','Lagerplatz','Hofbogen','Hofausfahrt Ost']:
  ['Bäckerei','Dorfstrasse','Hintergasse','Dorfende'])
 const proben=weg.map(()=>({abstand:Infinity}))
 const lauf=spielen(s,0,undefined,{ufer:obst,obst,nebenweg:true,vorTakt(s){
  const v=eigeneFahrt(s)
  if(v.id!=='car2'||v.state!=='fahrt')return
  for(const [j,p] of weg.entries()){
   const abstand=len(p,v)
   if(abstand>=proben[j].abstand||abstand>10)continue
   const b=fahrtBlick(s,m)
   proben[j]={name:p.name,sekunden:r(s.sw.active),position:ort(v),abstand,tempo:r(v.speed),
    wagenGrad:grad(v.yaw),kamera:ort(b),blickGrad:grad(b.yaw),neigungGrad:grad(b.pitch)}
  }
 }})
 for(const [j,p] of proben.entries()){
  assert(p.abstand<5,weg[j].name+' um '+p.abstand+' m verfehlt')
  assert(!j||p.sekunden>proben[j-1].sekunden,'Reihenfolge '+p.name)
  p.abstand=r(p.abstand)
 }
 assert.equal(s.mode,'report')
 assert(s.sw.passed.car1&&s.sw.passed.car2&&s.sw.done)
 console.log(JSON.stringify({ast,ersteFahrt:obst?'Ufer':'Tunnel',proben,abschluss:s.mode,sekunden:lauf.sekunden}))
}
